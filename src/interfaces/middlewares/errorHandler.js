const { AppError, NotFoundError } = require('../../domain/errors/AppError');

function notFoundHandler(req, _res, next) {
  next(new NotFoundError(`Rota não encontrada: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ erro: err.message, detalhes: err.details });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  // Erros conhecidos do Prisma (unicidade / chave estrangeira)
  if (err.code === 'P2002') return res.status(409).json({ erro: 'Registro duplicado' });
  if (err.code === 'P2003') {
    return res
      .status(409)
      .json({ erro: 'Registro possui vínculos (empréstimos) e não pode ser removido' });
  }
  if (err.code === 'P2025') return res.status(404).json({ erro: 'Registro não encontrado' });
  console.error(err);
  return res.status(500).json({ erro: 'Erro interno do servidor' });
}
module.exports = { notFoundHandler, errorHandler };
