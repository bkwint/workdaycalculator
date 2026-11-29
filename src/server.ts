import { createApp } from './app.js';

const { CONFIG_USERNAME, CONFIG_PASSWORD } = process.env;
const port = Number(process.env.PORT ?? 8181);

const credentials = CONFIG_USERNAME && CONFIG_PASSWORD
  ? { username: CONFIG_USERNAME, password: CONFIG_PASSWORD }
  : undefined;

if (!credentials) {
  console.warn('CONFIG_USERNAME / CONFIG_PASSWORD not set: PUT /v1/:ref/config is disabled');
}

const app = createApp({
  configDir: process.env.CONFIG_DIR,
  cacheDir: process.env.CACHE_DIR,
  credentials,
});

// start the application
app.listen(port, (): void => {
  console.log(`listening for requests on port ${port}`);
});
