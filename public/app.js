const taskForm = document.querySelector('#task-form');
const taskList = document.querySelector('#task-list');
const taskCount = document.querySelector('#task-count');
const feedback = document.querySelector('#feedback');
const health = document.querySelector('#health');

async function api(url, options = {}) {
  const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'No fue posible completar la operación.');
  }
  return response.status === 204 ? null : response.json();
}

async function loadTasks() {
  const response = await api('/api/tasks');
  renderTasks(response.data);
}

function renderTasks(tasks) {
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? 'tarea' : 'tareas'}`;
  taskList.innerHTML = tasks.length ? tasks.map(taskTemplate).join('') : '<li class="empty">Todavía no hay tareas. Agrega la primera para iniciar el flujo.</li>';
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
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\'': '&#39;', '"': '&quot;' }[character])); }

async function checkHealth() {
  try { const response = await api('/api/health'); health.textContent = `Servicio ${response.status}`; health.className = 'status status-ok'; }
  catch { health.textContent = 'Servicio no disponible'; health.className = 'status status-error'; }
}

Promise.all([loadTasks(), checkHealth()]).catch((error) => showFeedback(error.message, true));
