const STORAGE_KEY = 'registro-tarefas-v1';

let tasks = [];
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  tasks = saved ? JSON.parse(saved) : [];
} catch (e) {
  tasks = [];
}

const listEl = document.getElementById('list');
const ticksEl = document.getElementById('ticks');
const meterFracEl = document.getElementById('meterFrac');
const inputEl = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');

document.getElementById('today').textContent = new Date().toLocaleDateString('pt-BR', {
  weekday: 'short', day: '2-digit', month: 'short'
});

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch (e) {}
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function addTask(text) {
  const clean = text.trim();
  if (!clean) return;
  tasks.push({ id: uid(), text: clean, done: false });
  inputEl.value = '';
  save();
  render();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) t.done = !t.done;
  save();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

function editTask(id, newText) {
  const clean = newText.trim();
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  if (clean) {
    t.text = clean;
  }
  save();
  render();
}

function startEdit(li, t) {
  li.classList.add('editing');
  const span = li.querySelector('.task-text');
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit-input';
  input.value = t.text;
  input.maxLength = 140;
  span.replaceWith(input);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  let finished = false;
  const finish = (save) => {
    if (finished) return;
    finished = true;
    if (save) editTask(t.id, input.value);
    else render();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  input.addEventListener('blur', () => finish(true));
}

function render() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;

  meterFracEl.innerHTML = `${done} <span>/</span> ${total}`;

  ticksEl.innerHTML = '';
  if (total === 0) {
    const empty = document.createElement('div');
    empty.className = 'meter-empty';
    empty.textContent = 'nenhuma tarefa ainda';
    ticksEl.appendChild(empty);
  } else {
    tasks.forEach(t => {
      const tick = document.createElement('div');
      tick.className = 'tick' + (t.done ? ' done' : '');
      ticksEl.appendChild(tick);
    });
  }

  listEl.innerHTML = '';
  if (total === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.innerHTML = `<div class="glyph">—</div><p>A lista está em branco. Escreva a primeira tarefa acima.</p>`;
    listEl.appendChild(li);
    return;
  }

  tasks.forEach(t => {
    const li = document.createElement('li');
    li.className = 'task' + (t.done ? ' done' : '');

    const checkbox = document.createElement('button');
    checkbox.className = 'checkbox';
    checkbox.setAttribute('aria-label', t.done ? 'Marcar como não concluída' : 'Marcar como concluída');
    checkbox.innerHTML = `<svg viewBox="0 0 16 16" fill="none"><path d="M3 8.5L6.2 12L13 4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    checkbox.onclick = () => toggleTask(t.id);

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = t.text;

    const edit = document.createElement('button');
    edit.className = 'edit-btn';
    edit.setAttribute('aria-label', 'Editar tarefa');
    edit.innerHTML = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M11.3 2.3a1.5 1.5 0 0 1 2.1 2.1L5.5 12.3l-2.8.7.7-2.8L11.3 2.3Z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    edit.onclick = () => startEdit(li, t);

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.setAttribute('aria-label', 'Excluir tarefa');
    del.innerHTML = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M2 4H14M6 4V2.5C6 2.22 6.22 2 6.5 2H9.5C9.78 2 10 2.22 10 2.5V4M12.5 4L12 13.5C11.97 13.9 11.63 14.2 11.23 14.2H4.77C4.37 14.2 4.03 13.9 4 13.5L3.5 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    del.onclick = () => deleteTask(t.id);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(edit);
    li.appendChild(del);
    listEl.appendChild(li);
  });
}

addBtn.onclick = () => addTask(inputEl.value);
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask(inputEl.value);
});

render();
