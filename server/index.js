const app = require('./app');
const connectDatabase = require('./database/db');
const { startReminderScheduler } = require('./services/reminderScheduler');

const PORT = process.env.PORT || 4000;

connectDatabase().then(() => {
  startReminderScheduler();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
