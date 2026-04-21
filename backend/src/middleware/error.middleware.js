// ============================================
// 心晴 - 错误处理中间件
// ============================================

const logger = require('../utils/logger');

class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 404处理
const notFoundHandler = (req, res, next) => {
  const error = new AppError(`找不到路由: ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND');
  next(error);
};

// 全局错误处理
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // 记录日志
  logger.error(`${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);

  // 开发环境返回详细错误
  if (process.env.NODE_ENV === 'development') {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        stack: err.stack,
      },
    });
  }

  // 生产环境
  if (err.isOperational) {
    // 操作性错误
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  // 编程错误
  logger.error('程序错误:', err);
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: '服务器内部错误',
    },
  });
};

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
