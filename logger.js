const fs = require('fs');
const os = require('os');
const { lookup } = require('dns').promises;
const EventEmitter = require('events');
const crypto = require('crypto');

// ------------------- Settings -------------------
// Where we want to save our logs
const FILE = './eventlog.txt';

// How many log messages we wait for before writing to file
const BATCH_SIZE = 20;

// Maximum time we wait before writing logs, even if batch isn't full
const FLUSH_INTERVAL = 5000;

// ------------------- Logger Setup -------------------
// A simple Logger class using events
class Logger extends EventEmitter {
    log(message) {
        this.emit('message', { message });
    }
}

const logger = new Logger();

// ------------------- Log Buffer -------------------
// This array holds all the logs temporarily before writing them to the file
const logBuffer = [];

// ------------------- Event Handler -------------------
// Every time we get a log, push it to the buffer
const logToFile = (event) => {
    logBuffer.push(event.message);
};

// Connect the logger to our buffer
logger.on('message', logToFile);

// ------------------- Write Logs to File -------------------
// Write all logs in the buffer to the file
const flushLogs = async () => {
    if (logBuffer.length === 0) return;

    // Convert each log object to a string and join them with a line break
    const batch = logBuffer.map(obj => JSON.stringify(obj)).join('\n') + '\n';

    // Clear the buffer
    logBuffer.length = 0;

    // Save the logs to the file
    await fs.promises.appendFile(FILE, batch).catch(console.error);
};

// Make sure we write logs every few seconds, even if the batch isn't full
setInterval(flushLogs, FLUSH_INTERVAL);

// ------------------- Record System Info -------------------
// This function gathers all system info and logs it
const logSystemInfo = async () => {
    try {
        // Memory info
        const freeMemory = (os.freemem() / os.totalmem()) * 100;
        const usedMemoryPercent = 100 - freeMemory;

        // Who is running this machine
        const user = os.userInfo().username;
        const host = os.hostname();
        const systemUptime = os.uptime(); // in seconds

        // CPU usage approximation
        const cpuTimes = os.cpus().map(cpu => cpu.times);
        const totalIdle = cpuTimes.reduce((acc, t) => acc + t.idle, 0);
        const totalTick = cpuTimes.reduce(
            (acc, t) => acc + t.user + t.nice + t.sys + t.idle + t.irq,
            0
        );
        const cpuPercent = 100 - (totalIdle / totalTick) * 100;

        // Find IP address
        const ipAddrObject = await lookup(host).catch(() => ({ address: 'Unknown IP Address' }));
        const ipAddr = ipAddrObject.address;

        // A unique ID for this log entry
        const requestId = crypto.randomUUID();

        // Build the log entry as a nice object
        const logEntry = {
            timestamp: new Date().toISOString(),
            level: "INFO",
            user: user,
            host: host,
            ip: ipAddr,
            freeMemoryPercent: freeMemory.toFixed(2),
            usedMemoryPercent: usedMemoryPercent.toFixed(2),
            cpuPercent: cpuPercent.toFixed(2),
            uptimeSeconds: systemUptime,
            event: "SystemInfo",
            processId: process.pid,
            requestId: requestId
        };

        // Send it to our logger
        logger.log(logEntry);

        // If our buffer is full, write it to file
        if (logBuffer.length >= BATCH_SIZE) {
            await flushLogs();
        }
    } catch (err) {
        // If anything goes wrong, log it as an ERROR
        logger.log({
            timestamp: new Date().toISOString(),
            level: "ERROR",
            event: "SystemInfoError",
            error: err.stack,
            processId: process.pid,
            requestId: crypto.randomUUID()
        });
    }
};

// ------------------- Start Logging -------------------
// Log system info every second
setInterval(logSystemInfo, 1000);
