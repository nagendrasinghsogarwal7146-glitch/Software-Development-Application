const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const taskModal = document.getElementById('taskModal');
const openAddTask = document.getElementById('openAddTask');
const cancelTaskButtons = document.querySelectorAll('.cancel-task');
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const categoryList = document.getElementById('categoryList');
const notificationList = document.getElementById('notificationList');
const upcomingList = document.getElementById('upcomingList');
const dashboardTotalTasks = document.getElementById('dashboardTotalTasks');
const dashboardPending = document.getElementById('dashboardPending');
const dashboardCompleted = document.getElementById('dashboardCompleted');
const dashboardOverdue = document.getElementById('dashboardOverdue');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const profileRole = document.getElementById('profileRole');
const filterStatus = document.getElementById('filterStatus');
const filterPriority = document.getElementById('filterPriority');
const refreshTasks = document.getElementById('refreshTasks');
const taskCategory = document.getElementById('taskCategory');
const globalSearch = document.getElementById('globalSearch');
const createCategoryButton = document.getElementById('createCategoryButton');
const weeklyChart = document.getElementById('weeklyChart');
const monthlyChart = document.getElementById('monthlyChart');
const adminUsers = document.getElementById('adminUsers');
const adminTasks = document.getElementById('adminTasks');
const adminCategories = document.getElementById('adminCategories');
const adminAudits = document.getElementById('adminAudits');

const demoUser = {
  email: 'demo@studenttracker.local',
  password: 'password123',
  name: 'John Student',
  role: 'student'
};

let authToken = localStorage.getItem('authToken');
let categories = [];

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const setActivePage = async (pageName) => {
  pages.forEach((page) => page.classList.toggle('active', page.id === `${pageName}Page`));
  navLinks.forEach((button) => button.classList.toggle('active', button.dataset.page === pageName));

  if (pageName === 'notifications') await loadNotifications();
  if (pageName === 'analytics') await loadAnalytics();
  if (pageName === 'admin') await loadAdminDashboard();
};

const openTaskModal = () => taskModal.classList.remove('hidden');
const closeTaskModal = () => taskModal.classList.add('hidden');

const showToast = (message, type = 'success') => {
  const msg = document.createElement('div');
  msg.className = `toast toast-${type}`;
  msg.textContent = message;
  document.body.appendChild(msg);
  setTimeout(() => msg.remove(), 3000);
};

const fetchJson = async (path, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(path, { ...options, headers });
    const data = await res.json();

    if (res.status === 401) {
      localStorage.removeItem('authToken');
      authToken = null;
    }

    return { status: res.status, ok: res.ok, ...data };
  } catch (err) {
    console.error('Fetch error:', err);
    return { success: false, ok: false, message: err.message };
  }
};

const loginOrRegisterDemoUser = async () => {
  const login = await fetchJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: demoUser.email, password: demoUser.password })
  });

  if (login.success && login.data?.token) {
    authToken = login.data.token;
    localStorage.setItem('authToken', authToken);
    return true;
  }

  const register = await fetchJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(demoUser)
  });

  if (register.success && register.data?.token) {
    authToken = register.data.token;
    localStorage.setItem('authToken', authToken);
    return true;
  }

  console.error('Demo login failed:', login.message || register.message);
  return false;
};

const ensureSession = async () => {
  if (authToken) {
    const profile = await fetchJson('/api/auth/profile');
    if (profile.success) return true;
  }

  localStorage.removeItem('authToken');
  authToken = null;
  return loginOrRegisterDemoUser();
};

const loadProfile = async () => {
  const result = await fetchJson('/api/auth/profile');
  const user = result.success ? result.data : {};
  profileName.value = user.name || demoUser.name;
  profileEmail.value = user.email || demoUser.email;
  profileRole.value = user.role || 'student';
};

const loadCategories = async () => {
  const result = await fetchJson('/api/categories');
  categories = result.success && Array.isArray(result.data) ? result.data : [];

  categoryList.innerHTML = categories.length
    ? categories.map((category) => `
        <div class="category-item" style="border-top: 4px solid ${escapeHtml(category.color || '#4E6EF2')}">
          <div>
            <h3>${escapeHtml(category.name)}</h3>
            <p>${escapeHtml(category.color || '')}</p>
          </div>
        </div>
      `).join('')
    : '<p class="empty-state">No categories yet</p>';

  taskCategory.innerHTML = '<option value="">Select a category</option>' +
    categories.map((category) => `<option value="${category._id}">${escapeHtml(category.name)}</option>`).join('');
};

