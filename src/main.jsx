import { createRoot } from 'react-dom/client';
import { initFx } from './fx.js';
import App from './App.jsx';
import './styles/tokens.css';

initFx();
createRoot(document.getElementById('root')).render(<App />);
