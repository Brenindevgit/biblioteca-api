const { Router } = require('express');
const validate = require('../middlewares/validate');
const asyncHandler = require('../middlewares/asyncHandler');
const s = require('../validators/schemas');

module.exports = (c) => {
  const r = Router();
  r.get(
    '/',
    validate({ query: s.livroQuery }),
    asyncHandler(c.listar),
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Lista livros'
       #swagger.description = 'Retorna todos os livros. Filtros opcionais por categoria (exata) e título (contém).'
       #swagger.parameters['categoria'] = { in: 'query', description: 'Categoria exata', schema: { type: 'string' }, example: 'Romance' }
       #swagger.parameters['titulo'] = { in: 'query', description: 'Trecho do título', schema: { type: 'string' }, example: 'Dom' }
       #swagger.responses[200] = { $ref: '#/components/responses/ListaLivros' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.post(
    '/',
    validate({ body: s.livroBody }),
    asyncHandler(c.criar),
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Cadastra livro'
       #swagger.description = 'Cria um livro. O ISBN é único (10 ou 13 dígitos).'
       #swagger.requestBody = { $ref: '#/components/requestBodies/LivroInput' }
       #swagger.responses[201] = { $ref: '#/components/responses/LivroCriado' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[409] = { $ref: '#/components/responses/IsbnDuplicado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.get(
    '/:id',
    validate({ params: s.idParams }),
    asyncHandler(c.buscarPorId),
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Busca livro por id'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.responses[200] = { $ref: '#/components/responses/Livro' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/LivroNaoEncontrado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.put(
    '/:id',
    validate({ params: s.idParams, body: s.livroBody }),
    asyncHandler(c.atualizar),
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Atualiza livro'
       #swagger.description = 'Substitui todos os dados do livro.'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.requestBody = { $ref: '#/components/requestBodies/LivroInput' }
       #swagger.responses[200] = { $ref: '#/components/responses/Livro' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/LivroNaoEncontrado' }
       #swagger.responses[409] = { $ref: '#/components/responses/IsbnDuplicado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  r.delete(
    '/:id',
    validate({ params: s.idParams }),
    asyncHandler(c.remover),
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Remove livro'
       #swagger.description = 'Remove o livro. Livros com empréstimos registrados não podem ser removidos (409).'
       #swagger.parameters['id'] = { $ref: '#/components/parameters/Id' }
       #swagger.responses[204] = { $ref: '#/components/responses/SemConteudo' }
       #swagger.responses[400] = { $ref: '#/components/responses/Invalido' }
       #swagger.responses[404] = { $ref: '#/components/responses/LivroNaoEncontrado' }
       #swagger.responses[409] = { $ref: '#/components/responses/PossuiVinculos' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
  );
  return r;
};
