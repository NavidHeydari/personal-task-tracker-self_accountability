import { api } from './api'
import { navigate } from './router'

let currentUser: { username: string; id: number } | null = null

export function getUser() {
  return currentUser
}

export function setUser(user: { username: string; id: number } | null) {
  currentUser = user
  const header = document.getElementById('app-header')!
  header.style.display = user ? 'block' : 'none'
}

export async function checkAuth(): Promise<boolean> {
  try {
    const user = await api.auth.me()
    setUser(user)
    return true
  } catch {
    setUser(null)
    return false
  }
}

export function renderLoginPage() {
  const app = document.getElementById('app')!
  app.innerHTML = `
    <div class="auth-container">
      <div class="auth-card">
        <h1>Task Tracker</h1>
        <p class="auth-subtitle">Your personal accountability companion</p>
        <form id="login-form">
          <div class="form-group">
            <label for="username">Username</label>
            <input type="text" id="username" autocomplete="username" required minlength="3" />
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" autocomplete="current-password" required minlength="6" />
          </div>
          <div id="auth-error" class="error-msg" style="display:none"></div>
          <button type="submit" class="btn btn-primary btn-full">Log In</button>
        </form>
        <p class="auth-switch">No account? <a href="#/register">Register</a></p>
      </div>
    </div>
  `
  document.getElementById('login-form')!.addEventListener('submit', async (e) => {
    e.preventDefault()
    const username = (document.getElementById('username') as HTMLInputElement).value.trim()
    const password = (document.getElementById('password') as HTMLInputElement).value
    const errorDiv = document.getElementById('auth-error')!
    errorDiv.style.display = 'none'
    try {
      const user = await api.auth.login(username, password)
      setUser(user)
      navigate('#/daily')
    } catch (err: unknown) {
      errorDiv.textContent = err instanceof Error ? err.message : 'Login failed'
      errorDiv.style.display = 'block'
    }
  })
}

export function renderRegisterPage() {
  const app = document.getElementById('app')!
  app.innerHTML = `
    <div class="auth-container">
      <div class="auth-card">
        <h1>Create Account</h1>
        <p class="auth-subtitle">Start tracking your daily tasks</p>
        <form id="register-form">
          <div class="form-group">
            <label for="username">Username</label>
            <input type="text" id="username" autocomplete="username" required minlength="3" maxlength="50" />
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" autocomplete="new-password" required minlength="6" />
          </div>
          <div id="auth-error" class="error-msg" style="display:none"></div>
          <button type="submit" class="btn btn-primary btn-full">Create Account</button>
        </form>
        <p class="auth-switch">Already have an account? <a href="#/login">Log In</a></p>
      </div>
    </div>
  `
  document.getElementById('register-form')!.addEventListener('submit', async (e) => {
    e.preventDefault()
    const username = (document.getElementById('username') as HTMLInputElement).value.trim()
    const password = (document.getElementById('password') as HTMLInputElement).value
    const errorDiv = document.getElementById('auth-error')!
    errorDiv.style.display = 'none'
    try {
      const user = await api.auth.register(username, password)
      setUser(user)
      navigate('#/daily')
    } catch (err: unknown) {
      errorDiv.textContent = err instanceof Error ? err.message : 'Registration failed'
      errorDiv.style.display = 'block'
    }
  })
}
