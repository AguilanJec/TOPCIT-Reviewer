import { defineConfig } from 'vite';

const sandboxPolicy = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval' blob:; connect-src 'self'; worker-src blob:; frame-ancestors 'self'";

function runtimeHeaders(server) {
  server.middlewares.use((req, res, next) => {
    const path = req.url?.split('?')[0];
    if (path?.startsWith('/runtime/')) res.setHeader('Access-Control-Allow-Origin', '*');
    if (path === '/python-sandbox.html') res.setHeader('Content-Security-Policy', sandboxPolicy);
    next();
  });
}

export default defineConfig({
  plugins: [{ name: 'runtime-headers', configureServer: runtimeHeaders, configurePreviewServer: runtimeHeaders }],
  worker: { format: 'es' }
});
