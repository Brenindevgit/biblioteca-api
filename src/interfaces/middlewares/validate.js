const { ValidationError } = require('../../domain/errors/AppError');

/**
 * Middleware de validação com Zod. Uso: validate({ body: schema, params: schema, query: schema }).
 * Os dados já validados/convertidos ficam em req.validated.{body|params|query}.
 */
module.exports = (schemas) => (req, _res, next) => {
  req.validated = req.validated || {};
  const detalhes = [];
  for (const origem of ['params', 'query', 'body']) {
    if (!schemas[origem]) continue;
    const resultado = schemas[origem].safeParse(req[origem]);
    if (resultado.success) req.validated[origem] = resultado.data;
    else {
      resultado.error.issues.forEach((i) =>
        detalhes.push({ campo: `${origem}.${i.path.join('.')}`, mensagem: i.message }),
      );
    }
  }
  if (detalhes.length) return next(new ValidationError('Dados de entrada inválidos', detalhes));
  return next();
};
