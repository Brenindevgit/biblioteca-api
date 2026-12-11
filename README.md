# API da Biblioteca Escolar

API RESTful para gerenciar livros, usuários e empréstimos de uma biblioteca escolar. Trabalho final da disciplina,
desenvolvido em Node.js com Express, Prisma (SQLite), Zod, Jest/Supertest e Swagger (swagger-autogen), aplicando
Clean Architecture, DDD, SOLID, padrões GoF/GRASP e TDD.

## Integrantes

- Breno Kauê Honorio da Silva
- Esteiner Fernandes de Freitas

## Tema e regras de negócio

Tema: **Sistema de Gerenciamento de Biblioteca** (sugestão de referência do enunciado).

| Entidade       | Atributos                                                                                 |
| -------------- | ----------------------------------------------------------------------------------------- |
| **Livro**      | título, autor, ISBN (único), categoria, quantidade de exemplares disponíveis              |
| **Usuário**    | nome, matrícula (única), e-mail (único), tipo (`aluno` ou `professor`)                    |
| **Empréstimo** | livro, usuário, data do empréstimo, data prevista de devolução, data de devolução, status |

Relacionamentos: um usuário realiza vários empréstimos e um livro aparece em vários empréstimos.

Regras de negócio (em `src/application/services/EmprestimoService.js` e nas entidades de `src/domain`):

1. Um usuário pode ter no máximo **3 empréstimos simultâneos** (ativos ou atrasados).
2. **Professores têm 14 dias** de prazo e **alunos têm 7 dias** (Factory Method + Strategy).
3. Usuário com **devolução atrasada fica bloqueado** para novos empréstimos.
4. Ao emprestar, a quantidade disponível do livro é **decrementada**; sem exemplares, o empréstimo é recusado. Ao
   **devolver**, ela é **incrementada**.
5. Status do empréstimo: `ativo` → `atrasado` (quando o prazo vence) → `devolvido`. Os vencidos passam a `atrasado`
   ao serem consultados (inclusive no filtro `?status=atrasado`) e ao tentar um novo empréstimo.
6. Um empréstimo não pode ser devolvido duas vezes. Livros e usuários com empréstimos não podem ser removidos.

## Endpoints

| Método | Rota                          | Descrição                                                    | Sucesso |
| ------ | ----------------------------- | ------------------------------------------------------------ | ------- |
| GET    | `/livros`                     | Lista livros (filtros `categoria`, `titulo`)                 | 200     |
| POST   | `/livros`                     | Cadastra livro                                               | 201     |
| GET    | `/livros/{id}`                | Busca livro                                                  | 200     |
| PUT    | `/livros/{id}`                | Atualiza livro                                               | 200     |
| DELETE | `/livros/{id}`                | Remove livro                                                 | 204     |
| GET    | `/usuarios`                   | Lista usuários (filtro `tipo`)                               | 200     |
| POST   | `/usuarios`                   | Cadastra usuário                                             | 201     |
| GET    | `/usuarios/{id}`              | Busca usuário                                                | 200     |
| PUT    | `/usuarios/{id}`              | Atualiza usuário                                             | 200     |
| DELETE | `/usuarios/{id}`              | Remove usuário                                               | 204     |
| GET    | `/emprestimos`                | Lista empréstimos (filtros `status`, `usuarioId`, `livroId`) | 200     |
| POST   | `/emprestimos`                | Realiza empréstimo (aplica as regras de negócio)             | 201     |
| GET    | `/emprestimos/{id}`           | Busca empréstimo                                             | 200     |
| PATCH  | `/emprestimos/{id}/devolucao` | Registra devolução                                           | 200     |

Códigos de erro: **400** (validação Zod ou JSON inválido), **404** (registro ou rota inexistente), **409** (ISBN,
matrícula ou e-mail duplicado; remoção com vínculos), **422** (regra de negócio violada), **500** (erro interno).
Todos os erros passam pelo middleware `src/interfaces/middlewares/errorHandler.js` e têm o formato
`{ "erro": "mensagem", "detalhes": [...] }`.

## Padrões de projeto aplicados

