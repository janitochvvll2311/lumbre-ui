import { defineConfig } from 'vite';

const allowedHosts = ['lumbre.kolibsoftware.com', '.kolibsoftware.com'];

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5179,
    strictPort: true,
    allowedHosts,
  },
  preview: {
    host: '0.0.0.0',
    port: 5179,
    strictPort: true,
    allowedHosts,
  },
});
