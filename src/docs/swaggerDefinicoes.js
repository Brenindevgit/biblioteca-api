/**
 * Definições base do Swagger/OpenAPI (info, schemas, respostas e exemplos reutilizáveis).
 * As rotas e as anotações de cada endpoint (comentários `#swagger.*`) ficam nos arquivos de
 * `src/interfaces/routes`, de onde o swagger-autogen as lê (`npm run swagger`).
 */
const json = (schema, example) => ({ 'application/json': { schema, example } });
const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });

const livroExemplo = {
  titulo: 'Dom Casmurro',
  autor: 'Machado de Assis',
  isbn: '9788535911664',
  categoria: 'Romance',
  quantidadeDisponivel: 3,
};
const usuarioExemplo = {
  nome: 'Maria Silva',
  matricula: '2024001',
  email: 'maria@escola.com',
  tipo: 'aluno',
};
const emprestimoExemplo = {
  id: 1,
  livroId: 1,
  usuarioId: 1,
  dataEmprestimo: '2026-12-01T12:00:00.000Z',
  dataPrevistaDevolucao: '2026-12-08T12:00:00.000Z',
  dataDevolucao: null,
  status: 'ativo',
};
const erro = (descricao, mensagem, detalhes) => ({
  description: descricao,
  content: json(ref('Erro'), { erro: mensagem, ...(detalhes && { detalhes }) }),
});

