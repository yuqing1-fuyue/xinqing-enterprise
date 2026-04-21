// ============================================
// 心晴 - AI助手路由
// ============================================

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

// AI对话
router.post('/chat', authenticate, async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return error(res, '请输入消息', 'VALIDATION_ERROR', 400);
    }

    // 消息长度限制
    if (message.length > 500) {
      return error(res, '消息内容过长，请控制在500字以内', 'MESSAGE_TOO_LONG', 400);
    }

    // 敏感词检查
    const filterResult = require('../utils/sensitiveFilter').sensitiveWordFilter.check(message);
    if (filterResult.hasSensitive && filterResult.level >= 2) {
      return error(res, '您的消息可能包含敏感内容，请修改后重试', 'SENSITIVE_CONTENT', 400);
    }

    // 增强的AI回复逻辑（演示用）
    const responses = {
      '焦虑': '听起来你现在感到焦虑。焦虑是一种常见的情绪反应。你可以尝试深呼吸放松，或者和我聊聊是什么让你感到焦虑。',
      '压力': '压力是现代人常面对的问题。建议你试试时间管理技巧，或者每天留出一点时间做自己喜欢的事情来放松。',
      '失眠': '睡眠问题可能会影响你的日常生活。建议保持规律的作息时间，睡前避免使用电子设备，可以尝试冥想放松。',
      '学习': '学习上的困难是很多学生都会遇到的问题。不要对自己太苛刻，制定合理的学习计划，适时休息很重要。',
      '人际': '人际关系有时会让人感到困惑。尝试换位思考，保持开放的心态，真诚的沟通往往能解决很多问题。',
      '情绪': '情绪波动是正常的。学会识别和接纳自己的情绪，必要时寻求朋友或专业人士的帮助。',
      '你好': '你好！有什么我可以帮助你的吗？我可以聊聊学习压力、人际关系、情绪管理、睡眠问题等话题。',
      '帮助': '我可以帮助你：\n1. 情绪疏导\n2. 学习压力建议\n3. 人际关系指导\n4. 睡眠改善建议\n5. 放松技巧分享\n\n请告诉我你现在面临的问题。',
    };

    let reply = '谢谢你的分享。我能理解你的感受。如果你需要更多帮助，建议联系专业的心理咨询师。';
    let category = 'general';
    
    for (const [keyword, response] of Object.entries(responses)) {
      if (message.includes(keyword)) {
        reply = response;
        category = keyword;
        break;
      }
    }

    logger.info(`AI回复 [${category}]: ${reply.substring(0, 50)}... userId=${req.user.id}`);

    return success(res, {
      reply,
      category,
      timestamp: new Date().toISOString(),
      suggestions: ['深呼吸放松', '找人倾诉', '写日记记录'],
    });
  } catch (err) {
    logger.error('AI对话错误:', err);
    return error(res, '服务错误', 'AI_ERROR', 500);
  }
});

// 获取AI建议
router.get('/suggestions', authenticate, async (req, res) => {
  try {
    const suggestions = [
      { id: 1, title: '深呼吸放松', description: '尝试4-7-8呼吸法' },
      { id: 2, title: '情绪日记', description: '记录你的情绪变化' },
      { id: 3, title: '正念冥想', description: '10分钟正念练习' },
      { id: 4, title: '寻求支持', description: '和朋友或家人聊聊' },
      { id: 5, title: '专业帮助', description: '考虑咨询心理咨询师' },
    ];
    return success(res, suggestions);
  } catch (err) {
    return error(res, '获取失败', 'GET_SUGGESTIONS_ERROR', 500);
  }
});

// 心理知识问答
router.get('/knowledge/:topic', authenticate, async (req, res) => {
  try {
    const { topic } = req.params;
    const knowledge = {
      '焦虑': '焦虑是对未来不确定性的担忧。适度焦虑可以激励我们，但过度焦虑会影响生活。',
      '抑郁': '抑郁是一种情绪障碍，表现为持续的情绪低落、兴趣减退等。',
      '压力': '压力是身体对挑战的自然反应。学会管理和缓解压力很重要。',
      '人际': '健康的人际关系需要相互尊重、理解和有效沟通。',
    };
    const answer = knowledge[topic] || '这是一个需要专业指导的话题，建议咨询心理咨询师。';
    return success(res, { topic, answer });
  } catch (err) {
    return error(res, '获取失败', 'GET_KNOWLEDGE_ERROR', 500);
  }
});

module.exports = router;
