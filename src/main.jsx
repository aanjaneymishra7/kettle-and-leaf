import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { StoreProvider } from './lib/store.jsx';
import App from './App.jsx';
import './styles.css';

// basename: on GitHub Pages the site lives under /<repo>/ (vite's BASE_URL). Deep links work because the build copies
// index.html to 404.html, which Pages serves for any unknown path.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <StoreProvider><App /></StoreProvider>
    </BrowserRouter>
  </StrictMode>
);
