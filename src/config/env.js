// Step 00: Load .env file values into process.env.
require('dotenv').config();

// Step 01: Build centralized environment config object.
const env = {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGODB_URI || '',
    jwtSecret: process.env.JWT_SECRET || '',
};

// Step 02: Validate required env values.
if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not set');
}
if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not set');
}

// Step 03: Export env object for use in app/server/services.
module.exports = env;