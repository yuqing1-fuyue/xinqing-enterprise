// ============================================
// 心晴 - Zod 数据校验 Schema
// 使用 Zod 替代手写验证，提供更强的类型安全和可读性
// ============================================

const { z } = require('zod');

// ---- 通用 Schema ----
const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

const idParamSchema = z.object({
  id: z.string().uuid('ID 格式不正确'),
});

// ---- 用户相关 ----
const registerSchema = z.object({
  username: z.string()
    .min(3, '用户名至少3个字符')
    .max(20, '用户名最多20个字符')
    .regex(/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/, '用户名只能包含字母、数字、下划线和中文'),
  email: z.string().email('邮箱格式不正确'),
  password: z.string()
    .min(8, '密码至少8个字符')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, '密码需包含大写字母、小写字母和数字'),
  name: z.string().min(2, '姓名至少2个字符').max(20).optional(),
  department: z.string().max(50).optional(),
});

const loginSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
});

const updateProfileSchema = z.object({
  name: z.string().min(2).max(20).optional(),
  email: z.string().email().optional(),
  avatar: z.string().url().optional(),
  department: z.string().max(50).optional(),
});

// ---- 心情打卡 ----
const moodCheckinSchema = z.object({
  mood_score: z.number().int().min(1, '心情分数最低为1').max(5, '心情分数最高为5'),
  mood_type: z.enum(['happy', 'calm', 'neutral', 'anxious', 'sad'], {
    errorMap: () => ({ message: '心情类型无效' }),
  }),
  note: z.string().max(500, '备注最多500字').optional(),
  tags: z.array(z.string().max(20)).max(5, '最多5个标签').optional(),
});

// ---- 心灵树洞帖子 ----
const createPostSchema = z.object({
  title: z.string().min(2, '标题至少2个字符').max(100, '标题最多100字符'),
  content: z.string().min(10, '内容至少10个字符').max(5000, '内容最多5000字符'),
  category: z.enum(['emotion', 'workplace', 'relationship', 'growth', 'other'], {
    errorMap: () => ({ message: '分类无效' }),
  }),
  is_anonymous: z.boolean().default(false),
});

const updatePostSchema = z.object({
  title: z.string().min(2).max(100).optional(),
  content: z.string().min(10).max(5000).optional(),
  category: z.enum(['emotion', 'workplace', 'relationship', 'growth', 'other']).optional(),
});

// ---- 评论 ----
const createCommentSchema = z.object({
  content: z.string().min(1, '评论不能为空').max(1000, '评论最多1000字符'),
});

// ---- AI 助手 ----
const chatMessageSchema = z.object({
  message: z.string().min(1, '消息不能为空').max(2000, '消息最多2000字符'),
  conversation_id: z.string().uuid().optional(),
});

// ---- 紧急求助 ----
const emergencyContactSchema = z.object({
  name: z.string().min(1, '姓名不能为空').max(20),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确'),
  relationship: z.string().max(20).optional(),
});

// ---- 管理后台 ----
const adminLoginSchema = z.object({
  username: z.string().min(1, '请输入管理员用户名'),
  password: z.string().min(1, '请输入密码'),
});

module.exports = {
  // 通用
  paginationSchema,
  idParamSchema,

  // 用户
  registerSchema,
  loginSchema,
  updateProfileSchema,

  // 心情打卡
  moodCheckinSchema,

  // 树洞
  createPostSchema,
  updatePostSchema,

  // 评论
  createCommentSchema,

  // AI
  chatMessageSchema,

  // 紧急
  emergencyContactSchema,

  // 管理
  adminLoginSchema,
};
