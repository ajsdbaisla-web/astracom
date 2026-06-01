// Central API configuration — reads from Vite env for production deployment.
// In development: defaults to http://localhost:8000
// In production:  set VITE_API_URL in Vercel env vars to your Render backend URL

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default API_URL
