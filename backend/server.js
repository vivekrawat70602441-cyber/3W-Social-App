import 'dotenv/config';

import app from './app.js';
import connectDB from './config/db.js';
import dns from 'node:dns';

// Fix MongoDB Atlas DNS SRV lookup issue by setting custom DNS servers
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});