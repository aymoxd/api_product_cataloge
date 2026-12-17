const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Import routers
const productRoutes = require('./src/routes/productRoutes');
const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const orderRoutes = require('./src/routes/orderRoutes');

// Import error middlewares
const notFound = require('./src/middlewares/notFound');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();

// Configure CORS with allowed origin
const corsOptions = {
  origin: process.env.CLIENT_URL,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Limit login attempts to prevent brute force
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many login attempts, please try again later' },
});

// Apply security and parsing middlewares (order: cors, express.json, routes, notFound, errorHandler)
app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));
app.use(helmet());

// Apply rate limiter on login route
app.use('/api/v1/auth/login', loginLimiter);

// Route de test
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Connect routers to the API URLs
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/orders', orderRoutes);

app.get('/', (req, res) => {
  res.send('express api + mongodb');
});

// Handle unknown routes and errors
app.use(notFound);
app.use(errorHandler);

module.exports = app;
