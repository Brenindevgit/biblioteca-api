const { Router } = require('express');
const validate = require('../middlewares/validate');
const asyncHandler = require('../middlewares/asyncHandler');
const s = require('../validators/schemas');

module.exports = (c) => {
  const r = Router();
  r.get('/', validate({ query: s.emprestimoQuery }), asyncHandler(c.listar));
  r.post('/', validate({ body: s.emprestimoBody }), asyncHandler(c.criar));
  r.get('/:id', validate({ params: s.idParams }), asyncHandler(c.buscarPorId));
  r.patch('/:id/devolucao', validate({ params: s.idParams }), asyncHandler(c.devolver));
  return r;
};
