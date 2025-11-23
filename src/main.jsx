import React from 'react'
import ReactDOM from 'react-dom/client'
import GoogleMapsProvider from "./providers/GoogleMapsProvider.jsx";
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleMapsProvider>
      <App />
    </GoogleMapsProvider>
  </React.StrictMode>,
)
