// ============================================
// 心晴 - 统一路由导出
// 聚合所有功能路由
// ============================================

const express = require('express');
const router = express.Router();

const consultationRoutes = require('./consultation.routes');
const meditationRoutes = require('./meditation.routes');
const sleepRoutes = require('./sleep.routes');
const musicRoutes = require('./music.routes');
const studyRoutes = require('./study.routes');
const knowledgeRoutes = require('./knowledge.routes');
const emergencyRoutes = require('./emergency.routes');
const aiRoutes = require('./ai.routes');
const notificationRoutes = require('./notification.routes');
const adminRoutes = require('./admin.routes');

// 咨询预约
router.use('/consultations', consultationRoutes);

// 冥想引导
router.use('/meditations', meditationRoutes);

// 睡眠追踪
router.use('/sleep', sleepRoutes);

// 音乐疗愈
router.use('/music', musicRoutes);

// 学习管理
router.use('/study', studyRoutes);

// 知识库
router.use('/knowledge', knowledgeRoutes);

// 紧急求助
router.use('/emergency', emergencyRoutes);

// AI助手
router.use('/ai', aiRoutes);

// 通知
router.use('/notifications', notificationRoutes);

// 管理后台
router.use('/admin', adminRoutes);

module.exports = router;
