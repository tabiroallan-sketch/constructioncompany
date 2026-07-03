export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function badRequest(message = 'Bad request', code = 'BAD_REQUEST') {
  return new AppError(400, message, code);
}

export function notFound(message = 'Not found', code = 'NOT_FOUND') {
  return new AppError(404, message, code);
}

export function rateLimited(message = 'Too many requests') {
  return new AppError(429, message, 'RATE_LIMITED');
}

export function internalError(message = 'Internal server error') {
  return new AppError(500, message, 'INTERNAL_ERROR');
}
