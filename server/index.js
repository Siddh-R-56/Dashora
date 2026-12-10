import { randomBytes } from 'node:crypto';
import { createApp } from './app.js';

const adminKey = process.env.DASHORA_ADMIN_KEY || randomBytes(24).toString('base64url');
const port = Number(process.env.API_PORT || 3001);

if (process.env.DASHORA_ADMIN_KEY && adminKey.length < 16) {
  throw new Error('DASHORA_ADMIN_KEY must contain at least 16 characters.');
}

if (!process.env.DASHORA_ADMIN_KEY) {
  console.log(`Local admin access key: ${adminKey}`);
  console.log('Set DASHORA_ADMIN_KEY to keep a stable key between server restarts.');
}

const app = createApp({ adminKey });
app.listen(port, '127.0.0.1', () => {
  console.log(`DASHORA API ready at http://127.0.0.1:${port}`);
});
