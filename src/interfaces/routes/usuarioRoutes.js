const { Router } = require('express');
const validate = require('../middlewares/validate');
const asyncHandler = require('../middlewares/asyncHandler');
const s = require('../validators/schemas');

module.exports = (c) => {
  const r = Router();
  r.get(
    '/',
    validate({ query: s.usuarioQuery }),
    asyncHandler(c.listar),
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Lista usuários'
       #swagger.description = 'Retorna todos os usuários. Filtro opcional por tipo.'
       #swagger.parameters['tipo'] = { in: 'query', description: 'Tipo de usuário', schema: { type: 'string', enum: ['aluno', 'professor'] }, example: 'aluno' }
       #swagger.responses[200] = { $ref: '#/components/responses/ListaUsuarios' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.post(
    '/',
    validate({ body: s.usuarioBody }),
    asyncHandler(c.criar),
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Cadastra usuário'
       #swagger.description = 'Cria um aluno ou professor. Matrícula e e-mail são únicos.'
       #swagger.requestBody = { $ref: '#/components/requestBodies/UsuarioInput' }
       #swagger.responses[201] = { $ref: '#/components/responses/UsuarioCriado' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[409] = { $ref: '#/components/responses/UsuarioDuplicado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.get(
    '/:id',
    validate({ params: s.idParams }),
    asyncHandler(c.buscarPorId),
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Busca usuário por id'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.responses[200] = { $ref: '#/components/responses/Usuario' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/UsuarioNaoEncontrado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.put(
    '/:id',
    validate({ params: s.idParams, body: s.usuarioBody }),
    asyncHandler(c.atualizar),
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Atualiza usuário'
       #swagger.description = 'Substitui todos os dados do usuário.'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.requestBody = { $ref: '#/components/requestBodies/UsuarioInput' }
       #swagger.responses[200] = { $ref: '#/components/responses/Usuario' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/UsuarioNaoEncontrado' }
       #swagger.responses[409] = { $ref: '#/components/responses/UsuarioDuplicado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.delete(
    '/:id',
    validate({ params: s.idParams }),
    asyncHandler(c.remover),
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Remove usuário'
       #swagger.description = 'Remove o usuário. Usuários com empréstimos registrados não podem ser removidos (409).'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.responses[204] = { $ref: '#/components/responses/SemConteudo' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/UsuarioNaoEncontrado' }
       #swagger.responses[409] = { $ref: '#/components/responses/PossuiVinculos' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  return r;
};
