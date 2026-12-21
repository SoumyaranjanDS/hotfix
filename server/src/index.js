import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedIfEmpty } from './seed/seedPlaceholder.js';
import { initWebPush, startDailyReminderLoop } from './services/pushService.js';

async function main() {
  await connectDB();
  await seedIfEmpty();
  initWebPush();
  startDailyReminderLoop();
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`hotfix API running on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
