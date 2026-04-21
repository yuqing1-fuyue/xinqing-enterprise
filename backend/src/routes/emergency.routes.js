// ============================================
// 心晴 - 紧急求助路由
// ============================================

const express = require('express');
const router = express.Router();
const { success } = require('../utils/response');

// 获取紧急求助热线
router.get('/hotlines', async (req, res) => {
  try {
    const hotlines = [
      { id: 1, name: '全国心理援助热线', phone: '400-161-9995', available: '24小时', description: '专业心理咨询服务' },
      { id: 2, name: '北京心理危机研究与干预中心', phone: '010-82951332', available: '24小时', description: '危机干预服务' },
      { id: 3, name: '生命热线', phone: '400-821-1215', available: '24小时', description: '危机干预与自杀预防' },
      { id: 4, name: '希望24热线', phone: '400-161-9995', available: '24小时', description: '全国青少年心理援助' },
      { id: 5, name: '心理紧急援助热线', phone: '010-8295-1332', available: '24小时', description: '心理紧急援助' },
    ];
    return success(res, hotlines);
  } catch (err) {
    return success(res, hotlines);
  }
});

// 获取急救资源
router.get('/resources', async (req, res) => {
  try {
    const resources = [
      { id: 1, title: '自我帮助技巧', description: '简单的自我缓解技巧' },
      { id: 2, title: '放松练习指南', description: '快速放松的方法' },
      { id: 3, title: '危机应对策略', description: '如何应对心理危机' },
    ];
    return success(res, resources);
  } catch (err) {
    return success(res, []);
  }
});

module.exports = router;
