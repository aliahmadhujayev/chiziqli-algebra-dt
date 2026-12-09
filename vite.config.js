import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function localApiDevPlugin() {
  return {
    name: 'local-teacher-auth-dev',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      Object.assign(process.env, env);

      server.middlewares.use('/api/teacher-auth', async (req, res) => {
        try {
          const chunks = [];
          for await (const chunk of req) {
            chunks.push(chunk);
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          req.body = rawBody || '{}';

          const { default: handler } = await import('./api/teacher-auth.js');
          const wrappedRes = {
            statusCode: 200,
            setHeader(k, v) {
              res.setHeader(k, v);
            },
            status(code) {
              this.statusCode = code;
              res.statusCode = code;
              return this;
            },
            json(payload) {
              if (!res.headersSent) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
              }
              res.end(JSON.stringify(payload));
              return this;
            },
            end(data) {
              res.end(data);
              return this;
            },
          };
          await handler(req, wrappedRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, error: err?.message || 'Dev API error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiDevPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('/react/') || id.includes('\\react\\') || id.includes('/react-dom/') || id.includes('\\react-dom\\') || id.includes('scheduler')) {
              return 'react-vendor';
            }
            if (id.includes('katex')) {
              return 'katex-vendor';
            }
            if (id.includes('lucide-react')) {
              return 'icons-vendor';
            }
            if (id.includes('@supabase')) {
              return 'supabase-vendor';
            }
            if (id.includes('three')) {
              return 'three-vendor';
            }
          }
          return undefined;
        },
      },
    },
  },
});
