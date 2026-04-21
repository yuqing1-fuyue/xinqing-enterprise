// ============================================
// 心晴 - 心理测评路由
// 心理量表测试
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate } = require('../middleware/auth.middleware');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 预定义心理量表
const SCALES = {
  SDS: {
    name: '抑郁自评量表 (SDS)',
    code: 'SDS',
    description: '用于评估抑郁状态的严重程度',
    category: 'depression',
    duration: 10,
    questions: [
      { id: 1, text: '我感到情绪沮丧，郁闷', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 2, text: '我感到早晨心情最好', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 3, text: '我要哭或想哭', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 4, text: '我夜间睡眠不好', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 5, text: '我吃饭像平时一样多', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 6, text: '我的性功能正常', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 7, text: '我感到体重减轻', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 8, text: '我为便秘烦恼', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 9, text: '心跳比平时快', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 10, text: '我无故感到疲劳', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 11, text: '我的头脑像往常一样清楚', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 12, text: '我做事情像平时一样不感到困难', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 13, text: '我坐卧难安，难以保持平静', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 14, text: '我对未来感到有希望', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 15, text: '我比平时更容易激怒', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 16, text: '我觉得决定什么事很容易', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 17, text: '我感到自己是有用的和不可缺少的人', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 18, text: '我的生活很有意义', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 19, text: '假若我死了别人会过得更好', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 20, text: '我仍旧喜爱自己平时喜爱的东西', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
    ],
    scoringRules: { type: 'positive', reverseQuestions: [2, 5, 6, 11, 12, 14, 16, 17, 18, 20] },
    interpretation: {
      normal: { range: '0-0.5', description: '正常范围', suggestions: ['继续保持良好的生活习惯'] },
      mild: { range: '0.5-0.6', description: '轻度抑郁', suggestions: ['建议多参加户外活动', '保持规律作息'] },
      moderate: { range: '0.6-0.7', description: '中度抑郁', suggestions: ['建议寻求心理咨询', '与朋友家人交流'] },
      severe: { range: '0.7-1.0', description: '重度抑郁', suggestions: ['建议尽快就医', '寻求专业帮助'] },
    },
  },
  SAS: {
    name: '焦虑自评量表 (SAS)',
    code: 'SAS',
    description: '用于评估焦虑状态的严重程度',
    category: 'anxiety',
    duration: 10,
    questions: [
      { id: 1, text: '我觉得比平时容易紧张和着急', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 2, text: '我无缘无故地感到害怕', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 3, text: '我容易心里烦乱或觉得惊恐', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 4, text: '我觉得我可能将要发疯', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 5, text: '我觉得一切都很好，也不会发生什么不幸', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 6, text: '我手脚发抖打颤', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 7, text: '我因为头痛、头颈痛和背痛而苦恼', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 8, text: '我感觉容易衰弱和疲乏', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 9, text: '我觉得心平气和，并且容易安静坐着', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 10, text: '我觉得心跳得很快', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 11, text: '我因为一阵阵头晕而苦恼', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 12, text: '我有晕倒发作，或觉得要晕倒似的', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 13, text: '我吸气呼气都感到很容易', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 14, text: '我的手脚麻木和刺痛', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 15, text: '我因为胃痛和消化不良而苦恼', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 16, text: '我常常要小便', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 17, text: '我的手常常是干燥温暖的', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 18, text: '我脸红发热', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 19, text: '我容易入睡并且一夜睡得很好', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
      { id: 20, text: '我做恶梦', options: ['没有或很少时间', '小部分时间', '相当多时间', '绝大部分时间'] },
    ],
    scoringRules: { type: 'positive', reverseQuestions: [5, 9, 13, 17, 19] },
    interpretation: {
      normal: { range: '25-49', description: '正常范围', suggestions: ['继续保持'] },
      mild: { range: '50-59', description: '轻度焦虑', suggestions: ['放松训练', '深呼吸练习'] },
      moderate: { range: '60-69', description: '中度焦虑', suggestions: ['建议心理咨询', '学习放松技巧'] },
      severe: { range: '70-100', description: '重度焦虑', suggestions: ['建议就医', '专业治疗'] },
    },
  },
  PHQ9: {
    name: 'PHQ-9抑郁症筛查量表',
    code: 'PHQ9',
    description: '国际通用的抑郁筛查工具',
    category: 'depression',
    duration: 5,
    questions: [
      { id: 1, text: '做事时提不起劲或没有兴趣', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 2, text: '感到心情低落、沮丧或绝望', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 3, text: '入睡困难、睡不安稳或睡眠过多', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 4, text: '感觉疲倦或没有活力', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 5, text: '食欲不振或吃太多', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 6, text: '觉得自己很糟或很失败，或让自己或家人失望', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 7, text: '对事物专注有困难，例如看报纸或看电视时', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 8, text: '动作或说话速度缓慢，或相反', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 9, text: '有不如死掉或用某种方式伤害自己的念头', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
    ],
    scoringRules: { type: 'sum' },
    interpretation: {
      none: { range: '0-4', description: '无抑郁', suggestions: ['保持健康生活方式'] },
      mild: { range: '5-9', description: '轻度抑郁', suggestions: ['自我调节', '关注情绪'] },
      moderate: { range: '10-14', description: '中度抑郁', suggestions: ['建议咨询', '寻求支持'] },
      moderatelySevere: { range: '15-19', description: '中重度抑郁', suggestions: ['建议就医', '专业干预'] },
      severe: { range: '20-27', description: '重度抑郁', suggestions: ['立即就医', '危机干预'] },
    },
  },
  GAD7: {
    name: 'GAD-7焦虑症筛查量表',
    code: 'GAD7',
    description: '广泛性焦虑障碍筛查工具',
    category: 'anxiety',
    duration: 5,
    questions: [
      { id: 1, text: '感到紧张、焦虑或着急', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 2, text: '无法停止或控制担忧', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 3, text: '对各种事情担忧过多', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 4, text: '很难放松下来', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 5, text: '由于担忧而难以入睡', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 6, text: '感到不安或容易烦恼', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
      { id: 7, text: '对未来感到害怕', options: ['完全没有', '好几天', '一半以上天数', '几乎每天'] },
    ],
    scoringRules: { type: 'sum' },
    interpretation: {
      minimal: { range: '0-4', description: '极轻或无焦虑', suggestions: ['正常'] },
      mild: { range: '5-9', description: '轻度焦虑', suggestions: ['监测观察'] },
      moderate: { range: '10-14', description: '中度焦虑', suggestions: ['建议咨询'] },
      severe: { range: '15-21', description: '重度焦虑', suggestions: ['建议就医'] },
    },
  },
};

// 获取量表列表
router.get('/scales', async (req, res) => {
  try {
    const scalesList = Object.values(SCALES).map(scale => ({
      code: scale.code,
      name: scale.name,
      description: scale.description,
      category: scale.category,
      duration: scale.duration,
      questionCount: scale.questions.length,
    }));

    return success(res, scalesList);

  } catch (err) {
    logger.error('获取量表列表错误:', err);
    return error(res, '获取失败', 'GET_SCALES_ERROR', 500);
  }
});

// 获取量表详情（包含题目）
router.get('/scales/:code', authenticate, async (req, res) => {
  try {
    const { code } = req.params;
    const scale = SCALES[code.toUpperCase()];

    if (!scale) {
      return error(res, '量表不存在', 'SCALE_NOT_FOUND', 404);
    }

    return success(res, {
      code: scale.code,
      name: scale.name,
      description: scale.description,
      category: scale.category,
      duration: scale.duration,
      instructions: '请根据您最近两周的实际感受，选择最符合的选项。',
      questions: scale.questions,
    });

  } catch (err) {
    logger.error('获取量表详情错误:', err);
    return error(res, '获取失败', 'GET_SCALE_ERROR', 500);
  }
});

// 提交测评
router.post('/submit', authenticate, async (req, res) => {
  try {
    const { scaleCode, answers } = req.body;

    const scale = SCALES[scaleCode.toUpperCase()];

    if (!scale) {
      return error(res, '量表不存在', 'SCALE_NOT_FOUND', 404);
    }

    if (!answers || Object.keys(answers).length !== scale.questions.length) {
      return error(res, '请完成所有题目', 'INCOMPLETE_ANSWERS', 400);
    }

    // 计算分数
    const { scoringRules } = scale;
    let totalScore = 0;

    if (scoringRules.type === 'sum') {
      totalScore = Object.values(answers).reduce((sum, val) => sum + parseInt(val), 0);
    } else {
      Object.entries(answers).forEach(([qId, val]) => {
        const questionId = parseInt(qId);
        const isReverse = scoringRules.reverseQuestions.includes(questionId);
        const score = isReverse ? 3 - parseInt(val) : parseInt(val);
        totalScore += score;
      });
    }

    // 确定结果等级
    let resultLevel = 'normal';
    let interpretation = {};

    if (scoringRules.type === 'sum') {
      if (scale.interpretation.normal.range.includes('-')) {
        const [min, max] = scale.interpretation.normal.range.split('-').map(Number);
        if (totalScore >= min && totalScore <= max) resultLevel = 'normal';
      }
      for (const [key, val] of Object.entries(scale.interpretation)) {
        if (val.range.includes('-')) {
          const [min, max] = val.range.split('-').map(Number);
          if (totalScore >= min && totalScore <= max) {
            resultLevel = key;
            break;
          }
        }
      }
    }

    interpretation = scale.interpretation[resultLevel] || scale.interpretation.normal;

    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO assessment_records (user_id, scale_id, answers, score, result_level, interpretation, suggestions)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        scaleCode,
        JSON.stringify(answers),
        totalScore,
        resultLevel,
        interpretation.description,
        JSON.stringify(interpretation.suggestions),
      ]
    );

    logger.info(`用户 ${req.user.username} 完成测评 ${scaleCode}，得分 ${totalScore}`);

    return success(res, {
      recordId: result.insertId,
      score: totalScore,
      resultLevel,
      interpretation: interpretation.description,
      suggestions: interpretation.suggestions,
    }, '测评完成');

  } catch (err) {
    logger.error('提交测评错误:', err);
    return error(res, '提交失败', 'SUBMIT_ASSESSMENT_ERROR', 500);
  }
});

// 获取测评记录
router.get('/records', authenticate, async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const offset = (page - 1) * pageSize;
    const pool = getPool();

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM assessment_records WHERE user_id = ?',
      [req.user.id]
    );
    const total = countResult[0].total;

    const [records] = await pool.execute(
      `SELECT ar.*, 
              CASE 
                WHEN ar.scale_id = 'SDS' THEN '抑郁自评量表'
                WHEN ar.scale_id = 'SAS' THEN '焦虑自评量表'
                WHEN ar.scale_id = 'PHQ9' THEN 'PHQ-9抑郁症筛查量表'
                WHEN ar.scale_id = 'GAD7' THEN 'GAD-7焦虑症筛查量表'
                ELSE ar.scale_id
              END as scale_name
       FROM assessment_records ar
       WHERE ar.user_id = ?
       ORDER BY ar.completed_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.id, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, records, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });

  } catch (err) {
    logger.error('获取测评记录错误:', err);
    return error(res, '获取失败', 'GET_RECORDS_ERROR', 500);
  }
});

module.exports = router;
