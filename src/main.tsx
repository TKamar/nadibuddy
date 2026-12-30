import '@fontsource/karantina/hebrew-700.css'
import '@fontsource/karantina/latin-700.css'
import '@fontsource-variable/rubik/wght.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
