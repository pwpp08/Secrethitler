import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/germania-one/400.css';
import '@fontsource/unifrakturmaguntia/400.css';
import '@fontsource/jost/500.css';
import '@fontsource/jost/600.css';
import '@fontsource/jost/700.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import './styles.css';
import { App } from './ui/App.tsx';
import { ArtSheet } from './ui/ArtSheet.tsx';

const showArt = new URLSearchParams(location.search).has('art');

createRoot(document.getElementById('root')!).render(<StrictMode>{showArt ? <ArtSheet /> : <App />}</StrictMode>);
