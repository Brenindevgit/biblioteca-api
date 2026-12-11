const swagger = require('../../swagger.json');

const operacoes = Object.entries(swagger.paths).flatMap(([rota, ops]) =>
  Object.entries(ops).map(([metodo, op]) => ({ id: `${metodo.toUpperCase()} ${rota}`, op })),
);

function resolver(ref) {
  return ref
    .replace('#/', '')
    .split('/')
    .reduce((obj, chave) => (obj ? obj[chave] : undefined), swagger);
}

function coletarRefs(valor, refs = []) {
  if (Array.isArray(valor)) valor.forEach((v) => coletarRefs(v, refs));
  else if (valor && typeof valor === 'object') {
    if (valor.$ref) refs.push(valor.$ref);
    Object.values(valor).forEach((v) => coletarRefs(v, refs));
  }
  return refs;
}

describe('swagger.json gerado pelo swagger-autogen', () => {
  it('documenta as 14 operações da API', () => {
    expect(operacoes.map((o) => o.id).sort()).toEqual(
      [
        'GET /livros',
        'POST /livros',
        'GET /livros/{id}',
        'PUT /livros/{id}',
        'DELETE /livros/{id}',
        'GET /usuarios',
        'POST /usuarios',
        'GET /usuarios/{id}',
        'PUT /usuarios/{id}',
        'DELETE /usuarios/{id}',
        'GET /emprestimos',
        'POST /emprestimos',
        'GET /emprestimos/{id}',
        'PATCH /emprestimos/{id}/devolucao',
      ].sort(),
    );
  });

  it.each(operacoes)('$id tem tag, resumo e respostas 400 e 500', ({ op }) => {
    expect(op.tags).toHaveLength(1);
    expect(op.summary).toBeTruthy();
    expect(op.responses).toHaveProperty('400');
    expect(op.responses).toHaveProperty('500');
  });

  it('rotas com {id} documentam o parâmetro de path e a resposta 404', () => {
    operacoes
      .filter((o) => o.id.includes('{id}'))
      .forEach(({ op }) => {
        expect(op.parameters).toContainEqual({ $ref: '#/components/parameters/Id' });
        expect(op.responses).toHaveProperty('404');
      });
  });

  it('POST e PUT têm corpo com exemplo de payload', () => {
    operacoes
      .filter((o) => /^(POST|PUT)/.test(o.id))
      .forEach(({ op }) => {
        const corpo = resolver(op.requestBody.$ref);
        expect(corpo.content['application/json'].example).toBeDefined();
      });
  });

  it('todas as referências ($ref) apontam para componentes existentes', () => {
    const quebradas = coletarRefs(swagger).filter((ref) => resolver(ref) === undefined);
    expect(quebradas).toEqual([]);
  });
});
