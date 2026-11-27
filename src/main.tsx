import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/limelight/400.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './styles.css';
import { App } from './ui/App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
