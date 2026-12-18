import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
(window as { __OMRAN_MOUNTED__?: boolean }).__OMRAN_MOUNTED__ = true;
