// Step 00: Import mongoose ODM.
const mongoose = require('mongoose');
// Step 01: Import environment config.
const env = require('./env');

// Step 02: Connect to MongoDB u    sing configured URI.
async function connectDB() {
    await mongoose.connect(env.mongoUri);
    console.log('Connected to MongoDB');
}

// Step 03: Export DB connector function.
module.exports = connectDB;
