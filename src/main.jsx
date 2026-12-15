import React from 'react'
import ReactDOM from 'react-dom/client'
import globalStyles from './styles/global.css?inline'
import App from './App'

// Apply the original stylesheet before rendering, without a separate CSS request.
const style = document.createElement('style')
style.textContent = globalStyles
document.head.appendChild(style)

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