module.exports = {
  info: {
    title: 'API da Biblioteca Escolar',
    version: '1.0.0',
    description:
      'Gerenciamento de livros, usuários e empréstimos de uma biblioteca escolar. ' +
      'Regras: máx. 3 empréstimos simultâneos, prazo de 7 dias (aluno) ou 14 dias (professor), ' +
      'bloqueio de usuários com devolução atrasada e controle de estoque.',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Ambiente local' }],
  tags: [
    { name: 'Livros', description: 'CRUD de livros' },
    { name: 'Usuários', description: 'CRUD de usuários (alunos e professores)' },
    { name: 'Empréstimos', description: 'Empréstimo, consulta e devolução' },
  ],
  components: {
    parameters: {
      Id: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Identificador numérico (inteiro positivo)',
        schema: { type: 'integer', minimum: 1 },
        example: 1,
      },
    },
    '@schemas': {
      Erro: {
        type: 'object',
        properties: {
          erro: { type: 'string' },
          detalhes: { type: 'array', items: { type: 'object' } },
        },
      },
      LivroInput: {
        type: 'object',
        required: ['titulo', 'autor', 'isbn', 'categoria', 'quantidadeDisponivel'],
        properties: {
          titulo: { type: 'string', example: livroExemplo.titulo },
          autor: { type: 'string', example: livroExemplo.autor },
          isbn: {
            type: 'string',
            description: 'ISBN-10 ou ISBN-13 (hífens são removidos)',
            example: livroExemplo.isbn,
          },
          categoria: { type: 'string', example: livroExemplo.categoria },
          quantidadeDisponivel: { type: 'integer', minimum: 0, example: 3 },
        },
      },
      Livro: {
        allOf: [
          { type: 'object', properties: { id: { type: 'integer', example: 1 } } },
          ref('LivroInput'),
        ],
      },
      UsuarioInput: {
        type: 'object',
        required: ['nome', 'matricula', 'email', 'tipo'],
        properties: {
          nome: { type: 'string', example: usuarioExemplo.nome },
          matricula: { type: 'string', example: usuarioExemplo.matricula },
          email: { type: 'string', format: 'email', example: usuarioExemplo.email },
          tipo: { type: 'string', enum: ['aluno', 'professor'], example: 'aluno' },
        },
      },
      Usuario: {
        allOf: [
          { type: 'object', properties: { id: { type: 'integer', example: 1 } } },
          ref('UsuarioInput'),
        ],
      },
      EmprestimoInput: {
        type: 'object',
        required: ['livroId', 'usuarioId'],
        properties: {
          livroId: { type: 'integer', minimum: 1, example: 1 },
          usuarioId: { type: 'integer', minimum: 1, example: 1 },
        },
      },
      Emprestimo: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          livroId: { type: 'integer' },
          usuarioId: { type: 'integer' },
          dataEmprestimo: { type: 'string', format: 'date-time' },
          dataPrevistaDevolucao: { type: 'string', format: 'date-time' },
          dataDevolucao: { type: 'string', format: 'date-time', nullable: true },
          status: { type: 'string', enum: ['ativo', 'atrasado', 'devolvido'] },
        },
      },
    },
    requestBodies: {
      LivroInput: { required: true, content: json(ref('LivroInput'), livroExemplo) },
      UsuarioInput: { required: true, content: json(ref('UsuarioInput'), usuarioExemplo) },
      EmprestimoInput: {
        required: true,
        content: json(ref('EmprestimoInput'), { livroId: 1, usuarioId: 1 }),
      },
    },
    responses: {
      Livro: { description: 'Livro', content: json(ref('Livro'), { id: 1, ...livroExemplo }) },
      LivroCriado: {
        description: 'Livro criado',
        content: json(ref('Livro'), { id: 1, ...livroExemplo }),
      },
      ListaLivros: {
        description: 'Lista de livros',
        content: json({ type: 'array', items: ref('Livro') }, [{ id: 1, ...livroExemplo }]),
      },
      Usuario: {
        description: 'Usuário',
        content: json(ref('Usuario'), { id: 1, ...usuarioExemplo }),
      },
      UsuarioCriado: {
        description: 'Usuário criado',
        content: json(ref('Usuario'), { id: 1, ...usuarioExemplo }),
      },
      ListaUsuarios: {
        description: 'Lista de usuários',
        content: json({ type: 'array', items: ref('Usuario') }, [{ id: 1, ...usuarioExemplo }]),
      },
      Emprestimo: {
        description: 'Empréstimo',
        content: json(ref('Emprestimo'), emprestimoExemplo),
      },
      EmprestimoCriado: {
        description: 'Empréstimo realizado (prazo calculado pelo tipo de usuário)',
        content: json(ref('Emprestimo'), emprestimoExemplo),
      },
      EmprestimoDevolvido: {
        description: 'Devolução registrada; estoque do livro incrementado',
        content: json(ref('Emprestimo'), {
          ...emprestimoExemplo,
          status: 'devolvido',
          dataDevolucao: '2026-12-05T12:00:00.000Z',
        }),
      },
      ListaEmprestimos: {
        description: 'Lista de empréstimos (vencidos já aparecem como "atrasado")',
        content: json({ type: 'array', items: ref('Emprestimo') }, [
          { ...emprestimoExemplo, status: 'atrasado' },
        ]),
      },
      SemConteudo: { description: 'Removido com sucesso (sem corpo)' },
      Invalido: erro('Dados de entrada inválidos (validação Zod)', 'Dados de entrada inválidos', [
        { campo: 'body.titulo', mensagem: 'Required' },
      ]),
      LivroNaoEncontrado: erro('Livro não encontrado', 'Livro não encontrado'),
      UsuarioNaoEncontrado: erro('Usuário não encontrado', 'Usuário não encontrado'),
      EmprestimoNaoEncontrado: erro('Empréstimo não encontrado', 'Empréstimo não encontrado'),
      LivroOuUsuarioNaoEncontrado: erro('Livro ou usuário não encontrado', 'Livro não encontrado'),
      IsbnDuplicado: erro('ISBN já cadastrado', 'Já existe um livro com este ISBN'),
      UsuarioDuplicado: erro(
        'Matrícula ou e-mail já cadastrado',
        'Já existe um usuário com esta matrícula',
      ),
      PossuiVinculos: erro(
        'Registro possui empréstimos vinculados',
        'Registro possui vínculos (empréstimos) e não pode ser removido',
      ),
      RegraEmprestimo: erro(
        'Regra de negócio violada (atraso, limite de 3 ou sem exemplares)',
        'Usuário possui devoluções atrasadas e está bloqueado para novos empréstimos',
      ),
      JaDevolvido: erro('Empréstimo já devolvido', 'Este empréstimo já foi devolvido'),
      ErroInterno: erro('Erro interno do servidor', 'Erro interno do servidor'),
    },
  },
};
