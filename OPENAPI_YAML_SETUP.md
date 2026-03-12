# OpenAPI YAML Structure Setup - Complete ✅

Your Swagger documentation has been migrated from inline JSDoc comments to a clean, scalable OpenAPI YAML structure!

## 📁 Directory Structure

```
src/
├── modules/
│   └── auth/
│       ├── routes/
│       │   └── auth.routes.ts        ← Clean route file (no swagger comments!)
│       ├── controllers/
│       ├── services/
│       └── ...
├── swagger/
│   ├── openapi.yaml                 ← Main OpenAPI config
│   ├── auth.yaml                    ← Authentication endpoints
│   ├── artists.yaml                 ← Artists endpoints (template)
│   └── bookings.yaml                ← Bookings endpoints (template)
├── config/
│   ├── swagger.ts                   ← Loads and merges all YAML files
│   ├── env.ts
│   └── ...
├── server.ts
└── ...
```

## 🚀 What Changed

### Before (Inline JSDoc)

```typescript
// auth.routes.ts - 375 lines! 😰
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User Login
 *     ... hundreds of lines of documentation
 */
router.post("/login", AuthController.login.bind(AuthController));
```

### After (Separate YAML)

```typescript
// auth.routes.ts - 16 lines! 🎉
router.post("/login", AuthController.login.bind(AuthController));
```

**Pros:**

- ✅ Routes file is clean and focused
- ✅ Documentation is organized separately
- ✅ Easy to find and update docs
- ✅ Scalable for large projects
- ✅ Reusable YAML structure

## 📝 File Descriptions

### 1. `src/swagger/openapi.yaml`

Main OpenAPI configuration with:

- API metadata (title, version, description)
- Server configurations
- Security schemes (Bearer token)
- Common tags and components

**Example:**

```yaml
openapi: 3.0.0
info:
  title: MehndiArtists Backend API
  version: 1.0.0
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

### 2. `src/swagger/auth.yaml`

Contains all authentication endpoints:

- `/api/auth/login` - POST
- `/api/auth/register` - POST
- `/api/auth/refresh` - POST
- `/api/auth/logout` - POST
- `/api/auth/set-password` - POST

### 3. `src/swagger/artists.yaml` (Template)

Template for artist management endpoints. Add your endpoints here:

```yaml
/api/artists:
  get:
    summary: Get all artists
    tags:
      - Artists
    responses:
      "200":
        description: Success
```

### 4. `src/swagger/bookings.yaml` (Template)

Template for booking management endpoints.

### 5. `src/config/swagger.ts`

TypeScript configuration that:

1. **Loads** all YAML files
2. **Merges** paths from all modules
3. **Generates** final OpenAPI specification
4. **Exports** to Swagger UI

```typescript
// Loads YAML
const authSpec = loadYamlFile("../swagger/auth.yaml");

// Merges all paths
const allPaths = {
  ...authSpec,
  ...artistsSpec,
  ...bookingsSpec,
};

// Exports merged spec
export default specs;
```

## 🔧 Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

The following packages were added:

- `js-yaml` - YAML parser
- `@types/js-yaml` - TypeScript types

### 2. Start Development Server

```bash
npm run dev
```

### 3. Access Swagger UI

Open your browser and navigate to:

```
http://localhost:3001/api/docs
```

## 📚 How to Add New Endpoints

### Step 1: Add Endpoint to Route File

```typescript
// src/modules/artists/routes/artists.routes.ts
router.get("/", ArtistsController.getAll.bind(ArtistsController));
```

### Step 2: Document in YAML

```yaml
# src/swagger/artists.yaml
/api/artists:
  get:
    summary: Get all artists
    description: Retrieve list of all artists
    tags:
      - Artists
    security: []
    parameters:
      - in: query
        name: page
        schema:
          type: integer
    responses:
      "200":
        description: Success
        content:
          application/json:
            schema:
              type: object
              properties:
                success:
                  type: boolean
                data:
                  type: array
```

### Step 3: Register in swagger.ts

```typescript
// src/config/swagger.ts
const artistsSpec = loadYamlFile("../swagger/artists.yaml");

const allPaths = {
  ...authSpec,
  ...artistsSpec, // ← Add here
  ...bookingsSpec,
};
```

## 📖 YAML Syntax Reference

### Basic Endpoint

```yaml
/api/endpoint:
  get:
    summary: Summary here
    tags:
      - Tag Name
    responses:
      "200":
        description: Success
```

### With Request Body

```yaml
/api/endpoint:
  post:
    summary: Create something
    requestBody:
      required: true
      content:
        application/json:
          schema:
            type: object
            properties:
              name:
                type: string
              email:
                type: string
                format: email
```

### With Security

```yaml
/api/protected:
  get:
    summary: Protected endpoint
    security:
      - bearerAuth: [] # Requires Bearer token
    responses:
      "200":
        description: Success
```

### Public Endpoint (No Auth)

```yaml
/api/public:
  get:
    summary: Public endpoint
    security: [] # Override default security
    responses:
      "200":
        description: Success
```

## 🎯 Next Steps

1. **Run the project:**

   ```bash
   npm install
   npm run dev
   ```

2. **Visit Swagger UI:**

   ```
   http://localhost:3001/api/docs
   ```

3. **Add more endpoints:**

   - Create YAML files for each module
   - Update `src/config/swagger.ts` to load them
   - Your documentation auto-generates!

4. **Keep them in sync:**
   - Update YAML when you add routes
   - YAML files = source of truth for docs
   - Routes file stays clean

## 🔍 Troubleshooting

**Swagger page is blank?**

- Ensure all YAML files exist in `src/swagger/`
- Check `src/config/swagger.ts` loads all files
- Restart dev server: `npm run dev`

**YAML syntax error?**

- Check indentation (2 spaces, not tabs)
- Validate YAML: https://www.yamllint.com/
- Look for missing colons or quotes

**Changes not showing?**

- Restart dev server
- Clear browser cache
- Check browser console for errors

## ✅ Summary

| Aspect          | Inline JSDoc | YAML Structure |
| --------------- | ------------ | -------------- |
| File Size       | Large        | Small ✅       |
| Readability     | Mixed        | Separate ✅    |
| Maintainability | Hard         | Easy ✅        |
| Scalability     | Limited      | Excellent ✅   |
| Organization    | Scattered    | Centralized ✅ |

Your swagger documentation is now clean, organized, and ready to scale! 🚀
