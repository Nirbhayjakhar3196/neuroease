
import { createRoot } from 'react-dom/client';
import App from '../src/toolbox/App';

export default defineContentScript({
  matches: ['<all_urls>'],

  main() {
    const HOST_ID = 'neuroease-host';

    if (document.getElementById(HOST_ID)) return;

    const host = document.createElement('div');
    host.id = HOST_ID;

    host.style.position = 'fixed';
    host.style.left = `${Math.max(16, window.innerWidth - 78)}px`;
    host.style.top = `${Math.max(16, window.innerHeight - 78)}px`;
    host.style.zIndex = '2147483647';

    const shadow = host.attachShadow({ mode: 'open' });
    const mountPoint = document.createElement('div');

    shadow.appendChild(mountPoint);
    document.documentElement.appendChild(host);

    const root = createRoot(mountPoint);
    root.render(<App host={host} />);
  },
});
