const { Router } = require('express');
const validate = require('../middlewares/validate');
const asyncHandler = require('../middlewares/asyncHandler');
const s = require('../validators/schemas');

module.exports = (c) => {
  const r = Router();
  r.get('/', validate({ query: s.usuarioQuery }), asyncHandler(c.listar));
  r.post('/', validate({ body: s.usuarioBody }), asyncHandler(c.criar));
  r.get('/:id', validate({ params: s.idParams }), asyncHandler(c.buscarPorId));
  r.put('/:id', validate({ params: s.idParams, body: s.usuarioBody }), asyncHandler(c.atualizar));
  r.delete('/:id', validate({ params: s.idParams }), asyncHandler(c.remover));
  return r;
};
