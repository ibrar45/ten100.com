// Step 00: Import app instance.
const app = require('./app');
// Step 01: Import DB connector.
const connectDB = require('./config/db');
// Step 02: Import env config (port, etc.).
const env = require('./config/env');

// Step 03: Start server only after DB is connected.
async function startServer() {
    try {
        // Step 04: Connect MongoDB first.
        await connectDB();
        // Step 05: Start HTTP server.
        app.listen(env.port, () => {
            console.log(`Server is running on port ${env.port}`);
        });
    } catch (error) {
        // Step 06: Log startup failure and exit.
        console.error('Failed to start server', error.message);
        process.exit(1);
    }
}

// Step 07: Execute startup.
startServer();