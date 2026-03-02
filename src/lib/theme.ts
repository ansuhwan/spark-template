const LIGHT_THEME_VARS: Record<string, string> = {
  '--background': '#ffffff',
  '--foreground': '#2c3e50',
  '--card': '#ffffff',
  '--card-foreground': '#2c3e50',
  '--popover': '#ffffff',
  '--popover-foreground': '#2c3e50',
  '--primary': '#2c3e50',
  '--primary-foreground': '#ffffff',
  '--secondary': '#f8f9fa',
  '--secondary-foreground': '#2c3e50',
  '--muted': '#f8f9fa',
  '--muted-foreground': '#7f8c8d',
  '--accent': '#3498db',
  '--accent-foreground': '#ffffff',
  '--destructive': '#e74c3c',
  '--border': '#e5e7eb',
  '--input': '#e5e7eb',
  '--ring': '#3498db',
  '--warning': '#f39c12',
  '--warning-foreground': '#ffffff',
  '--success': '#27ae60',
  '--success-foreground': '#ffffff',
}

const DARK_THEME_VARS: Record<string, string> = {
  '--background': '#111827',
  '--foreground': '#f3f4f6',
  '--card': '#1f2937',
  '--card-foreground': '#f9fafb',
  '--popover': '#1f2937',
  '--popover-foreground': '#f9fafb',
  '--primary': '#3498db',
  '--primary-foreground': '#ffffff',
  '--secondary': '#111827',
  '--secondary-foreground': '#e5e7eb',
  '--muted': '#111827',
  '--muted-foreground': '#d1d5db',
  '--accent': '#3498db',
  '--accent-foreground': '#ffffff',
  '--destructive': '#e74c3c',
  '--border': '#2b3448',
  '--input': '#334155',
  '--ring': '#3498db',
  '--warning': '#f39c12',
  '--warning-foreground': '#ffffff',
  '--success': '#27ae60',
  '--success-foreground': '#ffffff',
}

function applyToElement(target: HTMLElement, isDark: boolean, themeVars: Record<string, string>) {
  target.classList.toggle('dark', isDark)
  target.classList.toggle('light', !isDark)
  target.setAttribute('data-theme', isDark ? 'dark' : 'light')

  Object.entries(themeVars).forEach(([key, value]) => {
    target.style.setProperty(key, value)
    target.style.setProperty(`--color-${key.slice(2)}`, value)
  })
}

export function applyThemeMode(isDark: boolean) {
  const themeVars = isDark ? DARK_THEME_VARS : LIGHT_THEME_VARS
  const targets: HTMLElement[] = [
    document.documentElement,
    document.body,
  ]

  const sparkApp = document.getElementById('spark-app')
  if (sparkApp) {
    targets.push(sparkApp)
    sparkApp.classList.toggle('dark-theme', isDark)
  }

  const rootApp = document.getElementById('root')
  if (rootApp) {
    targets.push(rootApp)
  }

  targets.forEach((target) => applyToElement(target, isDark, themeVars))
}