| Padrão                              | Tipo        | Onde                                                                                          | Por que                                                                                                                                                                                                                   |
| ----------------------------------- | ----------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Strategy**                        | GoF         | `src/domain/strategies/`                                                                      | O prazo de devolução varia com o tipo de usuário. Cada cálculo (7 ou 14 dias) é uma classe com o mesmo contrato `calcularDataDevolucao`, em vez de `if/else` no service. Um novo tipo vira uma nova classe.               |
| **Factory Method**                  | GoF         | `src/domain/factories/`                                                                       | `EmprestimoFactory.criar()` monta o empréstimo e delega às subclasses (`EmprestimoAlunoFactory`, `EmprestimoProfessorFactory`) a escolha da Strategy de prazo. O `EmprestimoFactoryRegistry` escolhe a fábrica pelo tipo. |
| **Singleton**                       | GoF         | `src/infrastructure/database/prismaClient.js`                                                 | Garante uma única instância do `PrismaClient` (e do pool de conexões) em toda a aplicação.                                                                                                                                |
| **Repository**                      | GRASP / DDD | contratos em `src/domain/repositories/`, implementações em `src/infrastructure/repositories/` | Os services dependem de contratos, não do Prisma. Trocar o banco só muda a infraestrutura, e nos testes os repositórios viram mocks.                                                                                      |
| **Information Expert**              | GRASP       | `Livro.emprestarExemplar()`, `Emprestimo.estaAtrasado()`                                      | Quem tem a informação executa a regra: o livro controla o próprio estoque e o empréstimo sabe se está atrasado.                                                                                                           |
| **Controller**                      | GRASP       | `src/interfaces/controllers/`                                                                 | Recebe a requisição HTTP e delega ao service, sem regra de negócio.                                                                                                                                                       |
| **Pure Fabrication / Low Coupling** | GRASP       | `src/container.js` (Composition Root)                                                         | Único ponto que instancia e conecta as dependências.                                                                                                                                                                      |

Os padrões estão identificados por comentários no código (`PADRÃO GoF: ...`). Justificativa completa e evidências de
SOLID: [docs/padroes-de-projeto.md](docs/padroes-de-projeto.md).

### SOLID em resumo

- **S**: controllers só tratam HTTP, services só têm regra de negócio, repositories só acessam dados.
- **O**: novo tipo de usuário = nova Strategy + nova Factory registrada, sem alterar o `EmprestimoService`.
- **L**: repositórios em memória e mocks substituem os do Prisma nos testes sem quebrar os services.
- **I**: um contrato de repositório por entidade.
- **D**: services recebem repositórios (e até o relógio `clock`) pelo construtor; só o `container.js` usa `new`.

## Como rodar

Requisitos: **Node.js 18 ou superior** e npm.

```powershell
git clone <url-do-repositorio>
cd biblioteca-api
npm install                     # instala as dependências e gera o Prisma Client
Copy-Item .env.example .env     # Linux/macOS: cp .env.example .env
npm run db:push                 # cria o banco SQLite (prisma/dev.db)
npm run db:seed                 # opcional: livros e usuários de exemplo
npm start                       # http://localhost:3000
```

O `npm start` também cria o `.env` (se faltar) e sincroniza o banco antes de subir (script `prestart`), então
`npm install` seguido de `npm start` já funciona num clone novo. Para desenvolvimento com recarga automática:
`npm run start:dev` (ou `npm run dev`).

Variáveis de ambiente (`.env.example`):

| Variável       | Padrão          | Uso                            |
| -------------- | --------------- | ------------------------------ |
| `PORT`         | `3000`          | Porta HTTP                     |
| `DATABASE_URL` | `file:./dev.db` | Banco SQLite usado pelo Prisma |

## Como rodar os testes

```powershell
npm test                 # testes unitários e de rotas
npm run test:coverage    # cobertura (mínimo de 40% configurado no jest.config.js)
npm run lint             # ESLint
npm run format:check     # Prettier (npm run format corrige)
```

- **Services e entidades** são testados com **mocks** (`jest.fn`) dos repositórios: os testes não acessam o banco.
- **Rotas** são testadas com **Supertest** e repositórios em memória (`tests/helpers`).
- **Swagger**: `tests/interfaces/swagger.test.js` confere as 14 operações, os códigos 400/404/500, os exemplos de
  payload e se todos os `$ref` existem.
