const { createApp } = require('./src/app');
const { createStore } = require('./src/store');

// 5001 instead of 5000 because macOS uses port 5000 for AirPlay
const PORT = process.env.PORT || 5001;

async function start() {
  const store = createStore();
  await store.init();

  const app = createApp(store);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AppTrack API running on port ${PORT} (storage: ${store.kind})`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
