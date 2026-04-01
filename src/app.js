// Step 00: Import Express framework.
const express = require('express');
// Step 01: Import auth router module.
const authRoutes = require('./modules/auth/auth.routes');
const propertyRoutes = require('./modules/property/property.routes');
const hostelRoutes = require('./modules/hostels/hostel.routes');
const chatRoutes = require('./modules/chats/chat.routes');
// Step 02: Create Express app instance.
const app = express();

// Step 03: Enable JSON body parsing for incoming requests.
app.use(express.json());

// Step 04: Add health endpoint for quick server check.
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'ten100',
        message: 'Phase B running',
    });
});

// Step 05: Mount auth routes under /api/v1/auth.
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/properties', propertyRoutes);
app.use('/api/v1/hostels', hostelRoutes);
app.use('/api/v1/chats', chatRoutes);

// Step 06: Export app for server bootstrap.
module.exports = app;