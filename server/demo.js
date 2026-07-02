const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const app = require('./app');
const { startReminderScheduler } = require('./services/reminderScheduler');

const PORT = process.env.PORT || 4000;

const startDemoServer = async () => {
  const mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();

  await mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  startReminderScheduler();

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Demo server running on http://localhost:${PORT}`);
    console.log('Using in-memory MongoDB. Data resets when this process stops.');
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.connection.close(true);
      await mongoServer.stop();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startDemoServer().catch((error) => {
  console.error('Failed to start demo server:', error.message);
  process.exit(1);
});
