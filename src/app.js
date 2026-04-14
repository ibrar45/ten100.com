// Step 00: Import Express framework.
const express = require('express');
const helmet = require('helmet');
const { ZodError } = require('zod');
// Step 01: Import auth router module.
const authRoutes = require('./modules/auth/auth.routes');
const propertyRoutes = require('./modules/property/property.routes');
const hostelRoutes = require('./modules/hostels/hostel.routes');
const chatRoutes = require('./modules/chats/chat.routes');
const rentalRoutes = require('./modules/rentals/rental.routes');
const errorMiddleware = require('./middleware/error.middleware');
const requestLogger = require('./middleware/request-logger.middleware');
const propertyService = require('./services/property.service');
const { listPublicQuerySchema } = require('./validatons/property.validation');
const { sendSuccess } = require('./utils/api-response.util');
// Step 02: Create Express app instance.
const app = express();
const path = require('path');
const cors = require('cors');

app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
// Step 03: Enable JSON body parsing for incoming requests.
app.use(express.json());
app.use(requestLogger);

// Simple test UI (same origin as API — no CORS needed). Open http://localhost:<PORT>/
app.use(express.static(path.join(__dirname, '..', 'public')));

// Step 04: Add health endpoint for quick server check.
app.get('/api/v1/health', (req, res) => {
  return sendSuccess(res, {
    message: 'Service healthy',
    data: { service: 'ten100', uptimeSeconds: Math.floor(process.uptime()) },
  });
});

// Step 05: Mount auth routes under /api/v1/auth.
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/properties', propertyRoutes);
app.use('/api/v1/hostels', hostelRoutes);
app.use('/api/v1/chats', chatRoutes);
app.use('/api/v1', rentalRoutes);

app.get('/api/v1/listings', async (req, res, next) => {
  try {
    const query = listPublicQuerySchema.parse(req.query);
    const data = await propertyService.listPublicProperties(query);
    return sendSuccess(res, { message: 'Listings retrieved', data });
  } catch (err) {
    if (err instanceof ZodError) {
      const validationError = new Error('Validation failed');
      validationError.statusCode = 400;
      validationError.details = err.issues.map((item) => ({
        field: item.path.join('.'),
        message: item.message,
      }));
      return next(validationError);
    }
    return next(err);
  }
});

app.use(errorMiddleware);

// Step 06: Export app for server bootstrap.
module.exports = app;