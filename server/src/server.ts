import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';

const startServer = async (): Promise<void> => {
  await connectDb();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });
};

startServer().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

