import { api, DailyReport } from '../api'

export async function renderReportPage() {
  const today = new Date().toISOString().slice(0, 10)
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  const app = document.getElementById('app')!
  app.innerHTML = `
    <div class="page-container">
      <h2>Report</h2>
      <div class="card">
        <div class="report-controls">
          <div class="form-group">
            <label for="report-from">From</label>
            <input type="date" id="report-from" value="${weekAgo}" />
          </div>
          <div class="form-group">
            <label for="report-to">To</label>
            <input type="date" id="report-to" value="${today}" />
          </div>
          <button class="btn btn-primary" id="load-report-btn">Load Report</button>
        </div>
        <div id="report-error" class="error-msg" style="display:none"></div>
      </div>
      <div class="card">
        <div id="report-content">
          <p class="empty-state">Select a date range and click "Load Report".</p>
        </div>
      </div>
    </div>
  `

  document.getElementById('load-report-btn')!.addEventListener('click', async () => {
    const from = (document.getElementById('report-from') as HTMLInputElement).value
    const to = (document.getElementById('report-to') as HTMLInputElement).value
    const errorDiv = document.getElementById('report-error')!
    errorDiv.style.display = 'none'

    if (!from || !to) {
      errorDiv.textContent = 'Please select both dates.'
      errorDiv.style.display = 'block'
      return
    }
    if (from > to) {
      errorDiv.textContent = '"From" date must be before "To" date.'
      errorDiv.style.display = 'block'
      return
    }

    const content = document.getElementById('report-content')!
    content.innerHTML = '<div class="loading">Loading report...</div>'

    try {
      const report = await api.reports.get(from, to)
      renderReport(report, content)
    } catch (err: unknown) {
      content.innerHTML = ''
      errorDiv.textContent = err instanceof Error ? err.message : 'Failed to load report'
      errorDiv.style.display = 'block'
    }
  })
}

function renderReport(report: DailyReport[], container: HTMLElement) {
  if (report.length === 0) {
    container.innerHTML = '<p class="empty-state">No data found for this date range.</p>'
    return
  }

  const totalDone = report.reduce((s, r) => s + r.totalDone, 0)
  const totalUndone = report.reduce((s, r) => s + r.totalUndone, 0)
  const totalTasks = totalDone + totalUndone
  const pct = totalTasks > 0 ? Math.round((totalDone / totalTasks) * 100) : 0

  container.innerHTML = `
    <div class="report-summary">
      <div class="report-stat">
        <span class="stat-num stat-done">${totalDone}</span>
        <span class="stat-label">Total Done</span>
      </div>
      <div class="report-stat">
        <span class="stat-num stat-undone">${totalUndone}</span>
        <span class="stat-label">Total Undone</span>
      </div>
      <div class="report-stat">
        <span class="stat-num">${pct}%</span>
        <span class="stat-label">Completion Rate</span>
      </div>
    </div>
    <div class="progress-bar-container">
      <div class="progress-bar" style="width:${pct}%"></div>
    </div>
    <table class="data-table report-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Done</th>
          <th>Undone</th>
          <th>Done Tasks</th>
          <th>Undone Tasks</th>
        </tr>
      </thead>
      <tbody>
        ${report.map(row => `
          <tr>
            <td>${formatDate(row.date)}</td>
            <td class="stat-done"><strong>${row.totalDone}</strong></td>
            <td class="stat-undone"><strong>${row.totalUndone}</strong></td>
            <td class="task-names">${row.doneNames.map(n => `<span class="task-chip done">${escapeHtml(n)}</span>`).join('') || '<span class="none">—</span>'}</td>
            <td class="task-names">${row.undoneNames.map(n => `<span class="task-chip undone">${escapeHtml(n)}</span>`).join('') || '<span class="none">—</span>'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `
}

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
