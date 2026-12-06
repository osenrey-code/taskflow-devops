const taskForm = document.querySelector('#task-form');
const taskList = document.querySelector('#task-list');
const taskCount = document.querySelector('#task-count');
const taskSummary = document.querySelector('#task-summary');
const filterGroup = document.querySelector('#filter-group');
const feedback = document.querySelector('#feedback');
const health = document.querySelector('#health');

let currentFilter = 'all';

async function api(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'No fue posible completar la operación.');
  }
  return response.status === 204 ? null : response.json();
}

async function loadTasks() {
  const query = currentFilter === 'all' ? '' : `?status=${encodeURIComponent(currentFilter)}`;
  const response = await api(`/api/tasks${query}`);
  renderSummary(response.summary, response.data.length);
  renderTasks(response.data);
}

function renderSummary(summary, visibleCount) {
  const stats = summary || { total: visibleCount, pending: 0, completed: 0 };
  taskCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'tarea' : 'tareas'}`;
  taskSummary.innerHTML = `
    <span class="summary-chip">Total: <strong>${stats.total}</strong></span>
    <span class="summary-chip">Pendientes: <strong>${stats.pending}</strong></span>
    <span class="summary-chip">Completadas: <strong>${stats.completed}</strong></span>
  `;
}

function renderTasks(tasks) {
  const emptyMessage = currentFilter === 'all'
    ? 'Todavía no hay tareas. Agrega la primera para iniciar el flujo.'
    : 'No hay tareas en este filtro.';
  taskList.innerHTML = tasks.length ? tasks.map(taskTemplate).join('') : `<li class="empty">${emptyMessage}</li>`;
  taskList.querySelectorAll('[data-action="toggle"]').forEach((checkbox) => checkbox.addEventListener('change', () => toggleTask(checkbox.dataset.id, checkbox.checked)));
  taskList.querySelectorAll('[data-action="delete"]').forEach((button) => button.addEventListener('click', () => deleteTask(button.dataset.id)));
}

function taskTemplate(task) {
  return `<li class="task ${task.completed ? 'done' : ''}">
    <input class="task-check" type="checkbox" data-action="toggle" data-id="${task.id}" ${task.completed ? 'checked' : ''} aria-label="Completar ${escapeHtml(task.title)}">
    <div class="task-copy"><p class="task-title">${escapeHtml(task.title)}</p><p class="task-description">${escapeHtml(task.description || 'Sin descripción')}</p></div>
    <button class="delete" data-action="delete" data-id="${task.id}" type="button">Eliminar</button>
  </li>`;
}

filterGroup.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button || button.dataset.filter === currentFilter) {
    return;
  }
  currentFilter = button.dataset.filter;
  filterGroup.querySelectorAll('[data-filter]').forEach((item) => item.classList.toggle('active', item.dataset.filter === currentFilter));
  try {
    await loadTasks();
  } catch (error) {
    showFeedback(error.message, true);
  }
});

async function toggleTask(id, completed) {
  try { await api(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ completed }) }); await loadTasks(); showFeedback('Estado actualizado.'); }
  catch (error) { showFeedback(error.message, true); }
}

async function deleteTask(id) {
  try { await api(`/api/tasks/${id}`, { method: 'DELETE' }); await loadTasks(); showFeedback('Tarea eliminada.'); }
  catch (error) { showFeedback(error.message, true); }
}

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(taskForm);
  try {
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({ title: formData.get('title'), description: formData.get('description') }) });
    taskForm.reset(); await loadTasks(); showFeedback('Tarea agregada al backlog.');
  } catch (error) { showFeedback(error.message, true); }
});

function showFeedback(message, isError = false) { feedback.textContent = message; feedback.classList.toggle('error', isError); }

function escapeHtml(value) {
  const amp = String.fromCharCode(38);
  const lt = String.fromCharCode(60);
  const gt = String.fromCharCode(62);
  const quot = String.fromCharCode(34);
  const apos = String.fromCharCode(39);
  const pattern = new RegExp(`[${amp}${lt}${gt}${quot}${apos}]`, 'g');
  const map = {
    [amp]: `${amp}amp;`,
    [lt]: `${amp}lt;`,
    [gt]: `${amp}gt;`,
    [quot]: `${amp}quot;`,
    [apos]: `${amp}#39;`
  };
  return String(value).replace(pattern, (ch) => map[ch]);
}

async function checkHealth() {
  try { const response = await api('/api/health'); health.textContent = `Servicio ${response.status}`; health.className = 'status status-ok'; }
  catch { health.textContent = 'Servicio no disponible'; health.className = 'status status-error'; }
}

Promise.all([loadTasks(), checkHealth()]).catch((error) => showFeedback(error.message, true));