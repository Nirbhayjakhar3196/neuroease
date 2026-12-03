import { createRoot } from 'react-dom/client';
import App from '../src/toolbox/App';

export default defineContentScript({
  matches: ['<all_urls>'],

  main() {
    const HOST_ID = 'neuroease-host';

    if (document.getElementById(HOST_ID)) return;

    const host = document.createElement('div');
    host.id = HOST_ID;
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

    const root = createRoot(mountPoint);
    root.render(<App host={host} />);
  },
});
