import { api, Task } from '../api'

export async function renderTasksPage() {
  const app = document.getElementById('app')!
  app.innerHTML = `
    <div class="page-container">
      <h2>My Tasks</h2>
      <div class="card">
        <h3>Add New Task</h3>
        <form id="add-task-form" class="add-task-form">
          <div class="form-row">
            <input type="text" id="task-name" placeholder="Task name" required maxlength="200" class="flex-grow" />
            <select id="task-frequency">
              <option value="DAILY">Daily</option>
              <option value="HOURLY">Hourly</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
            <button type="submit" class="btn btn-primary">Add Task</button>
          </div>
          <div id="task-error" class="error-msg" style="display:none"></div>
        </form>
      </div>

      <div class="card">
        <h3>Active Tasks</h3>
        <div id="tasks-list">
          <div class="loading">Loading tasks...</div>
        </div>
      </div>
    </div>
  `

  await loadTasks()

  document.getElementById('add-task-form')!.addEventListener('submit', async (e) => {
    e.preventDefault()
    const nameInput = document.getElementById('task-name') as HTMLInputElement
    const freqSelect = document.getElementById('task-frequency') as HTMLSelectElement
    const errorDiv = document.getElementById('task-error')!
    errorDiv.style.display = 'none'

    const name = nameInput.value.trim()
    if (!name) return

    try {
      await api.tasks.create(name, freqSelect.value)
      nameInput.value = ''
      await loadTasks()
    } catch (err: unknown) {
      errorDiv.textContent = err instanceof Error ? err.message : 'Failed to create task'
      errorDiv.style.display = 'block'
    }
  })
}

async function loadTasks() {
  const container = document.getElementById('tasks-list')
  if (!container) return

  try {
    const tasks = await api.tasks.list()
    renderTasksList(tasks, container)
  } catch {
    container.innerHTML = '<div class="error-msg">Failed to load tasks.</div>'
  }
}

function renderTasksList(tasks: Task[], container: HTMLElement) {
  if (tasks.length === 0) {
    container.innerHTML = '<p class="empty-state">No active tasks. Add one above!</p>'
    return
  }

  container.innerHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Task Name</th>
          <th>Frequency</th>
          <th>Created</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${tasks.map(task => `
          <tr data-task-id="${task.id}">
            <td>${escapeHtml(task.name)}</td>
            <td><span class="badge badge-${task.frequency.toLowerCase()}">${formatFrequency(task)}</span></td>
            <td>${formatDate(task.createdAt)}</td>
            <td>
              <button class="btn btn-danger btn-sm delete-task-btn" data-task-id="${task.id}" data-task-name="${escapeHtml(task.name)}">
                Delete
              </button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `

  container.querySelectorAll('.delete-task-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.currentTarget as HTMLElement
      const taskId = Number(target.dataset.taskId)
      const taskName = target.dataset.taskName ?? 'this task'
      if (!confirm(`Delete "${taskName}"? This will remove future pending instances.`)) return
      try {
        await api.tasks.delete(taskId)
        await loadTasks()
      } catch (err: unknown) {
        alert(err instanceof Error ? err.message : 'Failed to delete task')
      }
    })
  })
}

function formatFrequency(task: Task): string {
  switch (task.frequency) {
    case 'DAILY': return 'Daily'
    case 'HOURLY': return 'Hourly'
    case 'WEEKLY': return `Weekly (${dayName(task.weekDay)})`
    case 'MONTHLY': return `Monthly (day ${task.monthDay})`
  }
}

function dayName(dayNum?: number): string {
  const days = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return days[dayNum ?? 0] ?? '?'
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString()
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
