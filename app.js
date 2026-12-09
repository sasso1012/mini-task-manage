const STORAGE_KEY = "mini_task_manager_tasks_v1";

let tasks = loadTasks();
let currentFilter = "all";
let searchQuery = "";
let currentSort = "newest";

// DOM Elements
const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const taskCategoryInput = document.getElementById("taskCategory");
const taskPrioritySelect = document.getElementById("taskPriority");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const filterButtons = document.querySelectorAll(".filter-btn");
const tasksContainer = document.getElementById("tasksContainer");
const emptyState = document.getElementById("emptyState");

const totalCountEl = document.getElementById("totalCount");
const activeCountEl = document.getElementById("activeCount");
const completedCountEl = document.getElementById("completedCount");
const highCountEl = document.getElementById("highCount");

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function priorityWeight(priority) {
  if (priority === "High") return 3;
  if (priority === "Medium") return 2;
  return 1;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function getFilteredAndSortedTasks() {
  const query = searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    const matchesStatus =
      currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed);

    const matchesSearch =
      !query ||
      task.title.toLowerCase().includes(query) ||
      (task.category && task.category.toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  return filtered.sort((a, b) => {
    if (currentSort === "newest") return b.createdAt - a.createdAt;
    if (currentSort === "oldest") return a.createdAt - b.createdAt;
    if (currentSort === "priority") {
      return priorityWeight(b.priority) - priorityWeight(a.priority) || b.createdAt - a.createdAt;
    }
    return 0;
  });
}

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const high = tasks.filter((t) => t.priority === "High" && !t.completed).length;

  totalCountEl.textContent = total;
  activeCountEl.textContent = active;
  completedCountEl.textContent = completed;
  highCountEl.textContent = high;
}

function renderTasks() {
  updateDashboard();
  const visibleTasks = getFilteredAndSortedTasks();

  if (visibleTasks.length === 0) {
    tasksContainer.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  tasksContainer.innerHTML = visibleTasks
    .map((task) => {
      const priorityClass = `badge-${task.priority.toLowerCase()}`;
      const categoryText = task.category ? escapeHTML(task.category) : "General";
      const dateText = new Date(task.createdAt).toLocaleDateString();

      return `
        <article class="task-card ${task.completed ? "completed" : ""}">
          <div>
            <div class="task-top">
              <h2 class="task-title">${escapeHTML(task.title)}</h2>
              <span class="badge ${priorityClass}">${escapeHTML(task.priority)}</span>
            </div>
            <p class="task-meta">Category: ${categoryText} • ${dateText}</p>
          </div>
          <div class="task-actions">
            <button
              type="button"
              class="btn btn-complete"
              onclick="toggleTask('${task.id}')"
            >
              ${task.completed ? "Undo" : "Complete"}
            </button>
            <button
              type="button"
              class="btn btn-delete"
              onclick="deleteTask('${task.id}')"
            >
              Delete
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function addTask(e) {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  if (!title) return;

  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    category: taskCategoryInput.value.trim(),
    priority: taskPrioritySelect.value,
    completed: false,
    createdAt: Date.now()
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();

  taskForm.reset();
  taskPrioritySelect.value = "Medium";
  taskTitleInput.focus();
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

// Event Listeners
taskForm.addEventListener("submit", addTask);

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderTasks();
});

sortSelect.addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderTasks();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Initial Render
renderTasks();
       
