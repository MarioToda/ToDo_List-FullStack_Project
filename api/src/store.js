// Armazenamento das tarefas.
// Com DATABASE_URL, usa PostgreSQL. Sem, guarda em memória, que é o
// modo dos testes e de quem só quer rodar a API para conhecer.

export function criarStoreMemoria() {
  let proximoId = 1;
  const tarefas = new Map();
  return {
    async listar() {
      return [...tarefas.values()].sort((a, b) => a.id - b.id);
    },
    async criar(dados) {
      const tarefa = { id: proximoId++, concluida: false, ...dados };
      tarefas.set(tarefa.id, tarefa);
      return tarefa;
    },
    async atualizar(id, dados) {
      const atual = tarefas.get(id);
      if (!atual) return null;
      const tarefa = { ...atual, ...dados, id };
      tarefas.set(id, tarefa);
      return tarefa;
    },
    async remover(id) {
      return tarefas.delete(id);
    },
  };
}

export async function criarStorePostgres(databaseUrl) {
  const { default: pg } = await import("pg");
  const pool = new pg.Pool({ connectionString: databaseUrl });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tarefas (
      id SERIAL PRIMARY KEY,
      titulo TEXT NOT NULL,
      descricao TEXT NOT NULL DEFAULT '',
      prioridade TEXT NOT NULL DEFAULT 'normal',
      prazo DATE,
      concluida BOOLEAN NOT NULL DEFAULT FALSE,
      criada_em TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  const paraTarefa = (linha) => ({
    id: linha.id,
    titulo: linha.titulo,
    descricao: linha.descricao,
    prioridade: linha.prioridade,
    prazo: linha.prazo ? linha.prazo.toISOString().slice(0, 10) : null,
    concluida: linha.concluida,
  });
  return {
    async listar() {
      const { rows } = await pool.query("SELECT * FROM tarefas ORDER BY id");
      return rows.map(paraTarefa);
    },
    async criar(d) {
      const { rows } = await pool.query(
        "INSERT INTO tarefas (titulo, descricao, prioridade, prazo) VALUES ($1,$2,$3,$4) RETURNING *",
        [d.titulo, d.descricao, d.prioridade, d.prazo],
      );
      return paraTarefa(rows[0]);
    },
    async atualizar(id, d) {
      const { rows } = await pool.query(
        `UPDATE tarefas SET
           titulo = COALESCE($2, titulo),
           descricao = COALESCE($3, descricao),
           prioridade = COALESCE($4, prioridade),
           prazo = COALESCE($5, prazo),
           concluida = COALESCE($6, concluida)
         WHERE id = $1 RETURNING *`,
        [id, d.titulo ?? null, d.descricao ?? null, d.prioridade ?? null, d.prazo ?? null, d.concluida ?? null],
      );
      return rows[0] ? paraTarefa(rows[0]) : null;
    },
    async remover(id) {
      const { rowCount } = await pool.query("DELETE FROM tarefas WHERE id = $1", [id]);
      return rowCount > 0;
    },
  };
}

export async function criarStore() {
  if (process.env.DATABASE_URL) {
    try {
      return await criarStorePostgres(process.env.DATABASE_URL);
    } catch (erro) {
      console.error("PostgreSQL indisponível, usando memória:", erro.message);
    }
  }
  return criarStoreMemoria();
}
