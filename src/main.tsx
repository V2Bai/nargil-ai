import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/vazirmatn';
import { App } from './app.tsx';
import './style.css';
import './theme.css';

const target = document.getElementById('root');
if (!target) throw new Error('Nargil app container is missing');
createRoot(target).render(<StrictMode><App /></StrictMode>);
