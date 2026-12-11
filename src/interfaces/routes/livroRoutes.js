const { Router } = require('express');
const validate = require('../middlewares/validate');
const asyncHandler = require('../middlewares/asyncHandler');
const s = require('../validators/schemas');

module.exports = (c) => {
  const r = Router();
  r.get('/', validate({ query: s.livroQuery }), asyncHandler(c.listar));
  r.post('/', validate({ body: s.livroBody }), asyncHandler(c.criar));
  r.get('/:id', validate({ params: s.idParams }), asyncHandler(c.buscarPorId));
  r.put('/:id', validate({ params: s.idParams, body: s.livroBody }), asyncHandler(c.atualizar));
  r.delete('/:id', validate({ params: s.idParams }), asyncHandler(c.remover));
  return r;
};
