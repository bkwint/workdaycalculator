import { createApp } from './app.js';
import type { Credentials } from './middleware/basicAuth.js';

const { CONFIG_USERNAME, CONFIG_PASSWORD, CONFIG_DIR, CACHE_DIR, PORT = '8181' } = process.env;

const port = Number(PORT);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error(`PORT must be a valid port number, got "${PORT}"`);
}

const credentials: Credentials | undefined = CONFIG_USERNAME && CONFIG_PASSWORD
  ? { username: CONFIG_USERNAME, password: CONFIG_PASSWORD }
  : undefined;

if (!credentials) {
  console.warn('CONFIG_USERNAME / CONFIG_PASSWORD not set: PUT /v1/:ref/config is disabled');
}

const app = createApp({ configDir: CONFIG_DIR, cacheDir: CACHE_DIR, credentials });

// start the application
app.listen(port, (): void => {
  console.log(`listening for requests on port ${port}`);
});
