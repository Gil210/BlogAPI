require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./Config/swagger');
const cors = require('cors');
const connectDB = require('./Config/db');
const postRoutes = require('./Routes/postRoutes');
const authRoutes = require('./Routes/authRoutes');

const app = express();
const port = process.env.PORT || 2500;

// Middleware
app.use(cors());
app.use(express.json());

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

// Connect to MongoDB & Start Server
connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Blog API is running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
  });