/** Erros de aplicação com status HTTP associado (tratados pelo errorHandler). */
class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
  }
}
class ValidationError extends AppError {
  constructor(message, details) {
    super(message, 400, details);
  }
}
class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404);
  }
}
class ConflictError extends AppError {
  constructor(message) {
    super(message, 409);
  }
}
/** Violação de regra de negócio (ex.: limite de empréstimos, usuário com atraso). */
class BusinessRuleError extends AppError {
  constructor(message) {
    super(message, 422);
  }
}
module.exports = { AppError, ValidationError, NotFoundError, ConflictError, BusinessRuleError };
