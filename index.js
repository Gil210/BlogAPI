require('dotenv').config();
const express = require('express');
const swaggerSpec = require('./Config/swagger');
const cors = require('cors');
const connectDB = require('./Config/db');
const postRoutes = require('./Routes/postRoutes');
const authRoutes = require('./Routes/authRoutes');
const commentRoutes = require('./Routes/commentRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB().catch((err) => {
  console.error('MongoDB connection error:', err.message);
});

// Homepage route
app.get('/', (req, res) => {
  res.send('Welcome to the Blog API');
});

// Blog Post CRUD Routes
app.use('/api/posts', postRoutes);
app.use('/api/posts/:postId/comments', commentRoutes);

// Authentication Routes
app.use('/api/auth', authRoutes);

// Serve raw OpenAPI spec JSON
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Render Swagger UI HTML
app.get('/api-docs', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Blog API Docs</title>
        <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
      </head>
      <body>
        <div id="swagger-ui"></div>
        <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
        <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
        <script>
          window.onload = () => {
            window.ui = SwaggerUIBundle({
              url: '/api-docs.json',
              dom_id: '#swagger-ui',
              presets: [
                SwaggerUIBundle.presets.apis,
                SwaggerUIStandalonePreset
              ],
              layout: 'StandaloneLayout'
            });
          };
        </script>
      </body>
    </html>
  `);
});

const PORT = process.env.PORT || 2500;
app.listen(PORT, () => {
  console.log(`Blog API is running on http://localhost:${PORT}`);
});

module.exports = app;