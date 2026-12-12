import 'dotenv/config';
import { openDatabase } from './db.js';
import { createApp } from './app.js';

// Starts the HTTP server using the configured port and SQLite database file.
function startServer() {
  const port = Number(process.env.PORT) || 5000;
  const db = openDatabase(process.env.DB_PATH);
  const app = createApp(db);

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
