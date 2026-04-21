// ============================================
// 心晴 - 请求日志中间件
// ============================================

const logger = require('../utils/logger');

const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const log = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    };

    if (res.statusCode >= 400) {
      logger.warn('请求错误:', log);
    } else {
      logger.info('请求完成:', log);
    }
  });

  next();
};

module.exports = {
  requestLogger,
};
