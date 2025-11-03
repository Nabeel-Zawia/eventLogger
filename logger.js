const fs = require('fs')
const os = require('os')
const {lookup} = require('dns').promises

const EventEmitter = require('events')

class Logger extends EventEmitter{
    log(message){
        this.emit('message',{message})
    }
}

const logger = new Logger()
const FILE = './evenlog.txt'

const logToFile = (event) => {
    const logMessage = `${new Date().toISOString()} - ${event.message}`
    fs.promises.appendFile(FILE,logMessage + '\n').catch(console.error)
}

logger.on('message',logToFile)

const  logSystemInfo = async ()=>{
    const freeMemory = (os.freemem() / os.totalmem()) * 100;
    const userInfo = os.userInfo().username;
    const host = os.hostname();
    const usedMemoryPercent = 100 - freeMemory;
    const ipAddrObject = await lookup(host).catch(()=> ({address:'Unknown IP Address'}))
    const ipAddr = ipAddrObject.address
    logger.log(`User: ${userInfo} - Host: ${host} - IP: ${ipAddr}`);
    logger.log(`Free memory : ${freeMemory.toFixed(2)}%`);
    logger.log(`Used memory: ${usedMemoryPercent.toFixed(2)}%`);
   
}


setInterval(logSystemInfo, 300);
