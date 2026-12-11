# Justificativa dos Padrões de Projeto

| Padrão                       | Tipo                         | Onde está                                                                                             | Problema que resolve                                                                                                                                                                                             |
| ---------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Singleton                    | GoF (criação)                | `src/infrastructure/database/prismaClient.js`                                                         | Evita várias instâncias/conexões do `PrismaClient`, que esgotariam o pool e desperdiçariam recursos.                                                                                                             |
| Factory Method               | GoF (criação)                | `src/domain/factories/EmprestimoFactory.js` + `EmprestimoAlunoFactory` / `EmprestimoProfessorFactory` | O `EmprestimoService` não pode ter `if (tipo === 'aluno')` espalhado. Cada fábrica concreta decide como o empréstimo é criado para seu tipo de usuário.                                                          |
| Strategy                     | GoF (comportamento)          | `src/domain/strategies/*`                                                                             | O cálculo de prazo (7 dias aluno / 14 professor) varia por tipo. Cada algoritmo fica encapsulado e intercambiável; um novo tipo (ex.: "visitante") vira uma nova classe, sem editar as existentes (Open/Closed). |
| Repository                   | GRASP/DDD (Pure Fabrication) | contratos em `src/domain/repositories`, implementações em `src/infrastructure/repositories`           | Isola a lógica de negócio do acesso a dados: trocar Prisma/SQLite por outro banco não afeta Services; nos testes, o repository é substituído por mock.                                                           |
| Information Expert           | GRASP                        | `Livro.emprestarExemplar()`, `Emprestimo.estaAtrasado()`                                              | Quem tem a informação executa a regra: o livro controla seu estoque; o empréstimo sabe se está atrasado.                                                                                                         |
| Controller                   | GRASP                        | `src/interfaces/controllers/*`                                                                        | Recebe a requisição HTTP e delega ao service, sem regra de negócio.                                                                                                                                              |
| Low Coupling / High Cohesion | GRASP                        | todo o projeto                                                                                        | Camadas separadas e dependências injetadas.                                                                                                                                                                      |

Como Factory Method e Strategy se combinam: `EmprestimoFactoryRegistry.obter(tipo)` escolhe a fábrica; a fábrica concreta cria a Strategy de prazo (`criarPrazoStrategy`) e `criar()` usa essa Strategy para calcular a data de devolução.

## Princípios SOLID — evidências

- **S (Responsabilidade Única):** controllers só traduzem HTTP; services só têm regra de negócio; repositories só acessam dados; cada Strategy calcula um prazo.
- **O (Aberto/Fechado):** novo tipo de usuário = nova Strategy + nova Factory registrada no `EmprestimoFactoryRegistry`; nada existente é alterado.
- **L (Substituição de Liskov):** qualquer `PrazoStrategy` ou `EmprestimoFactory` concreta pode substituir a abstrata; repositórios em memória substituem os do Prisma nos testes.
- **I (Segregação de Interfaces):** um contrato de repositório por entidade, em vez de um repositório genérico gigante.
- **D (Inversão de Dependência):** services dependem de `ILivroRepository` etc., recebidos pelo construtor; `container.js` é o único lugar com `new`.

## Onde os padrões estão identificados no código

- `src/domain/strategies/PrazoStrategy.js`: comentário `PADRÃO GoF: STRATEGY`.
- `src/domain/factories/EmprestimoFactory.js`: comentário `PADRÃO GoF: FACTORY METHOD`.
- `src/infrastructure/database/prismaClient.js`: comentário `PADRÃO GoF: SINGLETON`.
- `src/infrastructure/repositories/PrismaLivroRepository.js`: comentário `PADRÃO GRASP/DDD: Repository`.
- `src/container.js`: Composition Root, onde as dependências são criadas e injetadas.

Os testes de `tests/domain/prazo.test.js` exercitam a Strategy e o Factory Method diretamente, e os testes de
`tests/application/` substituem os repositórios por mocks, o que só é possível por causa do Repository e da
inversão de dependência.
