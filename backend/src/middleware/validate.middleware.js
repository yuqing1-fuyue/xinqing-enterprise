// ============================================
// 心晴 - 请求验证中间件 (Zod 版)
// 同时兼容旧 schema 和新 Zod schema
// ============================================

const { ZodError } = require('zod');
const { ErrorResponse } = require('../utils/response');

/**
 * 使用 Zod Schema 验证请求
 * @param {Object} options - { body?, query?, params? } 每个字段接受一个 Zod schema
 */
const validate = (options) => {
  return (req, res, next) => {
    const errors = [];

    if (options.body) {
      const result = options.body.safeParse(req.body);
      if (!result.success) {
        errors.push(...formatZodErrors(result.error, 'body'));
      } else {
        req.body = result.data; // 使用校验后的数据（含默认值/转换）
      }
    }

    if (options.query) {
      const result = options.query.safeParse(req.query);
      if (!result.success) {
        errors.push(...formatZodErrors(result.error, 'query'));
      } else {
        req.query = result.data;
      }
    }

    if (options.params) {
      const result = options.params.safeParse(req.params);
      if (!result.success) {
        errors.push(...formatZodErrors(result.error, 'params'));
      } else {
        req.params = result.data;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json(
        new ErrorResponse('请求参数验证失败', 'VALIDATION_ERROR', errors)
      );
    }

    next();
  };
};

/**
 * 兼容旧版手写 schema 的验证方法
 */
const validateRequest = (schema) => {
  return (req, res, next) => {
    const errors = [];

    if (schema.body) {
      for (const [field, rules] of Object.entries(schema.body)) {
        const value = req.body[field];

        if (rules.required && !value) {
          errors.push(`${field} 是必填项`);
          continue;
        }

        if (value && rules.type === 'string') {
          if (typeof value !== 'string') {
            errors.push(`${field} 必须是字符串`);
          } else {
            if (rules.minLength && value.length < rules.minLength) {
              errors.push(`${field} 至少${rules.minLength}个字符`);
            }
            if (rules.maxLength && value.length > rules.maxLength) {
              errors.push(`${field} 最多${rules.maxLength}个字符`);
            }
          }
        }

        if (value && rules.type === 'number' && typeof value !== 'number') {
          errors.push(`${field} 必须是数字`);
        }

        if (value && rules.pattern && !rules.pattern.test(value)) {
          errors.push(`${field} 格式不正确`);
        }
      }
    }

    if (schema.params) {
      for (const [field, rules] of Object.entries(schema.params)) {
        const value = req.params[field];
        if (rules.required && !value) {
          errors.push(`参数 ${field} 是必填项`);
        }
      }
    }

    if (schema.query) {
      for (const [field, rules] of Object.entries(schema.query)) {
        const value = req.query[field];
        if (rules.required && !value) {
          errors.push(`查询参数 ${field} 是必填项`);
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json(
        new ErrorResponse('验证失败', 'VALIDATION_ERROR', errors)
      );
    }

    next();
  };
};

// 格式化 Zod 错误
function formatZodErrors(error, source) {
  return error.errors.map((e) => {
    const field = e.path.join('.');
    return `[${source}] ${field}: ${e.message}`;
  });
}

module.exports = {
  validate,
  validateRequest,
};
