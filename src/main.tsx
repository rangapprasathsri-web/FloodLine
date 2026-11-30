import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register cache-first offline Service Worker (public/sw.js)
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('[FloodLine] Service worker registration skipped:', error);
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
