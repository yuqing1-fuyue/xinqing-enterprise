// ============================================
// 心晴 - 后端入口文件
// 企业级心理健康支持平台 API
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const xss = require('xss-clean');

// 导入配置
const config = require('./config');
const { connectDB } = require('./config/database');
const { setupSocketIO } = require('./config/socketio');
const logger = require('./utils/logger');

// 导入路由
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const moodRoutes = require('./routes/mood.routes');
const diaryRoutes = require('./routes/diary.routes');
const treeHoleRoutes = require('./routes/treehole.routes');
const chatRoutes = require('./routes/chat.routes');
const forumRoutes = require('./routes/forum.routes');
const consultationRoutes = require('./routes/consultation.routes');
const assessmentRoutes = require('./routes/assessment.routes');
const meditationRoutes = require('./routes/meditation.routes');
const sleepRoutes = require('./routes/sleep.routes');
const musicRoutes = require('./routes/music.routes');
const studyRoutes = require('./routes/study.routes');
const knowledgeRoutes = require('./routes/knowledge.routes');
const emergencyRoutes = require('./routes/emergency.routes');
const aiRoutes = require('./routes/ai.routes');
const notificationRoutes = require('./routes/notification.routes');
const adminRoutes = require('./routes/admin.routes');

// 导入中间件
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const { requestLogger } = require('./middleware/logger.middleware');
const { validateRequest } = require('./middleware/validate.middleware');

const app = express();

// ============================================
// 安全中间件
// ============================================

// Helmet安全头
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", "ws:", "wss:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// 防止HTTP参数污染
app.use(hpp());

// XSS防护
app.use(xss());

// ============================================
// CORS配置
// ============================================

app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
}));

// ============================================
// 限流配置
// ============================================

// API限流
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: '请求过于频繁，请稍后再试',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 认证限流（更严格的限制）
const authLimiter = rateLimit({
  windowMs: config.rateLimit.authWindowMs,
  max: config.rateLimit.authMaxRequests,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: '登录尝试过于频繁，请15分钟后再试',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/v1/', apiLimiter);
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);

// ============================================
// 主体配置
// ============================================

// 压缩响应
app.use(compression());

// 请求日志
app.use(morgan(config.log.format, {
  stream: {
    write: (message) => logger.info(message.trim()),
  },
}));

// 请求ID
app.use((req, res, next) => {
  req.id = require('uuid').v4();
  res.setHeader('X-Request-ID', req.id);
  next();
});

// ============================================
// 路由配置
// ============================================

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: config.app.version,
    },
  });
});

// 就绪检查
app.get('/ready', (req, res) => {
  // 可以添加更多依赖检查（数据库、Redis等）
  res.json({
    success: true,
    data: {
      status: 'ready',
      timestamp: new Date().toISOString(),
    },
  });
});

// API路由
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/moods', moodRoutes);
app.use('/api/v1/diaries', diaryRoutes);
app.use('/api/v1/treehole', treeHoleRoutes);
app.use('/api/v1/chats', chatRoutes);
app.use('/api/v1/forums', forumRoutes);
app.use('/api/v1/consultations', consultationRoutes);
app.use('/api/v1/assessments', assessmentRoutes);
app.use('/api/v1/meditations', meditationRoutes);
app.use('/api/v1/sleep', sleepRoutes);
app.use('/api/v1/music', musicRoutes);
app.use('/api/v1/study', studyRoutes);
app.use('/api/v1/knowledge', knowledgeRoutes);
app.use('/api/v1/emergency', emergencyRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/admin', adminRoutes);

// 指标端点 (Prometheus)
if (config.prometheus.enabled) {
  const prometheusClient = require('./utils/prometheus');
  app.get('/metrics', (req, res) => {
    res.set('Content-Type', prometheusClient.register.contentType);
    res.end(prometheusClient.register.metrics());
  });
}

// ============================================
// 错误处理
// ============================================

// 404处理
app.use(notFoundHandler);

// 全局错误处理
app.use(errorHandler);

// ============================================
// 服务器启动
// ============================================

async function startServer() {
  try {
    // 连接数据库（可选，不影响启动）
    try {
      await connectDB();
      logger.info('✓ 数据库连接成功');
    } catch (dbError) {
      logger.warn('⚠ 数据库连接失败，将使用演示模式');
    }

    // 设置Socket.IO
    const httpServer = require('http').createServer(app);
    setupSocketIO(httpServer);
    logger.info('✓ Socket.IO已初始化');

    // 启动HTTP服务器
    httpServer.listen(config.app.port, () => {
      logger.info(`
╔════════════════════════════════════════════════════╗
║                                                    ║
║   🟢 心晴同行 - 企业级心理健康支持平台             ║
║                                                    ║
║   API Server: http://localhost:${config.app.port}                    ║
║   API版本: ${config.app.version}                                     ║
║   环境: ${config.app.env}                                        ║
║                                                    ║
╚════════════════════════════════════════════════════╝
      `);
    });

    // 优雅关闭
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('服务器启动失败:', error);
    process.exit(1);
  }
}

async function gracefulShutdown(signal) {
  logger.info(`\n${signal}收到信号，开始优雅关闭...`);
  
  try {
    const httpServer = require('http').createServer(app);
    httpServer.close(() => {
      logger.info('HTTP服务器已关闭');
      process.exit(0);
    });

    // 设置超时
    setTimeout(() => {
      logger.error('无法在规定时间内关闭，强制退出');
      process.exit(1);
    }, 10000);
  } catch (error) {
    logger.error('关闭时出错:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
