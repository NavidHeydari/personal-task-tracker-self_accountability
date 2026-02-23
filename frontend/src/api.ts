const BASE = '/api'

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const options: RequestInit = {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  }
  if (body !== undefined) {
    options.body = JSON.stringify(body)
  }
  const res = await fetch(`${BASE}${path}`, options)
  if (res.status === 401) {
    window.location.hash = '#/login'
    throw new Error('Unauthorized')
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || 'Request failed')
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  auth: {
    register: (username: string, password: string) =>
      request<{ username: string; id: number }>('POST', '/auth/register', { username, password }),
    login: (username: string, password: string) =>
      request<{ username: string; id: number }>('POST', '/auth/login', { username, password }),
    logout: () => request<{ message: string }>('POST', '/auth/logout'),
    me: () => request<{ username: string; id: number }>('GET', '/auth/me'),
  },
  tasks: {
    list: () => request<Task[]>('GET', '/tasks'),
    create: (name: string, frequency: string) =>
      request<Task>('POST', '/tasks', { name, frequency }),
    delete: (id: number) => request<{ message: string }>('DELETE', `/tasks/${id}`),
  },
  daily: {
    get: (date: string) => request<TaskInstance[]>('GET', `/daily/${date}`),
    updateInstance: (id: number, status: string) =>
      request<TaskInstance>('PUT', `/daily/instances/${id}`, { status }),
    saveDay: (date: string, updates: { instanceId: number; status: string }[]) =>
      request<{ message: string; count: number }>('POST', `/daily/${date}/save`, updates),
  },
  reports: {
    get: (from: string, to: string) =>
      request<DailyReport[]>('GET', `/reports?from=${from}&to=${to}`),
  },
}

export interface Task {
  id: number
  name: string
  frequency: 'DAILY' | 'HOURLY' | 'WEEKLY' | 'MONTHLY'
  active: boolean
  weekDay?: number
  monthDay?: number
  createdAt: string
}

export interface TaskInstance {
  id: number
  taskId: number
  taskName: string
  frequency: 'DAILY' | 'HOURLY' | 'WEEKLY' | 'MONTHLY'
  date: string
  status: 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'NA'
  updatedAt: string
}

export interface DailyReport {
  date: string
  totalDone: number
  totalUndone: number
  doneNames: string[]
  undoneNames: string[]
}
