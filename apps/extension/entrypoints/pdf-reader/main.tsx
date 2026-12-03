import { createRoot } from 'react-dom/client';
import App from '../../src/toolbox/App';
import './style.css';

const host = document.createElement('div');
host.id = 'neuroease-pdf-reader-host';
host.style.all = 'initial';
host.style.position = 'fixed';
host.style.inset = '0';
host.style.width = '0';
host.style.height = '0';
host.style.overflow = 'visible';
host.style.zIndex = '2147483647';

const shadow = host.attachShadow({ mode: 'open' });
const mountPoint = document.createElement('div');
shadow.appendChild(mountPoint);
document.documentElement.appendChild(host);

createRoot(mountPoint).render(
  <App host={host} initialTool="pdf-reader" standaloneReader />,
);
