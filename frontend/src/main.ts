import { initRouter, register, navigate } from './router'
import { checkAuth, renderLoginPage, renderRegisterPage, setUser } from './auth'
import { api } from './api'
import { renderTasksPage } from './pages/tasks'
import { renderDailyPage } from './pages/daily'
import { renderReportPage } from './pages/report'

async function guardedRoute(renderer: () => void | Promise<void>) {
  const authed = await checkAuth()
  if (!authed) {
    navigate('#/login')
    return
  }
  await renderer()
}

register('#/login', renderLoginPage)
register('#/register', renderRegisterPage)
register('#/tasks', () => guardedRoute(renderTasksPage))
register('#/daily', () => guardedRoute(renderDailyPage))
register('#/report', () => guardedRoute(renderReportPage))
register('#/404', () => {
  document.getElementById('app')!.innerHTML = '<div class="not-found"><h2>Page not found</h2><a href="#/daily">Go home</a></div>'
})

document.getElementById('logout-btn')!.addEventListener('click', async () => {
  await api.auth.logout()
  setUser(null)
  navigate('#/login')
})

initRouter()
