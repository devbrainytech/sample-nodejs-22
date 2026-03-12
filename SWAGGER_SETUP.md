# Swagger Setup Guide - MehndiArtists Backend

Your Swagger setup is now complete! Access the documentation at: **`http://localhost:3000/api/docs`**

## Installation Status ✅

- ✅ `swagger-jsdoc` and `swagger-ui-express` packages added
- ✅ Swagger configuration created at `src/config/swagger.ts`
- ✅ Swagger UI middleware integrated into Express app
- ✅ Bearer token authentication configured

## What You Need to Provide

You need to add **JSDoc comments** with Swagger specifications to your route files. Here's the step-by-step guide:

### Step 1: Add Swagger Comments to Routes

Document each endpoint in your route files using JSDoc blocks. Here's the format:

```typescript
/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User Login
 *     description: Authenticate user with email and password
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Password123!
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                     user:
 *                       type: object
 *       400:
 *         description: Invalid credentials
 *       500:
 *         description: Server error
 */
router.post('/login', AuthController.login.bind(AuthController));
```

### Step 2: Common Swagger Annotations Reference

#### Basic Endpoint Documentation
```typescript
/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all users
 *     description: Retrieve a list of all users
 *     tags:
 *       - Users
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Success
 */
```

#### Protected Routes (with Bearer Token)
```typescript
/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User found
 */
```

#### POST with Request Body
```typescript
/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create new user
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               age:
 *                 type: integer
 *     responses:
 *       201:
 *         description: User created
 */
```

#### Path Parameters
```typescript
/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete user
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID
 *     responses:
 *       204:
 *         description: User deleted
 */
```

### Step 3: Required Information for Each Endpoint

For each API endpoint, provide:

1. **Summary**: Short one-line description
   ```typescript
   summary: "Get user profile"
   ```

2. **Description**: Longer explanation (optional)
   ```typescript
   description: "Retrieve the authenticated user's profile information"
   ```

3. **Tags**: Categorize endpoints
   ```typescript
   tags:
     - Users
   ```

4. **Parameters**: Query, path, or header parameters
   ```typescript
   parameters:
     - in: "path"
       name: "id"
       required: true
       schema:
         type: "string"
   ```

5. **Request Body**: For POST/PUT/PATCH
   ```typescript
   requestBody:
     required: true
     content:
       application/json:
         schema:
           type: object
           properties:
             name:
               type: string
   ```

6. **Responses**: Success and error responses
   ```typescript
   responses:
     200:
       description: "Success"
     400:
       description: "Bad request"
   ```

7. **Security**: For protected routes
   ```typescript
   security:
     - bearerAuth: []
   ```

### Step 4: Default Authentication

All endpoints are protected by default with Bearer token authentication. If an endpoint is public, specify:

```typescript
/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register new user
 *     security: []  // No authentication required
 *     ... rest of documentation
 */
```

## File Structure

Your routes should be organized as:
```
src/
├── modules/
│   ├── auth/
│   │   └── routes/
│   │       └── auth.routes.ts  (Add swagger comments here)
│   ├── users/
│   │   └── routes/
│   │       └── user.routes.ts  (Add swagger comments here)
│ └── ...
└── routes/
    └── index.ts  (Can also add swagger comments here)
```

## Data Types Reference

Common Swagger data types:

| Type | Format | Example |
|------|--------|---------|
| string | email | "user@example.com" |
| string | uuid | "550e8400-e29b-41d4-a716-446655440000" |
| string | date-time | "2024-03-11T10:30:00Z" |
| string | password | "SecurePass123!" |
| integer | int32 | 100 |
| integer | int64 | 9223372036854775807 |
| number | float | 3.14 |
| number | double | 3.14159265359 |
| boolean | - | true |
| array | - | [1, 2, 3] |
| object | - | { "key": "value" } |

## Running Swagger Autogen (Optional)

If you want to auto-generate swagger from JSDoc comments:

```bash
npm run swagger-autogen
```

## Tips & Best Practices

1. **Be Consistent**: Use the same naming conventions and structure
2. **Include Examples**: Always provide example values in request/response schemas
3. **Document Errors**: Include 400, 401, 403, 404, 500 responses where applicable
4. **Use Enums**: For fields with limited values
   ```typescript
   status:
     type: string
     enum: [active, inactive, pending]
   ```
5. **Reusable Schemas**: Define common objects once
6. **Test in Swagger UI**: Use the "Try it out" button to test endpoints
7. **Keep Updated**: Update swagger comments when you change endpoints

## Next Steps

1. Open `http://localhost:3000/api/docs` in your browser
2. Start adding swagger comments to your route files
3. Check the [example file](./SWAGGER_EXAMPLE.md) for more patterns

## Troubleshooting

**Swagger page is blank?**
- Ensure your route files are in `src/routes/*.ts` or `src/modules/**/routes/*.ts`
- Check that JSDoc comments follow the `@swagger` format exactly
- Restart your dev server: `npm run dev`

**Bearer token not working?**
- The security scheme is already configured in swagger.ts
- Just add `security: - bearerAuth: []` to protected endpoints
- Leave `security: []` for public endpoints

---

For more Swagger examples and documentation, visit: https://swagger.io/docs/specification/
