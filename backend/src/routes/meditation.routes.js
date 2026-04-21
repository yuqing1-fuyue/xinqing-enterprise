// ============================================
// 心晴 - 冥想引导路由
// ============================================

const express = require('express');
const router = express.Router();
const { success, error } = require('../utils/response');

// 获取冥想内容列表
router.get('/', async (req, res) => {
  try {
    const meditations = [
      { id: 1, title: '呼吸放松', category: 'breathing', duration: 300, description: '通过调整呼吸节奏，达到放松身心的效果', icon: '🌬️' },
      { id: 2, title: '身体扫描', category: 'body-scan', duration: 600, description: '逐步关注身体各部位，释放紧张感', icon: '🔍' },
      { id: 3, title: '正念冥想', category: 'mindfulness', duration: 480, description: '专注当下，感受此刻的呼吸和身体', icon: '🧘' },
      { id: 4, title: '情绪释放', category: 'emotion', duration: 420, description: '接纳并释放负面情绪，找回内心平静', icon: '💫' },
      { id: 5, title: '睡前放松', category: 'sleep', duration: 900, description: '帮助您快速入睡，提高睡眠质量', icon: '😴' },
      { id: 6, title: '焦虑缓解', category: 'anxiety', duration: 360, description: '缓解焦虑情绪，恢复内心宁静', icon: '🌿' },
    ];
    return success(res, meditations);
  } catch (err) {
    return error(res, '获取失败', 'GET_MEDITATIONS_ERROR', 500);
  }
});

// 获取单个冥想
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const meditations = [
      { id: 1, title: '呼吸放松', category: 'breathing', duration: 300, description: '通过调整呼吸节奏，达到放松身心的效果', icon: '🌬️', steps: ['找一个舒适的位置坐下', '闭上眼睛，深呼吸3次', '慢慢吸气4秒，保持2秒', '缓慢呼气6秒', '重复5-10分钟'] },
      { id: 2, title: '身体扫描', category: 'body-scan', duration: 600, description: '逐步关注身体各部位，释放紧张感', icon: '🔍', steps: ['从脚趾开始关注', '逐步向上移动', '感受每个部位的放松', '最后到达头顶'] },
    ];
    const meditation = meditations.find(m => m.id === parseInt(id));
    if (!meditation) {
      return error(res, '不存在', 'NOT_FOUND', 404);
    }
    return success(res, meditation);
  } catch (err) {
    return error(res, '获取失败', 'GET_MEDITATION_ERROR', 500);
  }
});

module.exports = router;
