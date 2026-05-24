const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const LOG_DIR = path.join(process.cwd(), 'logs');
const APP_LOG_FILE = path.join(LOG_DIR, 'app.log');

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function normalizeError(error) {
  if (!error) {
    return null;
  }

  return {
    name: error.name || 'Error',
    message: error.message || String(error),
    stack: error.stack || ''
  };
}

function appendLog(entry) {
  try {
    ensureLogDir();
    const line = `${JSON.stringify({
      ts: new Date().toISOString(),
      ...entry
    })}\n`;
    fs.appendFileSync(APP_LOG_FILE, line, 'utf8');
  } catch {
    // ignore logging failures
  }
}

function readLogs(limit = 200) {
  ensureLogDir();
  if (!fs.existsSync(APP_LOG_FILE)) {
    return [];
  }

  const lines = fs
    .readFileSync(APP_LOG_FILE, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean);

  return lines
    .slice(-Math.max(1, limit))
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return {
          ts: new Date().toISOString(),
          level: 'error',
          category: 'logger',
          event: 'parse_error',
          raw: line
        };
      }
    });
}

function clearLogs() {
  ensureLogDir();
  if (fs.existsSync(APP_LOG_FILE)) {
    fs.unlinkSync(APP_LOG_FILE);
  }
}

function createTraceId(prefix = 'trace') {
  const suffix = crypto.randomBytes(6).toString('hex');
  return `${prefix}_${Date.now()}_${suffix}`;
}

function createScopedLogger(base = {}) {
  return {
    log(level, category, event, details = {}) {
      appendLog({
        level,
        category,
        event,
        ...base,
        ...details
      });
    },
    info(category, event, details = {}) {
      this.log('info', category, event, details);
    },
    warn(category, event, details = {}) {
      this.log('warn', category, event, details);
    },
    error(category, event, error, details = {}) {
      this.log('error', category, event, {
        ...details,
        error: normalizeError(error)
      });
    },
    child(extra = {}) {
      return createScopedLogger({
        ...base,
        ...extra
      });
    }
  };
}

module.exports = {
  APP_LOG_FILE,
  appendLog,
  clearLogs,
  createScopedLogger,
  createTraceId,
  normalizeError,
  readLogs
};
