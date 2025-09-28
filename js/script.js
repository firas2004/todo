const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clearBtn');
const searchInput = document.getElementById('searchInput');
const taskList = document.getElementById('taskList');
const totalCount = document.getElementById('totalCount');
const doneCount = document.getElementById('doneCount');
const inProgressCount = document.getElementById('inProgressCount');

const STORAGE_KEY = 'todo_tasks_v1';
let tasks = [];

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error('Erreur parsing localStorage:', e);
    return [];
  }
}

function createTaskObject(text) {
  return {
    id: Date.now(),
    text: text,
    done: false
  };
}

function renderTasks(filterText = '') {
  taskList.innerHTML = '';

  const normalizedFilter = filterText.trim().toLowerCase();
  const visibleTasks = tasks.filter(t => t.text.toLowerCase().includes(normalizedFilter));

  visibleTasks.forEach(task => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');

    const left = document.createElement('div');
    left.className = 'task-left';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn toggle small';
    toggleBtn.textContent = task.done ? 'Annuler' : 'Terminer';
    toggleBtn.addEventListener('click', () => {
      toggleComplete(task.id);
    });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.text;

    left.appendChild(toggleBtn);
    left.appendChild(span);

    const right = document.createElement('div');

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn delete small';
    deleteBtn.textContent = 'Supprimer';
    deleteBtn.addEventListener('click', () => {
      deleteTask(task.id);
    });

    right.appendChild(deleteBtn);

    li.appendChild(left);
    li.appendChild(right);

    taskList.appendChild(li);
  });

  updateCounters();
}

function addTask() {
  const text = taskInput.value.trim();
  if (text === '') {
    return;
  }

  const newTask = createTaskObject(text);
  tasks.push(newTask);

  saveTasks();
  renderTasks(searchInput.value);

  taskInput.value = '';
  taskInput.focus();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks(searchInput.value);
}

function toggleComplete(id) {
  tasks = tasks.map(t => {
    if (t.id === id) return { ...t, done: !t.done };
    return t;
  });
  saveTasks();
  renderTasks(searchInput.value);
}

function updateCounters() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const inProgress = total - done;

  totalCount.textContent = total;
  doneCount.textContent = done;
  inProgressCount.textContent = inProgress;
}

function clearAll() {
  const ok = confirm('Confirmer la suppression de toutes les tâches ?');
  if (!ok) return;
  tasks = [];
  saveTasks();
  renderTasks();
}

addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

searchInput.addEventListener('input', (e) => {
  renderTasks(e.target.value);
});

clearBtn.addEventListener('click', clearAll);

document.addEventListener('DOMContentLoaded', () => {
  tasks = loadTasks();
  renderTasks();
});
