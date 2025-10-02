
const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const prioritySelect = document.getElementById('prioritySelect');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');
const overallProgressFill = document.getElementById('overallProgressFill');
const overallProgressText = document.getElementById('overallProgressText');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importInput = document.getElementById('importInput');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];


function renderTasks(filter = 'all', searchTerm = '') {
  taskList.innerHTML = '';

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    if (filter === 'high') return task.priority === 'high';
    if (filter === 'due-today') {
      const today = new Date().toISOString().split('T')[0];
      return task.dueDate === today;
    }
    return true;
  }).filter(task => task.name.toLowerCase().includes(searchTerm.toLowerCase()));

  filteredTasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.priority}`;

    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'task-details';

    const title = document.createElement('span');
    title.textContent = `${task.name} ${task.dueDate ? `(Due: ${task.dueDate})` : ''}`;
    if (task.completed) title.style.textDecoration = 'line-through';

    const progressContainer = document.createElement('div');
    progressContainer.className = 'progress-container';

    const progressFill = document.createElement('div');
    progressFill.className = 'progress-fill';
    progressFill.style.width = `${task.progress}%`;

    progressContainer.appendChild(progressFill);
    detailsDiv.appendChild(title);
    detailsDiv.appendChild(progressContainer);

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.className = 'task-checkbox';
    checkbox.addEventListener('change', () => toggleComplete(index));

    const progressSlider = document.createElement('input');
    progressSlider.type = 'range';
    progressSlider.min = 0;
    progressSlider.max = 100;
    progressSlider.value = task.progress;
    progressSlider.addEventListener('input', (e) => updateProgress(index, e.target.value));

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(index));

    actionsDiv.appendChild(checkbox);
    actionsDiv.appendChild(progressSlider);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(detailsDiv);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
  });

  updateOverallProgress();
}

function addTask() {
  const name = taskInput.value.trim();
  const dueDate = dueDateInput.value;
  const priority = prioritySelect.value;

  if (name === '') {
    alert('Please enter a task name.');
    return;
  }

  const newTask = {
    name,
    dueDate,
    priority,
    completed: false,
    progress: 0
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();
  taskInput.value = '';
  dueDateInput.value = '';
  prioritySelect.value = 'low';
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

function toggleComplete(index) {
  tasks[index].completed = !tasks[index].completed;
  if (tasks[index].completed) tasks[index].progress = 100;
  saveTasks();
  renderTasks();
}

function updateProgress(index, value) {
  tasks[index].progress = parseInt(value);
  tasks[index].completed = tasks[index].progress === 100;
  saveTasks();
  renderTasks();
}

function clearCompleted() {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
}

function updateOverallProgress() {
  if (tasks.length === 0) {
    overallProgressFill.style.width = '0%';
    overallProgressText.textContent = '0%';
    return;
  }

  const totalProgress = tasks.reduce((sum, task) => sum + task.progress, 0);
  const avgProgress = Math.round(totalProgress / tasks.length);
  overallProgressFill.style.width = `${avgProgress}%`;
  overallProgressText.textContent = `${avgProgress}%`;
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function exportTasks() {
  const dataStr = JSON.stringify(tasks, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'tasks.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importTasks() {
  const file = importInput.files[0];
  if (!file) {
    alert('Please select a file to import.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      tasks = JSON.parse(e.target.result);
      saveTasks();
      renderTasks();
      alert('Tasks imported successfully!');
    } catch (error) {
      alert('Invalid file format.');
    }
  };
  reader.readAsText(file);
}


addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});
clearCompletedBtn.addEventListener('click', clearCompleted);
exportBtn.addEventListener('click', exportTasks);
importBtn.addEventListener('click', importTasks);

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.filter-btn.active').classList.remove('active');
    btn.classList.add('active');
    renderTasks(btn.dataset.filter, searchInput.value);
  });
});

searchInput.addEventListener('input', () => {
  const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
  renderTasks(activeFilter, searchInput.value);
});

renderTasks();