- **TDD**: o filtro de empréstimos atrasados foi desenvolvido com o ciclo vermelho-verde-refatoração. Passos e saídas
  reais em [docs/tdd.md](docs/tdd.md).

## Documentação Swagger

Com a API rodando: **http://localhost:3000/api-docs**

O `swagger.json` da raiz é gerado pelo **swagger-autogen** com `npm run swagger`. O script
`scripts/gerar-swagger.js` lê o `src/app.js`, segue as rotas e usa os comentários `#swagger.*` de cada endpoint em
`src/interfaces/routes/`. Schemas, respostas e exemplos reutilizáveis ficam em `src/docs/swaggerDefinicoes.js`.
Sempre que mudar uma rota, rode `npm run swagger` e faça commit do `swagger.json`.

## Diagramas

- Diagrama de classes (UML): [docs/diagrama-classes.png](docs/diagrama-classes.png)
- Diagrama de arquitetura (camadas/pacotes): [docs/diagrama-arquitetura.png](docs/diagrama-arquitetura.png)
- Fontes Mermaid editáveis: [docs/diagramas/](docs/diagramas/)

![Diagrama de arquitetura](docs/diagrama-arquitetura.png)

## Estrutura de pastas

```
biblioteca-api/
├── prisma/
│   ├── schema.prisma            # modelos Livro, Usuario e Emprestimo (SQLite)
│   └── seed.js                  # dados de exemplo (npm run db:seed)
├── scripts/
│   ├── gerar-swagger.js         # gera o swagger.json com o swagger-autogen
│   └── preparar-banco.js        # prestart: cria o .env e roda o prisma db push
├── src/
│   ├── domain/                  # núcleo (DDD), sem Express nem Prisma
│   │   ├── entities/            # Livro, Usuario, Emprestimo (validações e regras próprias)
│   │   ├── strategies/          # Strategy: prazo de devolução por tipo de usuário
│   │   ├── factories/           # Factory Method: criação do empréstimo por tipo de usuário
│   │   ├── repositories/        # contratos (interfaces) dos repositórios
│   │   ├── errors/              # erros de domínio com status HTTP
│   │   └── constants.js         # tipos, status, limite e prazos
│   ├── application/
│   │   └── services/            # casos de uso e regras de negócio
│   ├── infrastructure/
│   │   ├── database/            # PrismaSingleton (Singleton)
│   │   └── repositories/        # repositórios concretos com Prisma
│   ├── interfaces/
│   │   ├── controllers/         # HTTP -> service -> HTTP, sem regra de negócio
│   │   ├── routes/              # rotas Express + anotações #swagger
│   │   ├── middlewares/         # validação (Zod), asyncHandler, tratamento de erros
│   │   └── validators/          # schemas Zod de body, params e query
│   ├── docs/
│   │   └── swaggerDefinicoes.js # schemas, respostas e exemplos do Swagger
│   ├── container.js             # Composition Root: injeção de dependências
│   ├── app.js                   # configuração do Express e do /api-docs
│   └── server.js                # inicialização (Prisma + porta)
├── tests/
│   ├── domain/                  # entidades, Strategy e Factory Method
│   ├── application/             # services com mocks (regras de negócio e TDD)
│   ├── interfaces/              # rotas com Supertest e validação do swagger.json
│   └── helpers/                 # repositórios em memória
├── docs/                        # diagramas (PNG + Mermaid), padrões e TDD
├── swagger.json                 # OpenAPI 3 gerado pelo swagger-autogen
├── jest.config.js · .eslintrc.json · .prettierrc · .prettierignore
├── .env.example · .gitignore
└── package.json · package-lock.json
```

## Organização da dupla

Repositório único no GitHub, com branches por funcionalidade e integração na `main` por Pull Request.

- **Breno Kauê Honorio da Silva**: configuração, domínio, banco (Prisma), repositórios, services, controllers, rotas e
  regras de negócio.
- **Esteiner Fernandes de Freitas**: testes (Jest/Supertest), Swagger, README, diagramas, documentação de padrões e
  TDD, e a correção do filtro de empréstimos atrasados.
