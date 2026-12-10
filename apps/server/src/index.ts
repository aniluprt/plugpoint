import app from './app';
import { env } from './config/env';
import db from './config/db';

// Quick DB connectivity test
try {
  db.prepare('SELECT 1').get();
  console.log(' Connected to SQLite Database');
} catch (error) {
  console.error(' Database connection failed', error);
  process.exit(1);
}

app.listen(env.PORT, () => {
  console.log(` PlugPoint API running on http://localhost:${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});