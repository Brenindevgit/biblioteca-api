const request = require('supertest');
const createApp = require('../../src/app');
const { montarContainer } = require('../../src/container');
const {
  InMemoryLivroRepository,
  InMemoryUsuarioRepository,
  InMemoryEmprestimoRepository,
} = require('../helpers/inMemoryRepositories');

const livro = {
  titulo: 'Dom Casmurro',
  autor: 'Machado',
  isbn: '9788535911664',
  categoria: 'Romance',
  quantidadeDisponivel: 1,
};
const usuario = { nome: 'Maria', matricula: '1', email: 'm@e.com', tipo: 'aluno' };

function novoApp(clock) {
  return createApp(
    montarContainer({
      livroRepository: new InMemoryLivroRepository(),
      usuarioRepository: new InMemoryUsuarioRepository(),
      emprestimoRepository: new InMemoryEmprestimoRepository(),
      clock,
    }),
  );
}

describe('API (rotas + validação + middleware de erros)', () => {
  it('CRUD completo de livros', async () => {
    const app = novoApp();
    const criado = await request(app).post('/livros').send(livro);
    expect(criado.status).toBe(201);
    const id = criado.body.id;
    expect((await request(app).get('/livros')).body).toHaveLength(1);
    expect((await request(app).get(`/livros/${id}`)).status).toBe(200);
    const put = await request(app)
      .put(`/livros/${id}`)
      .send({ ...livro, titulo: 'Novo' });
    expect(put.body.titulo).toBe('Novo');
    expect((await request(app).delete(`/livros/${id}`)).status).toBe(204);
    expect((await request(app).get(`/livros/${id}`)).status).toBe(404);
  });

  it('retorna 400 para payload inválido e 409 para ISBN duplicado', async () => {
    const app = novoApp();
    expect((await request(app).post('/livros').send({ titulo: '' })).status).toBe(400);
    await request(app).post('/livros').send(livro);
    expect((await request(app).post('/livros').send(livro)).status).toBe(409);
  });

  it('retorna 404 para rota inexistente e 400 para id inválido', async () => {
    const app = novoApp();
    expect((await request(app).get('/nada')).status).toBe(404);
    expect((await request(app).get('/livros/abc')).status).toBe(400);
  });

  it('fluxo de empréstimo e devolução + regra de bloqueio por atraso', async () => {
    let agora = new Date('2026-03-01T12:00:00Z');
    const app = novoApp(() => agora);
    const l = (await request(app).post('/livros').send(livro)).body;
    const l2 = (
      await request(app)
        .post('/livros')
        .send({ ...livro, isbn: '9780132350884' })
    ).body;
    const u = (await request(app).post('/usuarios').send(usuario)).body;

    const emp = await request(app).post('/emprestimos').send({ livroId: l.id, usuarioId: u.id });
    expect(emp.status).toBe(201);
    expect((await request(app).get(`/livros/${l.id}`)).body.quantidadeDisponivel).toBe(0);

    agora = new Date('2026-03-20T12:00:00Z'); // passou do prazo de 7 dias
    const bloqueado = await request(app)
      .post('/emprestimos')
      .send({ livroId: l2.id, usuarioId: u.id });
    expect(bloqueado.status).toBe(422);
    expect((await request(app).get('/emprestimos?status=atrasado')).body).toHaveLength(1);

    const dev = await request(app).patch(`/emprestimos/${emp.body.id}/devolucao`);
    expect(dev.status).toBe(200);
    expect(dev.body.status).toBe('devolvido');
    expect((await request(app).get(`/livros/${l.id}`)).body.quantidadeDisponivel).toBe(1);
    expect((await request(app).patch(`/emprestimos/${emp.body.id}/devolucao`)).status).toBe(422);
  });

  it('GET /emprestimos?status=atrasado encontra vencidos sem consulta prévia (regressão)', async () => {
    let agora = new Date('2026-03-01T12:00:00Z');
    const app = novoApp(() => agora);
    const l = (await request(app).post('/livros').send(livro)).body;
    const u = (await request(app).post('/usuarios').send(usuario)).body;
    await request(app).post('/emprestimos').send({ livroId: l.id, usuarioId: u.id });

    agora = new Date('2026-03-20T12:00:00Z'); // vencido, mas ainda gravado como "ativo"
    const atrasados = await request(app).get('/emprestimos?status=atrasado');
    expect(atrasados.status).toBe(200);
    expect(atrasados.body).toHaveLength(1);
    expect(atrasados.body[0].status).toBe('atrasado');
    expect((await request(app).get('/emprestimos?status=ativo')).body).toHaveLength(0);
  });

  it('serve o Swagger em /api-docs', async () => {
    const res = await request(novoApp()).get('/api-docs/');
    expect(res.status).toBe(200);
  });
});
