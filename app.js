/**
 * To-Do List — Application logic
 * Handles tasks, localStorage, filters, sort, search, dark mode, and shortcuts.
 */

(function () {
  'use strict';

  // --- Constants ---
  const STORAGE_KEY = 'todo-list-tasks';
  const THEME_KEY = 'todo-list-theme';
  const SORT_KEY = 'todo-list-sort';
  const REMOVE_ANIMATION_MS = 250;

  // --- DOM refs ---
  const addForm = document.getElementById('addForm');
  const taskInput = document.getElementById('taskInput');
  const taskList = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const statTotal = document.getElementById('statTotal');
  const statPending = document.getElementById('statPending');
  const statCompleted = document.getElementById('statCompleted');
  const themeToggle = document.querySelector('.theme-toggle');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const clearCompletedBtn = document.getElementById('clearCompletedBtn');

  // --- State ---
  let tasks = [];
  let currentFilter = 'all';
  let currentSort = 'date';
  let searchQuery = '';

  // --- Persistence ---

  /** Normalize a loaded task (backfill createdAt for old data). */
  function normalizeTask(t) {
    return {
      id: t.id,
      text: t.text || '',
      completed: !!t.completed,
      createdAt: typeof t.createdAt === 'number' ? t.createdAt : 0
    };
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : [];
      return arr.map(normalizeTask);
    } catch (_) {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (_) {}
  }

  function loadTheme() {
    const theme = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : '');
    if (themeToggle) themeToggle.textContent = theme === 'dark' ? '🌙' : '☀️';
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next === 'dark' ? 'dark' : '');
    localStorage.setItem(THEME_KEY, next);
    if (themeToggle) themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
  }

  function loadSort() {
    const s = localStorage.getItem(SORT_KEY);
    if (s === 'date' || s === 'name') {
      currentSort = s;
      if (sortSelect) sortSelect.value = s;
    }
  }

  function saveSort() {
    try {
      localStorage.setItem(SORT_KEY, currentSort);
    } catch (_) {}
  }

  // --- Helpers ---

  function nextId() {
    const ids = tasks.map(t => t.id).filter(Number.isFinite);
    return ids.length ? Math.max(...ids) + 1 : 1;
  }

  function matchesSearch(task) {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return task.text.toLowerCase().includes(q);
  }

  function filteredTasks() {
    let list = tasks;
    if (currentFilter === 'completed') list = list.filter(t => t.completed);
    else if (currentFilter === 'pending') list = list.filter(t => !t.completed);
    list = list.filter(matchesSearch);
    return list;
  }

  function sortTasks(list) {
    const arr = list.slice();
    if (currentSort === 'name') {
      arr.sort((a, b) => a.text.localeCompare(b.text, undefined, { sensitivity: 'base' }));
    } else {
      arr.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
    return arr;
  }

  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    if (statTotal) statTotal.textContent = total;
    if (statPending) statPending.textContent = pending;
    if (statCompleted) statCompleted.textContent = completed;
    if (clearCompletedBtn) clearCompletedBtn.style.display = completed > 0 ? '' : 'none';
  }

  // --- Render ---

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.setAttribute('data-id', String(task.id));

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', 'Mark as ' + (task.completed ? 'incomplete' : 'complete'));

    const textWrap = document.createElement('div');
    textWrap.className = 'task-text-wrap';

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'task-edit-input';
    editInput.value = task.text;
    editInput.setAttribute('aria-label', 'Edit task');
    editInput.style.display = 'none';

    textWrap.append(textSpan, editInput);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-icon edit';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.textContent = '✎';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-icon delete';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.textContent = '🗑';

    actions.append(editBtn, deleteBtn);
    li.append(checkbox, textWrap, actions);

    checkbox.addEventListener('change', function () {
      const t = tasks.find(x => x.id === task.id);
      if (t) {
        t.completed = checkbox.checked;
        li.classList.toggle('completed', t.completed);
        saveTasks();
        updateStats();
        renderList();
      }
    });

    function exitEdit() {
      const t = tasks.find(x => x.id === task.id);
      if (!t) return;
      const trimmed = editInput.value.trim();
      if (trimmed !== t.text) {
        t.text = trimmed;
        textSpan.textContent = trimmed;
        saveTasks();
      }
      editInput.style.display = 'none';
      textSpan.style.display = '';
      editInput.value = t.text;
    }

    editBtn.addEventListener('click', function () {
      textSpan.style.display = 'none';
      editInput.style.display = 'block';
      editInput.value = task.text;
      editInput.focus();
      editInput.select();
    });

    editInput.addEventListener('blur', exitEdit);
    editInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        exitEdit();
      }
      if (e.key === 'Escape') {
        editInput.value = task.text;
        exitEdit();
      }
    });

    deleteBtn.addEventListener('click', function () {
      li.classList.add('removing');
      setTimeout(function () {
        tasks = tasks.filter(t => t.id !== task.id);
        saveTasks();
        updateStats();
        renderList();
      }, REMOVE_ANIMATION_MS);
    });

    return li;
  }

  function renderList() {
    const filtered = filteredTasks();
    const sorted = sortTasks(filtered);
    taskList.innerHTML = '';

    sorted.forEach(task => {
      taskList.appendChild(createTaskElement(task));
    });

    emptyState.hidden = sorted.length > 0;
    updateStats();
  }

  // --- Add task ---

  function addTask(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return;

    const task = {
      id: nextId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now()
    };
    tasks.push(task);
    saveTasks();
    updateStats();
    renderList();
  }

  addForm.addEventListener('submit', function (e) {
    e.preventDefault();
    addTask(taskInput.value);
    taskInput.value = '';
    taskInput.focus();
  });

  // --- Search ---

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      searchQuery = this.value;
      renderList();
    });
  }

  // --- Sort ---

  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      currentSort = (this.value === 'name' ? 'name' : 'date');
      saveSort();
      renderList();
    });
  }

  // --- Clear completed ---

  if (clearCompletedBtn) {
    clearCompletedBtn.addEventListener('click', function () {
      const completedCount = tasks.filter(t => t.completed).length;
      if (completedCount === 0) return;
      tasks = tasks.filter(t => !t.completed);
      saveTasks();
      updateStats();
      renderList();
    });
  }

  // --- Filters ---

  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      const filter = this.getAttribute('data-filter');
      if (!filter) return;
      currentFilter = filter;
      filterBtns.forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-filter') === filter);
        b.setAttribute('aria-selected', b.getAttribute('data-filter') === filter ? 'true' : 'false');
      });
      renderList();
    });
  });

  // --- Theme ---

  themeToggle.addEventListener('click', toggleTheme);

  // --- Keyboard shortcut: Ctrl+K or Cmd+K focus add input ---

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      taskInput.focus();
    }
  });

  // --- Init ---

  tasks = loadTasks();
  tasks.forEach(t => {
    if (!t.createdAt) t.createdAt = 0;
  });
  loadTheme();
  loadSort();
  renderList();
})();
