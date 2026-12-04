const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Blog API (Users & Authors)',
      version: '1.0.0',
      description: 'Blog API for authentication, role-based access, and CRUD operations with Cloudinary uploads.'
    },
    servers: [
      {
        url:'https://blog-api-41w6.onrender.com',
        description: 'Main Server',
      },
      {
        url: 'http://localhost:2500',
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Post: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '6744a1b2c3d4e5f6a7b8c9d0' },
            title: { type: 'string', example: 'The World Around Us' },
            content: { type: 'string', example: 'Notes on current challenges and practical responses.' },
            author: { type: 'string', example: 'Ada Author' },
            authorId: { type: 'string', example: '67449f00c3d4e5f6a7b8c9a1' },
            image: {
              type: 'object',
              properties: {
                url: { type: 'string', example: 'https://res.cloudinary.com/.../image/upload/v1/post.jpg' },
                publicId: { type: 'string', example: 'blog_posts/abc123xyz' },
              },
            },
            images: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  url: { type: 'string', example: 'https://res.cloudinary.com/.../image/upload/v1/post.jpg' },
                  publicId: { type: 'string', example: 'blog_posts/abc123xyz' },
                },
              },
            },
            coverImages: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  url: { type: 'string', example: 'https://res.cloudinary.com/.../image/upload/v1/post.jpg' },
                  publicId: { type: 'string', example: 'blog_posts/abc123xyz' },
                },
              },
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  },
  apis: ['./Routes/*.js', './routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;