const seedDemoData = async () => {
  await loadCategories();

  const categoryNames = ['Math', 'Science', 'History', 'English', 'CS'];
  const existingNames = new Set(categories.map((category) => category.name));

  for (const name of categoryNames) {
    if (!existingNames.has(name)) {
      await fetchJson('/api/categories', {
        method: 'POST',
        body: JSON.stringify({ name })
      });
    }
  }

  await loadCategories();

  const existingTasks = await fetchJson('/api/tasks');
  if (existingTasks.success && existingTasks.data?.total > 0) return;

  const categoryByName = Object.fromEntries(categories.map((category) => [category.name, category._id]));
  const day = 24 * 60 * 60 * 1000;
  const sampleTasks = [
    ['Math Assignment #5', 'Chapter 5-7 exercises', 'Math', 2, 'high'],
    ['Chemistry Lab Report', 'Formal lab write-up', 'Science', 3, 'medium'],
    ['History Essay', 'World War I analysis', 'History', 5, 'medium'],
    ['English Project', 'Book report presentation', 'English', 7, 'low'],
    ['Programming Assignment', 'Build Todo app', 'CS', 4, 'high']
  ];

  for (const [title, description, categoryName, daysOut, priority] of sampleTasks) {
    if (!categoryByName[categoryName]) continue;
    await fetchJson('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title,
        description,
        category: categoryByName[categoryName],
        dueDate: new Date(Date.now() + daysOut * day).toISOString().split('T')[0],
        priority
      })
    });
  }
};

const renderTask = (task) => {
  const dueDate = new Date(task.dueDate);
  const isOverdue = dueDate < new Date() && task.status !== 'completed';
  const statusText = isOverdue ? 'overdue' : task.status;
  const statusClass = `status-${statusText}`;
  const priorityColor = task.priority === 'high' ? '#ef4444' : task.priority === 'medium' ? '#f59e0b' : '#10b981';

  return `
    <div class="task-item" style="border-left: 4px solid ${priorityColor}">
      <div class="task-main">
        <h3>${escapeHtml(task.title)}</h3>
        <p>${escapeHtml(task.category?.name || 'Uncategorized')} | ${dueDate.toLocaleDateString()} | ${escapeHtml(task.priority)}</p>
      </div>
      <div class="task-actions">
        <span class="status-pill ${statusClass}">${escapeHtml(statusText)}</span>
        ${task.status !== 'completed' ? `<button class="icon-action complete-task" data-id="${task._id}" title="Mark complete"><i class="fas fa-check"></i></button>` : ''}
        <button class="icon-action delete-task" data-id="${task._id}" title="Delete task"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  `;
};

const updateDashboardStats = (tasks, total) => {
  dashboardTotalTasks.textContent = total ?? tasks.length;
  dashboardPending.textContent = tasks.filter((task) => task.status === 'pending').length;
  dashboardCompleted.textContent = tasks.filter((task) => task.status === 'completed').length;
  dashboardOverdue.textContent = tasks.filter((task) => new Date(task.dueDate) < new Date() && task.status !== 'completed').length;

  upcomingList.innerHTML = tasks
    .filter((task) => task.status !== 'completed')
    .slice(0, 5)
    .map((task) => `<li>${escapeHtml(task.title)} - ${new Date(task.dueDate).toLocaleDateString()}</li>`)
    .join('') || '<li>No upcoming tasks</li>';
};

const loadTasks = async () => {
  const filters = [];
  if (filterStatus.value) filters.push(`status=${encodeURIComponent(filterStatus.value)}`);
  if (filterPriority.value) filters.push(`priority=${encodeURIComponent(filterPriority.value)}`);
  if (globalSearch.value.trim()) filters.push(`search=${encodeURIComponent(globalSearch.value.trim())}`);

  const result = await fetchJson(`/api/tasks${filters.length ? `?${filters.join('&')}` : ''}`);
  const tasks = result.success && result.data?.tasks ? result.data.tasks : [];

  taskList.innerHTML = tasks.length ? tasks.map(renderTask).join('') : '<p class="empty-state">No tasks found</p>';
  updateDashboardStats(tasks, result.data?.total || tasks.length);
};

const loadNotifications = async () => {
  const result = await fetchJson('/api/notifications');
  const notifications = result.success && Array.isArray(result.data) ? result.data : [];

  notificationList.innerHTML = notifications.length
    ? notifications.map((notification) => `
        <div class="notification-item">
          <h3>${escapeHtml(notification.title || 'Notification')}</h3>
          <p>${escapeHtml(notification.message || '')}</p>
        </div>
      `).join('')
    : '<p class="empty-state">No notifications yet</p>';
};

