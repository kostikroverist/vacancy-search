import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import type { CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import { App } from './App'
import './index.css'
import { queryClient } from './queries/queryClient'

const toasterTheme = {
  '--warning-bg': 'var(--normal-bg)',
  '--warning-border': 'var(--normal-border)',
  '--warning-text': 'var(--normal-text)',
} as CSSProperties

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        duration={2500}
        richColors
        style={toasterTheme}
        toastOptions={{ className: 'font-sans' }}
      />
    </QueryClientProvider>
  </StrictMode>,
)
