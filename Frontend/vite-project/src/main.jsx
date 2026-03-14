import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from "@react-oauth/google"
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider clientId="509489864840-k8npl654p2hb19ithncjhiujqjomp5sl.apps.googleusercontent.com">
      <App />
  </GoogleOAuthProvider>
)