const renderBarRows = (items, labelFormatter, valueFormatter) => {
  if (!items.length) return '<p class="empty-state">No analytics data yet</p>';
  return items.map((item) => `
    <div class="bar-row">
      <span>${escapeHtml(labelFormatter(item))}</span>
      <strong>${escapeHtml(valueFormatter(item))}</strong>
    </div>
  `).join('');
};

const loadAnalytics = async () => {
  const result = await fetchJson('/api/analytics/summary');
  if (!result.success) {
    weeklyChart.innerHTML = '<p class="empty-state">Unable to load analytics</p>';
    monthlyChart.innerHTML = '';
    return;
  }

  const summary = result.data.summary || {};
  weeklyChart.innerHTML = `
    <div class="metric-list">
      <div class="bar-row"><span>Pending</span><strong>${summary.pending || 0}</strong></div>
      <div class="bar-row"><span>Completed</span><strong>${summary.completed || 0}</strong></div>
      <div class="bar-row"><span>Overdue</span><strong>${result.data.overdue || 0}</strong></div>
    </div>
  `;

  monthlyChart.innerHTML = renderBarRows(
    result.data.monthly || [],
    (item) => `Day ${item._id}`,
    (item) => `${item.total} task${item.total === 1 ? '' : 's'}`
  );
};

const loadAdminDashboard = async () => {
  const result = await fetchJson('/api/admin/dashboard');

  if (!result.success) {
    adminUsers.textContent = '-';
    adminTasks.textContent = '-';
    adminCategories.textContent = '-';
    adminAudits.textContent = '-';
    showToast('Admin page requires an admin account.', 'warning');
    return;
  }

  adminUsers.textContent = result.data.usersCount || 0;
  adminTasks.textContent = result.data.tasksCount || 0;
  adminCategories.textContent = result.data.categoriesCount || 0;
  adminAudits.textContent = result.data.auditsCount || 0;
};

taskList.addEventListener('click', async (event) => {
  const completeButton = event.target.closest('.complete-task');
  const deleteButton = event.target.closest('.delete-task');

  if (completeButton) {
    const result = await fetchJson(`/api/tasks/${completeButton.dataset.id}/complete`, { method: 'PATCH' });
    if (result.success) {
      showToast('Task marked complete');
      await loadTasks();
      return;
    }
    showToast(result.message || 'Could not complete task', 'error');
  }

  if (deleteButton) {
    if (!confirm('Delete this task?')) return;
    const result = await fetchJson(`/api/tasks/${deleteButton.dataset.id}`, { method: 'DELETE' });
    if (result.success) {
      showToast('Task deleted');
      await loadTasks();
      return;
    }
    showToast(result.message || 'Could not delete task', 'error');
  }
});

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!taskCategory.value) {
    alert('Please select a category');
    return;
  }

  const payload = {
    title: document.getElementById('taskTitle').value.trim(),
    description: document.getElementById('taskDescription').value.trim(),
    category: taskCategory.value,
    dueDate: document.getElementById('taskDueDate').value,
    priority: document.getElementById('taskPriority').value || 'medium'
  };

  if (!payload.title || !payload.dueDate) {
    alert('Please enter a title and due date');
    return;
  }

  const result = await fetchJson('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

  if (result.success) {
    closeTaskModal();
    taskForm.reset();
    showToast('Task created');
    await loadTasks();
  } else {
    alert(result.message || 'Task creation failed');
  }
});

createCategoryButton.addEventListener('click', async () => {
  const name = prompt('Category name');
  if (!name || !name.trim()) return;

  const result = await fetchJson('/api/categories', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim() })
  });

  if (result.success) {
    showToast('Category created');
    await loadCategories();
  } else {
    alert(result.message || 'Category creation failed');
  }
});

let searchTimer;
globalSearch.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadTasks, 250);
});

navLinks.forEach((button) => button.addEventListener('click', () => setActivePage(button.dataset.page)));
openAddTask.addEventListener('click', openTaskModal);
cancelTaskButtons.forEach((button) => button.addEventListener('click', closeTaskModal));
refreshTasks.addEventListener('click', loadTasks);
filterStatus.addEventListener('change', loadTasks);
filterPriority.addEventListener('change', loadTasks);

const init = async () => {
  const ready = await ensureSession();
  if (!ready) {
    taskList.innerHTML = '<p class="empty-state">Could not connect to the application API.</p>';
    return;
  }

  await seedDemoData();
  await loadProfile();
  await loadCategories();
  await loadTasks();
  await loadNotifications();
  await loadAnalytics();
};

init();
