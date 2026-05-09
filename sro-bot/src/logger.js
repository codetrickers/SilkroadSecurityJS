// Logger Module for TRSRO Bot
const fs = require('fs');
const path = require('path');

class Logger {
  constructor(logDir = './logs') {
    this.logDir = logDir;
    this.ensureLogDir();
    this.logFile = this.getLogFileName();
    this.logStream = null;
    this.enableConsole = true;
    this.enableFile = true;
    this.minLevel = 'info'; // debug, info, warn, error
  }

  ensureLogDir() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getLogFileName() {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
    return path.join(this.logDir, `bot-${dateStr}.log`);
  }

  getTimestamp() {
    const now = new Date();
    return now.toISOString().replace('T', ' ').substring(0, 23);
  }

  formatMessage(level, module, message) {
    const timestamp = this.getTimestamp();
    return `[${timestamp}] [${level.toUpperCase()}] [${module}] ${message}`;
  }

  write(level, module, message) {
    // Check log level
    const levels = { debug: 0, info: 1, warn: 2, error: 3 };
    if (levels[level] < levels[this.minLevel]) {
      return;
    }

    const formattedMessage = this.formatMessage(level, module, message);

    // Console output
    if (this.enableConsole) {
      const consoleMethod = level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log';
      console[consoleMethod](formattedMessage);
    }

    // File output
    if (this.enableFile) {
      if (!this.logStream) {
        this.logStream = fs.createWriteStream(this.logFile, { flags: 'a' });
      }
      this.logStream.write(formattedMessage + '\n');
    }
  }

  debug(module, message) {
    this.write('debug', module, message);
  }

  info(module, message) {
    this.write('info', module, message);
  }

  warn(module, message) {
    this.write('warn', module, message);
  }

  error(module, message) {
    this.write('error', module, message);
  }

  success(module, message) {
    this.write('info', module, `✓ ${message}`);
  }

  fail(module, message) {
    this.write('error', module, `✗ ${message}`);
  }

  // Packet logging
  packetIn(opcode, size) {
    this.debug('PACKET', `← 0x${opcode.toString(16).toUpperCase()} (${size} bytes)`);
  }

  packetOut(opcode, size) {
    this.debug('PACKET', `→ 0x${opcode.toString(16).toUpperCase()} (${size} bytes)`);
  }

  // Action logging
  action(action, details = '') {
    this.info('ACTION', `${action}${details ? ': ' + details : ''}`);
  }

  // Close log stream
  close() {
    if (this.logStream) {
      this.logStream.end();
      this.logStream = null;
    }
  }

  // Rotate log file (call at midnight or manually)
  rotate() {
    this.close();
    this.logFile = this.getLogFileName();
    this.logStream = null;
  }
}

// Create default logger instance
const logger = new Logger();

module.exports = { Logger, logger };
