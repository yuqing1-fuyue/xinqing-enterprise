// ============================================
// 心晴 - 统一响应格式
// ============================================

class ApiResponse {
  constructor(success, data = null, message = null) {
    this.success = success;
    if (data !== null) this.data = data;
    if (message !== null) this.message = message;
  }

  toJSON() {
    return this;
  }
}

class ErrorResponse extends ApiResponse {
  constructor(message, code = 'ERROR', details = null) {
    super(false, null, message);
    this.error = {
      code,
      message,
    };
    if (details) {
      this.error.details = details;
    }
  }

  toJSON() {
    return {
      success: false,
      error: this.error,
    };
  }
}

class PaginatedResponse extends ApiResponse {
  constructor(data, pagination) {
    super(true, data);
    this.pagination = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: pagination.total,
      totalPages: Math.ceil(pagination.total / pagination.pageSize),
      hasMore: pagination.page * pagination.pageSize < pagination.total,
    };
  }

  toJSON() {
    return {
      success: true,
      data: this.data,
      pagination: this.pagination,
    };
  }
}

// 成功响应
const success = (res, data = null, message = '操作成功') => {
  return res.json(new ApiResponse(true, data, message));
};

// 错误响应
const error = (res, message, code = 'ERROR', statusCode = 400, details = null) => {
  return res.status(statusCode).json(new ErrorResponse(message, code, details));
};

// 分页响应
const paginated = (res, data, pagination) => {
  return res.json(new PaginatedResponse(data, pagination));
};

// HTTP状态码
const StatusCode = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

// 错误码
const ErrorCode = {
  // 通用
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  
  // 认证
  UNAUTHORIZED: 'UNAUTHORIZED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  ACCOUNT_BANNED: 'ACCOUNT_BANNED',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  
  // 权限
  FORBIDDEN: 'FORBIDDEN',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  
  // 业务
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  OPERATION_FAILED: 'OPERATION_FAILED',
  
  // 限流
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  AUTH_RATE_LIMIT_EXCEEDED: 'AUTH_RATE_LIMIT_EXCEEDED',
  
  // 内容
  SENSITIVE_CONTENT: 'SENSITIVE_CONTENT',
  INVALID_CONTENT: 'INVALID_CONTENT',
};

module.exports = {
  ApiResponse,
  ErrorResponse,
  PaginatedResponse,
  success,
  error,
  paginated,
  StatusCode,
  ErrorCode,
};
