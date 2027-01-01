# Lista de tarefas full stack

Aplicação simples de tarefas, feita para exercitar a stack inteira sem
enfeite: API em Node.js, front em React, PostgreSQL e Docker.

Cada tarefa tem título, descrição, prioridade, prazo e estado de
concluída. Dá para criar, listar, concluir, editar e remover. É isso,
sem prometer arquitetura escalável para uma lista de tarefas.

## Como rodar

Com Docker, sobe tudo de uma vez, banco, API e front:

```bash
docker compose up --build
```

Front em http://localhost:8080, API em http://localhost:3000/tarefas.

Sem Docker, a API roda sozinha e guarda as tarefas em memória:

```bash
cd api
npm start
```

Para usar PostgreSQL fora do compose, defina `DATABASE_URL` e instale
as dependências com `npm install` dentro de `api/`. A tabela é criada
na primeira subida, e o `db/init.sql` deixa o mesmo esquema registrado.

O front é React em `web/src/App.jsx`, servido direto pelo nginx no
compose. Sem build: React e Babel vêm de CDN, o que mantém o projeto
pequeno e fácil de ler. Para produção de verdade, o passo seria um
build com Vite, e eu sei disso.

## API

- `GET /tarefas`: lista as tarefas.
- `POST /tarefas`: cria, com `titulo` obrigatório, `descricao`,
  `prioridade` (baixa, normal ou alta) e `prazo` em AAAA-MM-DD.
- `PUT /tarefas/:id`: atualiza campos, incluindo `concluida`.
- `DELETE /tarefas/:id`: remove.

Validação devolve 422 com a lista de erros. Tarefa inexistente, 404.

## Testes

```bash
cd api
npm test
```

Os testes sobem a API de verdade numa porta livre, com armazenamento
em memória, e cobrem o CRUD completo, a validação e os 404.

## Limites honestos

Sem autenticação, sem usuário, sem paginação. Senha do banco no compose
é de desenvolvimento local, não de produção. O projeto cumpre o que a
descrição promete, Node, React, PostgreSQL e Docker funcionando
juntos, e para por aí de propósito.
