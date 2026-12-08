require('dotenv').config();
const app = require('./src/app');
const connectDatabase = require('./config/db');

// Register the shared asynchronous event listener once when the API starts.
require('./listeners/notificationListener');

const port = process.env.PORT || 5000;

connectDatabase()
  .then(() => app.listen(port, () => console.log(`SwiftParcel API running on http://localhost:${port}`)))
  .catch((error) => {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  });
