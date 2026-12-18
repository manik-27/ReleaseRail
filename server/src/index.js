import dotenv from 'dotenv';
dotenv.config();

const { default: config } = await import('./config/index.js');
const { default: connectDB } = await import('./config/db.js');
const { default: app } = await import('./app.js');

await connectDB();

const server = app.listen(config.PORT, () => {
  console.log(`ReleaseRail API running on port ${config.PORT}`);
});

const shutdown = async () => {
  server.close();
  const mongoose = await import('mongoose');
  await mongoose.default.connection.close();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
