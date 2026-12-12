// Optional local docs preview with private, working Pressroom enrolments.
// Production downloads run server.mjs directly, without Astro or the docs.
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createSchool } from '../examples/website/pressroom/server.mjs';

const docs = new URL('../apps/docs/', import.meta.url);
const require = createRequire(new URL('package.json', docs));
const { preview } = await import(pathToFileURL(require.resolve('astro')).href);
const host = '127.0.0.1';
const folder = process.env.PRESSROOM_DATA || fileURLToPath(new URL('../.cache/pressroom/enrolments/', import.meta.url));
const school = createSchool({ root: fileURLToPath(new URL('dist/website/pressroom/', docs)), folder });
school.listen(0, host);
await once(school, 'listening');
try {
  const app = await preview({
    root: fileURLToPath(docs),
    server: { host, port: Number(process.argv[2] || 4387) },
    vite: {
      preview: {
        strictPort: true,
        proxy: {
          '^/website/pressroom/(join/|request/|enrolments)(\\?.*)?$': {
            target: 'http://' + host + ':' + school.address().port,
            rewrite: (url) => url.slice('/website/pressroom'.length)
          }
        }
      }
    }
  });
  console.log('Registration-enabled preview on port', app.port);
} catch (error) {
  school.close();
  throw error;
}
