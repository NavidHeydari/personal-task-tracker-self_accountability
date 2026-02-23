import { api, TaskInstance } from '../api'

type FilterType = 'ALL' | 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'NA'

let currentDate: string = todayStr()
let currentFilter: FilterType = 'ALL'
let instances: TaskInstance[] = []
let pendingChanges: Map<number, string> = new Map()

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export async function renderDailyPage() {
  pendingChanges = new Map()
  currentFilter = 'ALL'

  const app = document.getElementById('app')!
  app.innerHTML = `
    <div class="page-container">
      <div class="daily-header">
        <h2>Daily View</h2>
        <div class="date-nav">
          <button class="btn btn-ghost" id="prev-day">&#8249;</button>
          <input type="date" id="date-picker" value="${currentDate}" />
          <button class="btn btn-ghost" id="next-day">&#8250;</button>
          <button class="btn btn-ghost" id="today-btn">Today</button>
        </div>
      </div>

      <div class="filter-bar">
        <span>Filter:</span>
        <button class="filter-btn active" data-filter="ALL">All</button>
        <button class="filter-btn" data-filter="PENDING">Pending</button>
        <button class="filter-btn" data-filter="IN_PROGRESS">In Progress</button>
        <button class="filter-btn" data-filter="DONE">Done</button>
        <button class="filter-btn" data-filter="NA">N/A</button>
      </div>

      <div class="card">
        <div id="daily-instances">
          <div class="loading">Loading tasks...</div>
        </div>
        <div class="daily-footer">
          <button class="btn btn-primary" id="save-day-btn">Save Day</button>
          <span id="save-status" class="save-status"></span>
        </div>
      </div>
    </div>
  `

  setupDateControls()
  setupFilterButtons()
  setupSaveButton()
  await loadDailyInstances()
}

function setupDateControls() {
  const datePicker = document.getElementById('date-picker') as HTMLInputElement
  const prevBtn = document.getElementById('prev-day')!
  const nextBtn = document.getElementById('next-day')!
  const todayBtn = document.getElementById('today-btn')!

  datePicker.addEventListener('change', async () => {
    currentDate = datePicker.value
    pendingChanges = new Map()
    await loadDailyInstances()
  })

  prevBtn.addEventListener('click', async () => {
    const d = new Date(currentDate + 'T00:00:00')
    d.setDate(d.getDate() - 1)
    currentDate = d.toISOString().slice(0, 10)
    datePicker.value = currentDate
    pendingChanges = new Map()
    await loadDailyInstances()
  })

  nextBtn.addEventListener('click', async () => {
    const d = new Date(currentDate + 'T00:00:00')
    d.setDate(d.getDate() + 1)
    currentDate = d.toISOString().slice(0, 10)
    datePicker.value = currentDate
    pendingChanges = new Map()
    await loadDailyInstances()
  })

  todayBtn.addEventListener('click', async () => {
    currentDate = todayStr()
    datePicker.value = currentDate
    pendingChanges = new Map()
    await loadDailyInstances()
  })
}

function setupFilterButtons() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLElement
      currentFilter = target.dataset.filter as FilterType
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'))
      target.classList.add('active')
      renderInstances()
    })
  })
}

function setupSaveButton() {
  document.getElementById('save-day-btn')!.addEventListener('click', async () => {
    const statusEl = document.getElementById('save-status')!
    if (pendingChanges.size === 0) {
      statusEl.textContent = 'No changes to save.'
      statusEl.className = 'save-status info'
      return
    }
    try {
      const updates = Array.from(pendingChanges.entries()).map(([instanceId, status]) => ({
        instanceId,
        status,
      }))
      await api.daily.saveDay(currentDate, updates)
      pendingChanges = new Map()
      statusEl.textContent = `Saved ${updates.length} change${updates.length !== 1 ? 's' : ''}!`
      statusEl.className = 'save-status success'
      await loadDailyInstances()
    } catch (err: unknown) {
      statusEl.textContent = err instanceof Error ? err.message : 'Save failed'
      statusEl.className = 'save-status error'
    }
  })
}

async function loadDailyInstances() {
  const container = document.getElementById('daily-instances')
  if (!container) return

  container.innerHTML = '<div class="loading">Loading tasks...</div>'
  try {
    instances = await api.daily.get(currentDate)
    renderInstances()
  } catch {
    container.innerHTML = '<div class="error-msg">Failed to load daily tasks.</div>'
  }
}

function renderInstances() {
  const container = document.getElementById('daily-instances')
  if (!container) return

  const filtered = currentFilter === 'ALL'
    ? instances
    : instances.filter(i => i.status === currentFilter)

  if (filtered.length === 0) {
    const msg = instances.length === 0
      ? 'No tasks scheduled for this day.'
      : `No tasks with status "${currentFilter}".`
    container.innerHTML = `<p class="empty-state">${msg}</p>`
    return
  }

  const summary = buildSummary()

  container.innerHTML = `
    <div class="daily-summary">${summary}</div>
    <table class="data-table">
      <thead>
        <tr>
          <th>Task</th>
          <th>Frequency</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.map(instance => {
          const current = (pendingChanges.get(instance.id) ?? instance.status) as string
          return `
            <tr class="status-row status-${current.toLowerCase()}">
              <td>${escapeHtml(instance.taskName)}</td>
              <td><span class="badge badge-${instance.frequency.toLowerCase()}">${instance.frequency}</span></td>
              <td>
                <select class="status-select" data-instance-id="${instance.id}">
                  ${statusOptions(current)}
                </select>
              </td>
            </tr>
          `
        }).join('')}
      </tbody>
    </table>
  `

  container.querySelectorAll('.status-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const target = e.currentTarget as HTMLSelectElement
      const instanceId = Number(target.dataset.instanceId)
      const newStatus = target.value
      pendingChanges.set(instanceId, newStatus)
      const row = target.closest('tr')!
      row.className = `status-row status-${newStatus.toLowerCase()}`
    })
  })
}

function buildSummary(): string {
  const done = instances.filter(i => i.status === 'DONE').length
  const inProgress = instances.filter(i => i.status === 'IN_PROGRESS').length
  const pending = instances.filter(i => i.status === 'PENDING').length
  const na = instances.filter(i => i.status === 'NA').length
  return `
    <div class="summary-chips">
      <span class="chip chip-done">${done} Done</span>
      <span class="chip chip-progress">${inProgress} In Progress</span>
      <span class="chip chip-pending">${pending} Pending</span>
      <span class="chip chip-na">${na} N/A</span>
    </div>
  `
}

function statusOptions(current: string): string {
  const options = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'DONE', label: 'Done' },
    { value: 'NA', label: 'N/A' },
  ]
  return options
    .map(o => `<option value="${o.value}"${o.value === current ? ' selected' : ''}>${o.label}</option>`)
    .join('')
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
