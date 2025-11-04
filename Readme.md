# Node.js Event Logger

A lightweight, batch-based logger for Node.js that collects system information and writes logs to a file. It supports buffering, periodic flushing, and includes system stats like memory, CPU usage, uptime, and network information.

---

## Features

- Event-driven logging using EventEmitter.
- Batch writes to file to improve performance.
- Automatic periodic flush of logs, even if batch is not full.
- Captures detailed system information:
  - CPU usage
  - Memory usage
  - System uptime
  - Hostname
  - Username
  - IP address
- Unique request IDs for each log entry.
- Error handling for failed logging or system info retrieval.

---

## Installation

```bash
git clone https://github.com/Nabeel-Zawia/eventLogger
cd eventLogger
npm install
```

> Requires Node.js v18+ (for crypto.randomUUID()).

---

## Logger API

You can use the logger for custom messages as well:

```JS
logger.log({
    timestamp: new Date().toISOString(),
    level: "INFO",
    event: "CustomEvent",
    message: "This is a custom log message",
    requestId: crypto.randomUUID()
});
```

---

### Configuration

<table>
  <thead>
    <tr>
      <th>Setting</th>
      <th>Default</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>FILE</code></td>
      <td><code>'./eventlog.txt'</code></td>
      <td>Path to the log file.</td>
    </tr>
    <tr>
      <td><code>BATCH_SIZE</code></td>
      <td><code>20</code></td>
      <td>Number of logs to collect before writing to file.</td>
    </tr>
    <tr>
      <td><code>FLUSH_INTERVAL</code></td>
      <td><code>5000</code></td>
      <td>Time interval in ms to flush logs even if batch is not full.</td>
    </tr>
  </tbody>
</table>

---

## Log structure

1. System log in JSON structure:

```JSON
{
  "timestamp": "2025-11-03T15:00:00.000Z",
  "level": "INFO",
  "user": "username",
  "host": "hostname",
  "ip": "192.168.1.2",
  "freeMemoryPercent": "42.00",
  "usedMemoryPercent": "58.00",
  "cpuPercent": "30.00",
  "uptimeSeconds": 123456,
  "event": "SystemInfo",
  "processId": 12345,
  "requestId": "Address"
}
```

2. Error logs:

```JSON
{
  "timestamp": "2025-11-03T15:00:01.000Z",
  "level": "ERROR",
  "event": "SystemInfoError",
  "error": "Error stack trace...",
  "processId": 12345,
  "requestId": "Address"
}
```

---

## Logger flow

<p align="center">
  <img src="flow_img.png" alt="Logger Flow" width="500">
</p>

---

## Author
Nabeel Zawia
