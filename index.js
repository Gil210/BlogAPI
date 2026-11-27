require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./Config/swagger');
const cors = require('cors');
const connectDB = require('./Config/db');
const postRoutes = require('./Routes/postRoutes');
const authRoutes = require('./Routes/authRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Ensure database connection is initialized
connectDB().catch((err) => {
  console.error('MongoDB connection error:', err.message);
});

// Homepage route
app.get('/', (req, res) => {
  res.send('Welcome to the Blog API');
});

// Blog Post CRUD Routes
app.use('/api/posts', postRoutes);

// Authentication Routes
app.use('/api/auth', authRoutes);

// Swagger Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Start HTTP server only outside Vercel serverless
if (process.env.VERCEL !== '1') {
  const PORT = process.env.PORT || 2500;
  app.listen(PORT, () => {
    console.log(`Blog API is running on http://localhost:${PORT}`);
  });
}

module.exports = app;