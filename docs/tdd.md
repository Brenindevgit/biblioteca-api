# Evidência de TDD

## Funcionalidade desenvolvida com TDD: filtro de empréstimos atrasados

**Problema encontrado:** o status `atrasado` depende da data atual, mas o filtro `GET /emprestimos?status=atrasado`
era aplicado no banco **antes** de o sistema atualizar os empréstimos vencidos. Um empréstimo vencido que ainda
estava gravado como `ativo` não aparecia em `?status=atrasado` e aparecia em `?status=ativo`.

O ciclo abaixo foi executado em 09/12/2026 e as saídas são as reais do Jest.

### 1. Vermelho: testes escritos antes da correção

Arquivos alterados apenas com testes:

- `tests/application/EmprestimoService.test.js`: bloco _"filtro por status (regressão do filtro de atrasados)"_, com 3
  casos. O repositório é um mock (`jest.fn`) que filtra por status, como o banco faz.
- `tests/interfaces/api.test.js`: caso _"GET /emprestimos?status=atrasado encontra vencidos sem consulta prévia
  (regressão)"_, que usa Supertest e repositórios em memória.

Resultado de `npm test` sem a correção:

```
● EmprestimoService.listar › filtro por status (regressão do filtro de atrasados) › status=atrasado inclui vencidos ainda gravados como "ativo"
    - Array [
    -   1,
    - ]
    + Array []
● EmprestimoService.listar › filtro por status (regressão do filtro de atrasados) › status=ativo não retorna empréstimos vencidos
      Array [
    +   1,
        2,
      ]
● API (rotas + validação + middleware de erros) › GET /emprestimos?status=atrasado encontra vencidos sem consulta prévia (regressão)
    Expected length: 1
    Received length: 0

Tests:       3 failed, 39 passed, 42 total
```

O terceiro caso do service (`status=devolvido continua filtrando normalmente`) já passava. Ele foi mantido para
garantir que a correção não mudasse o filtro de devolvidos.

### 2. Verde: correção mínima

Em `src/application/services/EmprestimoService.js`, o método `listar` passou a buscar sem o filtro de status quando ele
é `ativo` ou `atrasado`, sincronizar os atrasos e só então filtrar. `devolvido` é definitivo e continua filtrado no
repositório.

```
Tests:       42 passed, 42 total
```

### 3. Refatoração

A regra ficou isolada em `listar`, com nomes explícitos (`statusDependeDaData`, `consulta`) e um comentário
explicando o motivo. Não houve mudança estrutural. Depois disso, o projeto foi formatado com Prettier e os testes
continuaram verdes.

## Verificação da regra "usuário com atraso não pode pegar novo livro"

O teste _"bloqueia usuário com devolução atrasada (e marca como atrasado)"_ já existia junto com a implementação.
Para confirmar que ele realmente protege a regra, a verificação de atraso foi removida temporariamente de
`EmprestimoService.realizarEmprestimo` e o teste foi executado:

```
● EmprestimoService.realizarEmprestimo › bloqueia usuário com devolução atrasada (e marca como atrasado)
    Received promise resolved instead of rejected
Tests:       1 failed, 13 skipped, 14 total
```

Com a regra restaurada, o mesmo teste voltou a passar (`1 passed`).

## Como reproduzir no histórico do Git

Os testes e a correção foram enviados em commits separados, nesta ordem:

1. `test: testes unitários, de rotas e de regressão do filtro de atrasados (TDD - red)`
2. `fix: aplica o filtro de status depois de sincronizar os atrasos (TDD - green)`

No commit _red_, `npm test` mostra `3 failed, 57 passed, 60 total`: são os mesmos 3 testes de regressão. O total é
maior que o do ciclo acima porque ali já existem os testes do Swagger. No commit _green_, `60 passed`.

```powershell
git log --oneline                  # localize o hash do commit "TDD - red"
git checkout <hash-do-commit-red>  # estado vermelho
npm test
git checkout main                  # estado verde
npm test
```
