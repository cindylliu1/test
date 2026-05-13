const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskError = document.getElementById('task-error');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const remainingCount = document.getElementById('remaining-count');
const clearButton = document.getElementById('clear-completed');
const themeToggle = document.getElementById('theme-toggle');
const filterButtons = document.querySelectorAll('.filter-button');

let tasks = JSON.parse(localStorage.getItem('taskManagerTasks')) || [];
const savedTheme = localStorage.getItem('taskManagerTheme');
let isDarkMode = savedTheme !== 'light';

taskInput.addEventListener('input', () => {
  if (taskError.textContent) {
    taskError.textContent = '';
    taskInput.removeAttribute('aria-invalid');
  }
});
let currentFilter = 'all';

function saveTasks() {
  localStorage.setItem('taskManagerTasks', JSON.stringify(tasks));
}

function getVisibleTasks() {
  return tasks.filter((task) => {
    if (currentFilter === 'completed') return task.completed;
    if (currentFilter === 'pending') return !task.completed;
    return true;
  });
}

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === currentFilter);
  });
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    emptyState.hidden = false;
    remainingCount.textContent = '0 tasks remaining';
    updateFilterButtons();
    return;
  }

  if (visibleTasks.length === 0) {
    emptyState.hidden = false;
    emptyState.querySelector('p').textContent =
      currentFilter === 'completed'
        ? 'No completed tasks yet. Mark a task as complete to see it here.'
        : 'No pending tasks yet. Add a task or mark one as pending to see it here.';
  } else {
    emptyState.hidden = true;
  }

  visibleTasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.completed ? ' completed' : ''}`;
    item.setAttribute('data-id', task.id);

    const label = document.createElement('label');
    label.htmlFor = `task-${task.id}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `task-${task.id}`;
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark ${task.title} as completed`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const title = document.createElement('span');
    title.className = `task-title${task.completed ? ' completed' : ''}`;
    title.textContent = task.title;

    label.append(checkbox, title);

    const meta = document.createElement('div');
    meta.className = 'task-meta-text';
    meta.innerHTML = `<span>${task.completed ? 'Completed' : 'Pending'}</span><span>Added ${new Date(task.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>`;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const completeButton = document.createElement('button');
    completeButton.type = 'button';
    completeButton.className = 'task-action completed-button';
    completeButton.textContent = task.completed ? 'Undo' : 'Complete';
    completeButton.addEventListener('click', () => toggleTask(task.id));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'task-action delete';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => deleteTask(task.id));

    actions.append(completeButton, deleteButton);

    item.append(label, meta, actions);
    taskList.appendChild(item);
  });

  const remaining = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = `${remaining} task${remaining === 1 ? '' : 's'} remaining`;
  updateFilterButtons();
}

function addTask(title) {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    taskError.textContent = 'Task text cannot be empty.';
    taskInput.setAttribute('aria-invalid', 'true');
    return;
  }

  taskError.textContent = '';
  taskInput.removeAttribute('aria-invalid');

  tasks.push({
    id: crypto.randomUUID(),
    title: trimmedTitle,
    completed: false,
    createdAt: Date.now(),
  });

  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask(taskInput.value);
  taskInput.value = '';
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

themeToggle.addEventListener('click', () => {
  isDarkMode = !isDarkMode;
  applyTheme();
});

clearButton.addEventListener('click', clearCompleted);

function applyTheme() {
  if (isDarkMode) {
    document.body.classList.remove('light-mode');
    themeToggle.textContent = 'Light mode';
  } else {
    document.body.classList.add('light-mode');
    themeToggle.textContent = 'Dark mode';
  }
  localStorage.setItem('taskManagerTheme', isDarkMode ? 'dark' : 'light');
}

applyTheme();
renderTasks();
