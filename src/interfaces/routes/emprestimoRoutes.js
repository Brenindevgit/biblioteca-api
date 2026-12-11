const { Router } = require('express');
const validate = require('../middlewares/validate');
const asyncHandler = require('../middlewares/asyncHandler');
const s = require('../validators/schemas');

module.exports = (c) => {
  const r = Router();
  r.get(
    '/',
    validate({ query: s.emprestimoQuery }),
    asyncHandler(c.listar),
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Lista empréstimos'
       #swagger.description = 'Antes de responder, marca como "atrasado" os empréstimos vencidos. O filtro status=atrasado também encontra vencidos que ainda estavam gravados como "ativo".'
       #swagger.parameters['status'] = { in: 'query', description: 'Status do empréstimo', schema: { type: 'string', enum: ['ativo', 'atrasado', 'devolvido'] }, example: 'atrasado' }
       #swagger.parameters['usuarioId'] = { in: 'query', description: 'Filtra por usuário', schema: { type: 'integer', minimum: 1 }, example: 1 }
       #swagger.parameters['livroId'] = { in: 'query', description: 'Filtra por livro', schema: { type: 'integer', minimum: 1 }, example: 1 }
       #swagger.responses[200] = { $ref: '#/components/responses/ListaEmprestimos' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.post(
    '/',
    validate({ body: s.emprestimoBody }),
    asyncHandler(c.criar),
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Realiza empréstimo'
       #swagger.description = 'Regras: no máximo 3 empréstimos simultâneos; prazo de 7 dias (aluno) ou 14 dias (professor); bloqueado se o usuário tiver devolução atrasada; exige exemplar disponível (o estoque é decrementado).'
       #swagger.requestBody = { $ref: '#/components/requestBodies/EmprestimoInput' }
       #swagger.responses[201] = { $ref: '#/components/responses/EmprestimoCriado' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/LivroOuUsuarioNaoEncontrado' }
       #swagger.responses[422] = { $ref: '#/components/responses/RegraEmprestimo' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.get(
    '/:id',
    validate({ params: s.idParams }),
    asyncHandler(c.buscarPorId),
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Busca empréstimo por id'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.responses[200] = { $ref: '#/components/responses/Emprestimo' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/EmprestimoNaoEncontrado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.patch(
    '/:id/devolucao',
    validate({ params: s.idParams }),
    asyncHandler(c.devolver),
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Registra devolução'
       #swagger.description = 'Marca o empréstimo como devolvido e incrementa a quantidade disponível do livro.'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.responses[200] = { $ref: '#/components/responses/EmprestimoDevolvido' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/EmprestimoNaoEncontrado' }
       #swagger.responses[422] = { $ref: '#/components/responses/JaDevolvido' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  return r;
};
