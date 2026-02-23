type PageRenderer = () => void | Promise<void>

const routes: Record<string, PageRenderer> = {}
let currentCleanup: (() => void) | null = null

export function register(hash: string, renderer: PageRenderer): void {
  routes[hash] = renderer
}

export function navigate(hash: string): void {
  window.location.hash = hash
}

export function initRouter(): void {
  const handle = async () => {
    if (currentCleanup) {
      currentCleanup()
      currentCleanup = null
    }
    const hash = window.location.hash || '#/login'
    const route = routes[hash] ?? routes['#/404']
    if (route) {
      await route()
    }
  }

  window.addEventListener('hashchange', handle)
  handle()
}

export function setCleanup(fn: () => void): void {
  currentCleanup = fn
}
