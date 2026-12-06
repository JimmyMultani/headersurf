import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/assets/tailwind.css';
import App from '@/components/App';

const root = document.getElementById('root');
if (!root) throw new Error('Popup root element is missing');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
