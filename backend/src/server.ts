import app from './app';
import { config } from './config';
import { runMigrations } from './database/migrate';
import { closeDb } from './config/database';

runMigrations();

const server = app.listen(config.port, () => {
  console.log(`[Server] NVC E-Commerce API running on port ${config.port} (${config.nodeEnv})`);
});

process.on('SIGTERM', () => {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  server.close(() => {
    closeDb();
    process.exit(0);
  });
});
