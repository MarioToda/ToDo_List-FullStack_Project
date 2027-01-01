import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { criarApp } from "../src/app.js";
import { criarStoreMemoria } from "../src/store.js";

let servidor;
let base;

before(async () => {
  servidor = criarApp(criarStoreMemoria());
  await new Promise((resolve) => servidor.listen(0, resolve));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
after(() => servidor.close());

const chamar = (metodo, caminho, corpo) =>
  fetch(base + caminho, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });

test("CRUD completo de tarefa", async () => {
  const criada = await chamar("POST", "/tarefas", {
    titulo: "Estudar FastAPI", descricao: "Semana 2 do plano",
    prioridade: "alta", prazo: "2027-01-10",
  });
  assert.equal(criada.status, 201);
  const tarefa = await criada.json();
  assert.equal(tarefa.titulo, "Estudar FastAPI");
  assert.equal(tarefa.concluida, false);

  const lista = await (await chamar("GET", "/tarefas")).json();
  assert.equal(lista.length, 1);

  const atualizada = await chamar("PUT", `/tarefas/${tarefa.id}`, { concluida: true });
  assert.equal(atualizada.status, 200);
  assert.equal((await atualizada.json()).concluida, true);

  const removida = await chamar("DELETE", `/tarefas/${tarefa.id}`);
  assert.equal(removida.status, 204);
  assert.equal((await (await chamar("GET", "/tarefas")).json()).length, 0);
});

test("validação recusa tarefa sem título e prioridade inválida", async () => {
  assert.equal((await chamar("POST", "/tarefas", {})).status, 422);
  assert.equal(
    (await chamar("POST", "/tarefas", { titulo: "x", prioridade: "urgentíssima" })).status,
    422,
  );
  assert.equal(
    (await chamar("POST", "/tarefas", { titulo: "x", prazo: "10/01/2027" })).status,
    422,
  );
});

test("atualizar ou remover tarefa inexistente devolve 404", async () => {
  assert.equal((await chamar("PUT", "/tarefas/999", { concluida: true })).status, 404);
  assert.equal((await chamar("DELETE", "/tarefas/999")).status, 404);
});
