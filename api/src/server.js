import { criarApp } from "./app.js";
import { criarStore } from "./store.js";

const porta = Number(process.env.PORT || 3000);
const store = await criarStore();
criarApp(store).listen(porta, () => {
  console.log(`API de tarefas ouvindo na porta ${porta}`);
});
