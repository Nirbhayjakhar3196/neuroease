
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'NeuroEase',
    description:
      'Accessible reading tools, contextual understanding, and ActionMap planning for students.',
    permissions: ['storage'],
    host_permissions: ['https://neuroease-2.onrender.com/*'],
  },
});
