const request = require('supertest');
const createApp = require('../../src/app');
const { montarContainer } = require('../../src/container');
const {
  InMemoryLivroRepository,
  InMemoryUsuarioRepository,
  InMemoryEmprestimoRepository,
} = require('../helpers/inMemoryRepositories');

describe('API de usuários', () => {
  it('CRUD de usuários com validação', async () => {
    const app = createApp(
      montarContainer({
        livroRepository: new InMemoryLivroRepository(),
        usuarioRepository: new InMemoryUsuarioRepository(),
        emprestimoRepository: new InMemoryEmprestimoRepository(),
      }),
    );
    const dados = { nome: 'João', matricula: 'P1', email: 'j@e.com', tipo: 'professor' };
    const c = await request(app).post('/usuarios').send(dados);
    expect(c.status).toBe(201);
    expect(
      (
        await request(app)
          .post('/usuarios')
          .send({ ...dados, email: 'x' })
      ).status,
    ).toBe(400);
    expect((await request(app).get('/usuarios?tipo=professor')).body).toHaveLength(1);
    expect(
      (
        await request(app)
          .put(`/usuarios/${c.body.id}`)
          .send({ ...dados, nome: 'Novo' })
      ).body.nome,
    ).toBe('Novo');
    expect((await request(app).delete(`/usuarios/${c.body.id}`)).status).toBe(204);
    expect((await request(app).get(`/usuarios/${c.body.id}`)).status).toBe(404);
  });
});
