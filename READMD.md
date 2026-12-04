# Blog REST API

A modular Node.js, Express, and MongoDB REST API powering a role-based blogging platform. Built with JWT authentication, invite-gated author onboarding, post ownership enforcement, Cloudinary image management, and interactive Swagger (OpenAPI 3.0) documentation.

---

## Features

- **Authentication & Role-Based Access Control (RBAC):**
  - JWT authentication (`1d` token lifetime) with `protect` and `authorizeRoles` middleware.
  - Supports `user` (reader) and `author` roles.
  - Author registration gated server-side via `AUTHOR_INVITE_CODE`.
  - Account registration only accepts email addresses ending in `@example.com`, `@gmail.com`, or `@yahoo.com`.
- **Account & Profile Management:**
  - View authenticated user profile (`GET /api/auth/me`).
  - Update name and/or email with uniqueness validation (`PATCH /api/auth/profile`); updated email addresses must use `@example.com`, `@gmail.com`, or `@yahoo.com`.
  - Update password after verifying current credentials (`PATCH /api/auth/password`).
  - Delete account with automatic cleanup of owned posts and Cloudinary assets (`DELETE /api/auth/me`).
- **Blog Post CRUD & Ownership Protection:**
  - Public read access for all posts and single-post lookups.
  - Authors can create posts and edit/delete **only** posts they own (`authorId` verification).
- **Post Comments:**
  - Public comment retrieval for a post.
  - JWT-authenticated comment creation with input sanitization and rate limiting.
  - Comment authors, post authors, and admins can delete comments.
- **Cloudinary Image Lifecycle:**
  - Upload up to 10 cover images per post using repeated `coverImages` fields in multipart form data (5MB per image); `images` and the legacy single `image` field are also supported.
  - Updating a post supports text-only edits (preserving existing cover images), replacing the cover image set (destroying old Cloudinary assets), or removing images explicitly via `removeImage: true`.
- **Interactive API Documentation:**
  - Full OpenAPI 3.0 specification served via Swagger UI at `/api-docs`.

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB, Mongoose
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS
- **Media Storage:** Cloudinary, Multer
- **API Documentation:** `swagger-ui-express`, `swagger-jsdoc`

---

## Project Structure

```text
├── config/
│   ├── cloudinary.js       # Cloudinary SDK configuration
│   ├── db.js               # MongoDB connection setup
│   └── swagger.js          # OpenAPI 3.0 / Swagger configuration
├── Controller/
│   ├── authController.js   # Register, login, profile, password, and account deletion
│   └── postController.js   # Post CRUD, ownership checks, and Cloudinary asset handling
├── Middleware/
│   ├── authMiddleware.js   # JWT verification (protect) and role authorization
│   └── upload.js           # Multer memory upload configuration
├── Model/
│   ├── postModel.js        # Blog post schema
│   └── userModel.js        # User schema with password hashing hooks
├── Routes/
│   ├── authRoutes.js       # /api/auth routes + @openapi annotations
│   └── postRoutes.js       # /api/posts routes + @openapi annotations
├── .env.example            # Environment variable template
├── .gitignore
├── package.json
└── server.js               # Express entry point