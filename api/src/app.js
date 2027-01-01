import { createServer } from "node:http";

const PRIORIDADES = ["baixa", "normal", "alta"];

export function validarTarefa(dados, parcial = false) {
  const erros = [];
  if (!parcial || dados.titulo !== undefined) {
    if (!dados.titulo || !String(dados.titulo).trim()) {
      erros.push("titulo é obrigatório");
    }
  }
  if (dados.prioridade !== undefined && !PRIORIDADES.includes(dados.prioridade)) {
    erros.push("prioridade deve ser baixa, normal ou alta");
  }
  if (dados.prazo != null && !/^\d{4}-\d{2}-\d{2}$/.test(dados.prazo)) {
    erros.push("prazo deve estar no formato AAAA-MM-DD");
  }
  if (dados.concluida !== undefined && typeof dados.concluida !== "boolean") {
    erros.push("concluida deve ser true ou false");
  }
  return erros;
}

function normalizar(dados) {
  const tarefa = {};
  if (dados.titulo !== undefined) tarefa.titulo = String(dados.titulo).trim();
  if (dados.descricao !== undefined) tarefa.descricao = String(dados.descricao);
  if (dados.prioridade !== undefined) tarefa.prioridade = dados.prioridade;
  if (dados.prazo !== undefined) tarefa.prazo = dados.prazo;
  if (dados.concluida !== undefined) tarefa.concluida = dados.concluida;
  return tarefa;
}

export function criarApp(store) {
  return createServer(async (req, res) => {
    const responder = (status, corpo) => {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      });
      res.end(corpo === undefined ? "" : JSON.stringify(corpo));
    };
    if (req.method === "OPTIONS") return responder(204);

    const url = new URL(req.url, "http://localhost");
    const partes = url.pathname.split("/").filter(Boolean);
    const lerCorpo = () =>
      new Promise((resolve) => {
        let texto = "";
        req.on("data", (pedaco) => (texto += pedaco));
        req.on("end", () => {
          try { resolve(texto ? JSON.parse(texto) : {}); }
          catch { resolve(null); }
        });
      });

    try {
      if (partes[0] !== "tarefas" || partes.length > 2) {
        return responder(404, { erro: "rota não encontrada" });
      }
      const id = partes[1] ? Number(partes[1]) : null;
      if (partes[1] && (!Number.isInteger(id) || id <= 0)) {
        return responder(400, { erro: "id inválido" });
      }

      if (req.method === "GET" && !id) {
        return responder(200, await store.listar());
      }
      if (req.method === "POST" && !id) {
        const dados = await lerCorpo();
        if (!dados) return responder(400, { erro: "JSON inválido" });
        const erros = validarTarefa(dados);
        if (erros.length) return responder(422, { erros });
        const tarefa = await store.criar({
          descricao: "", prioridade: "normal", prazo: null, ...normalizar(dados),
        });
        return responder(201, tarefa);
      }
      if (req.method === "PUT" && id) {
        const dados = await lerCorpo();
        if (!dados) return responder(400, { erro: "JSON inválido" });
        const erros = validarTarefa(dados, true);
        if (erros.length) return responder(422, { erros });
        const tarefa = await store.atualizar(id, normalizar(dados));
        if (!tarefa) return responder(404, { erro: "tarefa não encontrada" });
        return responder(200, tarefa);
      }
      if (req.method === "DELETE" && id) {
        const removeu = await store.remover(id);
        if (!removeu) return responder(404, { erro: "tarefa não encontrada" });
        return responder(204);
      }
      return responder(405, { erro: "método não permitido" });
    } catch (erro) {
      console.error(erro);
      return responder(500, { erro: "erro interno" });
    }
  });
}
