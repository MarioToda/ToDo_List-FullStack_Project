const { useEffect, useState } = React;
const API = "http://localhost:3000";

function App() {
  const [tarefas, setTarefas] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [prioridade, setPrioridade] = useState("normal");
  const [prazo, setPrazo] = useState("");
  const [erro, setErro] = useState("");

  async function carregar() {
    try {
      const resposta = await fetch(`${API}/tarefas`);
      setTarefas(await resposta.json());
      setErro("");
    } catch {
      setErro("Não consegui falar com a API. Ela está rodando na porta 3000?");
    }
  }
  useEffect(() => { carregar(); }, []);

  async function adicionar(evento) {
    evento.preventDefault();
    if (!titulo.trim()) return;
    await fetch(`${API}/tarefas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo, prioridade, prazo: prazo || null }),
    });
    setTitulo(""); setPrazo("");
    carregar();
  }

  async function alternar(tarefa) {
    await fetch(`${API}/tarefas/${tarefa.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ concluida: !tarefa.concluida }),
    });
    carregar();
  }

  async function remover(tarefa) {
    await fetch(`${API}/tarefas/${tarefa.id}`, { method: "DELETE" });
    carregar();
  }

  return (
    <main>
      <h1>Minhas tarefas</h1>
      {erro && <p className="erro">{erro}</p>}
      <form onSubmit={adicionar}>
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)}
               placeholder="Nova tarefa" />
        <select value={prioridade} onChange={(e) => setPrioridade(e.target.value)}>
          <option value="baixa">Baixa</option>
          <option value="normal">Normal</option>
          <option value="alta">Alta</option>
        </select>
        <input type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
        <button type="submit">Adicionar</button>
      </form>
      <ul>
        {tarefas.map((tarefa) => (
          <li key={tarefa.id} className={tarefa.concluida ? "feita" : ""}>
            <label>
              <input type="checkbox" checked={tarefa.concluida}
                     onChange={() => alternar(tarefa)} />
              {tarefa.titulo}
            </label>
            <span>{tarefa.prioridade}{tarefa.prazo ? ` · até ${tarefa.prazo}` : ""}</span>
            <button onClick={() => remover(tarefa)}>Remover</button>
          </li>
        ))}
      </ul>
      {tarefas.length === 0 && !erro && <p>Nenhuma tarefa por aqui. Bom sinal ou esquecimento.</p>}
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
