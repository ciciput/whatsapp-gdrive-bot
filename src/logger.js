const fs = require('fs');
const path = require('path');

// Create logs directory if not exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const getTimestamp = () => {
  return new Date().toISOString();
};

const logger = {
  info: (message, data = '') => {
    const log = `[${getTimestamp()}] INFO: ${message} ${data}`;
    console.log(`ℹ️  ${log}`);
    fs.appendFileSync(path.join(logsDir, 'bot.log'), log + '\n');
  },
  
  error: (message, error = '') => {
    const log = `[${getTimestamp()}] ERROR: ${message} ${error}`;
    console.error(`❌ ${log}`);
    fs.appendFileSync(path.join(logsDir, 'error.log'), log + '\n');
  },
  
  warn: (message, data = '') => {
    const log = `[${getTimestamp()}] WARN: ${message} ${data}`;
    console.warn(`⚠️  ${log}`);
    fs.appendFileSync(path.join(logsDir, 'bot.log'), log + '\n');
  },
  
  success: (message, data = '') => {
    const log = `[${getTimestamp()}] SUCCESS: ${message} ${data}`;
    console.log(`✅ ${log}`);
    fs.appendFileSync(path.join(logsDir, 'bot.log'), log + '\n');
  }
};

module.exports = { logger };
