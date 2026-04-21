// ============================================
// 心晴 - 知识库路由
// ============================================

const express = require('express');
const router = express.Router();
const { success, error } = require('../utils/response');

// 知识库文章
const articles = [
  {
    id: 1,
    title: '如何应对考试焦虑',
    category: '考试焦虑',
    author: '心理咨询师团队',
    views: 1250,
    likes: 89,
    content: '考试焦虑是很多学生面临的问题...',
    tags: ['考试', '焦虑', '放松技巧'],
    createdAt: '2024-01-15',
  },
  {
    id: 2,
    title: '改善睡眠质量的10个方法',
    category: '睡眠',
    author: '健康专家',
    views: 2340,
    likes: 156,
    content: '良好的睡眠对身心健康至关重要...',
    tags: ['睡眠', '健康', '生活习惯'],
    createdAt: '2024-01-12',
  },
  {
    id: 3,
    title: '人际交往技巧',
    category: '人际关系',
    author: '社交导师',
    views: 1890,
    likes: 112,
    content: '良好的人际关系是幸福生活的基础...',
    tags: ['社交', '沟通', '人际关系'],
    createdAt: '2024-01-10',
  },
  {
    id: 4,
    title: '情绪管理指南',
    category: '情绪调节',
    author: '心理咨询师团队',
    views: 3100,
    likes: 234,
    content: '学会管理情绪，让生活更美好...',
    tags: ['情绪', '心理健康', '自我调节'],
    createdAt: '2024-01-08',
  },
  {
    id: 5,
    title: '自我成长之路',
    category: '自我成长',
    author: '人生导师',
    views: 980,
    likes: 67,
    content: '每个人都在不断成长和进步...',
    tags: ['成长', '自我认知', '目标设定'],
    createdAt: '2024-01-05',
  },
  {
    id: 6,
    title: '正念冥想入门',
    category: '冥想',
    author: '冥想教练',
    views: 1560,
    likes: 98,
    content: '正念冥想是一种简单有效的放松方法...',
    tags: ['冥想', '放松', '正念'],
    createdAt: '2024-01-03',
  },
  {
    id: 7,
    title: '考试焦虑的认知行为疗法',
    category: '考试焦虑',
    author: '专业心理咨询师',
    views: 890,
    likes: 56,
    content: '认知行为疗法是治疗考试焦虑的有效方法...',
    tags: ['CBT', '考试焦虑', '专业方法'],
    createdAt: '2024-01-01',
  },
];

// 获取文章列表
router.get('/', async (req, res) => {
  try {
    const { category, keyword, page = 1, pageSize = 10 } = req.query;
    let filtered = [...articles];

    if (category) {
      filtered = filtered.filter(a => a.category === category);
    }

    if (keyword) {
      filtered = filtered.filter(a => 
        a.title.includes(keyword) || a.content.includes(keyword)
      );
    }

    const total = filtered.length;
    const offset = (page - 1) * pageSize;
    const paginatedArticles = filtered.slice(offset, offset + parseInt(pageSize));

    return success(res, {
      articles: paginatedArticles,
      pagination: {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (err) {
    return error(res, '获取失败', 'GET_ARTICLES_ERROR', 500);
  }
});

// 获取分类列表
router.get('/categories', async (req, res) => {
  try {
    const categories = [
      { id: '考试焦虑', name: '考试焦虑', count: 2 },
      { id: '睡眠', name: '睡眠问题', count: 1 },
      { id: '人际关系', name: '人际关系', count: 1 },
      { id: '情绪调节', name: '情绪调节', count: 1 },
      { id: '自我成长', name: '自我成长', count: 1 },
      { id: '冥想', name: '冥想', count: 1 },
    ];
    return success(res, categories);
  } catch (err) {
    return error(res, '获取失败', 'GET_CATEGORIES_ERROR', 500);
  }
});

// 获取文章详情
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const article = articles.find(a => a.id === parseInt(id));
    
    if (!article) {
      return error(res, '文章不存在', 'NOT_FOUND', 404);
    }

    return success(res, article);
  } catch (err) {
    return error(res, '获取失败', 'GET_ARTICLE_ERROR', 500);
  }
});

// 点赞文章
router.post('/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    return success(res, { likes: 100 }, '点赞成功');
  } catch (err) {
    return error(res, '点赞失败', 'LIKE_ERROR', 500);
  }
});

module.exports = router;
