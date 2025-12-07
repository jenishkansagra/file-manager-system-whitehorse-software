# ClientFlow - Enterprise Agency Management System

## Overview

ClientFlow is a role-based agency management portal designed for healthcare marketing agencies. The system manages multiple content types (Reels, Graphics, Social Media Reports, etc.) across different user roles with strict permission hierarchies. It uses a hierarchical Year → Month → Feature folder structure for organizing files and form data, with permanent storage and comprehensive metadata tracking.

The application serves internal agency staff (Admin, Reels creators, Graphics designers, Social Media managers, Sales representatives) and external clients, each with carefully scoped access to specific features and operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server, configured for hot module replacement
- **Wouter** for lightweight client-side routing instead of React Router
- Path aliases configured (`@/`, `@shared/`, `@assets/`) for clean imports

**UI Component Library**
- **Radix UI** primitives for accessible, unstyled components (dialogs, dropdowns, accordions, etc.)
- **shadcn/ui** design system configured in "new-york" style
- **Tailwind CSS v4** (using `@import` syntax) for utility-first styling with custom theme variables
- **Framer Motion** for animations and transitions
- **Lucide React** for consistent iconography

**State Management**
- **Zustand** for global client state (user session, files, clients, form data)
- **TanStack Query (React Query)** for server state management and caching
- Custom API client (`/lib/api.ts`) wrapping fetch with error handling
- Session-based authentication stored in cookies

**Form Handling**
- **React Hook Form** for performant form state management
- **Zod** schemas for runtime validation (shared between client and server)
- **@hookform/resolvers** for Zod integration with React Hook Form

**Design Patterns**
- Component composition with slot-based patterns (Radix UI primitives)
- Separation of concerns: presentational components vs. business logic
- Feature-based folder organization for forms (`/components/forms/`)
- Shared types and schemas between client and server (`/shared/`)

### Backend Architecture

**Server Framework**
- **Express.js** with TypeScript for the REST API
- **Node.js** runtime with ES modules enabled (`"type": "module"`)
- Custom middleware for logging, JSON parsing, and raw body capture
- Session management with express-session

**Database Layer**
- **PostgreSQL** as the primary database
- **Drizzle ORM** for type-safe database queries and schema management
- **node-postgres (pg)** as the PostgreSQL driver
- Schema-first approach with TypeScript types generated from Drizzle schemas

**Authentication & Authorization**
- **Session-based authentication** using express-session with PostgreSQL session store (connect-pg-simple)
- **bcrypt** for password hashing (10 rounds)
- Role-based access control (RBAC) with 6 roles: admin, reels, graphics, social_media, sales, client
- Middleware-based route protection (`requireAuth`)
- Session cookies with httpOnly flag, secure in production

**File Storage Strategy**
- Files stored with metadata tracking (uploader name, role, email, timestamp)
- Hierarchical path structure: `/{feature}/{year}/{month}/`
- File metadata persisted in PostgreSQL, actual files referenced by URL
- Support for multiple file types with MIME type validation

**API Design**
- RESTful API structure under `/api` prefix
- Consistent error handling with proper HTTP status codes
- Session-aware endpoints for user context
- Validation using Zod schemas before database operations

**Build & Deployment**
- **esbuild** for server bundling (production builds)
- **tsx** for development with TypeScript execution
- Selective dependency bundling (allowlist) to reduce syscalls and improve cold start
- Static file serving for SPA with fallback to index.html

### Database Schema

**Core Tables**
1. **users**: User accounts with role assignment
   - Fields: id (UUID), name, email (unique), password (hashed), role, clientId (optional FK)
   - Roles enforce feature access permissions

2. **clients**: Client organizations
   - Fields: id (UUID), name, email, folderName (for file organization), details (JSONB)
   - One-to-many relationship with users (client users)

3. **files**: File metadata registry
   - Fields: id (UUID), name, type, url, size, uploadedBy (JSONB), uploadedAt, path
   - Path follows format: `/{feature}/{year}/{month}/`
   - uploadedBy stores user metadata snapshot (name, role, email)

4. **formData**: Structured form submissions
   - Fields: id (UUID), type, data (JSONB), submittedBy (JSONB), submittedAt, path
   - Supports types: podcast, medical_camp, reporting_meeting, support, rating
   - Flexible schema stored in JSONB for different form types

5. **loginLogs**: Audit trail for authentication
   - Fields: id (UUID), userId, email, timestamp, ipAddress
   - Used for security monitoring and compliance

6. **session**: PostgreSQL session store (auto-created by connect-pg-simple)
   - Managed by express-session middleware

**Schema Management**
- Drizzle Kit for migrations (`/migrations/` directory)
- Schema defined in `/shared/schema.ts` for type sharing
- `db:push` script for schema synchronization

### Permission Model

**Role Hierarchy & Feature Access**

1. **Admin**: Full control
   - Create/delete users and clients
   - Access all features
   - Delete any file or form data
   - View all login logs

2. **Reels Account**: Content creator (video)
   - Upload/download in Reels tab only
   - Cannot delete files
   - Add/edit Podcasts data

3. **Graphics Account**: Content creator (visual)
   - Upload/download in Graphics and Festival Posts
   - Cannot delete files

4. **Social Media Account**: Social media manager
   - Upload/download/delete in GMB Report, SEO Report, Project Report
   - Add/edit/update Medical Camps and Podcasts data

5. **Sales Account**: Sales representative
   - Upload/download/delete in GMB Report, SEO Report, Project Report
   - Add/edit Reporting Meeting data
   - Upload/delete Agreement files (client-specific visibility)
   - Add/edit Podcasts data

6. **Client**: External client user
   - View-only access to content uploaded for their organization
   - Fill Client Details form
   - Submit Support requests and Suggestions
   - Upload Client Video Shoot (cannot delete)
   - Provide service ratings (5-star system)

**Permission Enforcement**
- Server-side validation on all endpoints
- UI components conditionally render based on `allowedActions` prop
- Client-scoped data filtering (clients only see their own data)
- File deletion restricted by role and uploader identity

## External Dependencies

### Third-Party Services
- **PostgreSQL Database**: Required, connection via `DATABASE_URL` environment variable
- **Session Store**: PostgreSQL-backed session storage (no external service needed)

### NPM Packages (Key Dependencies)

**Frontend**
- `react`, `react-dom`: UI framework
- `@tanstack/react-query`: Server state management
- `zustand`: Client state management
- `wouter`: Routing
- `@radix-ui/*`: Headless UI primitives (20+ packages)
- `tailwindcss`, `@tailwindcss/vite`: Styling
- `framer-motion`: Animations
- `react-hook-form`, `@hookform/resolvers`: Form handling
- `zod`: Schema validation
- `date-fns`: Date formatting
- `lucide-react`: Icons
- `clsx`, `tailwind-merge`: Utility class merging

**Backend**
- `express`: Web framework
- `drizzle-orm`, `drizzle-zod`: ORM and validation
- `pg`: PostgreSQL driver
- `bcrypt`: Password hashing
- `express-session`, `connect-pg-simple`: Session management
- `zod`, `zod-validation-error`: Validation

**Build Tools**
- `vite`, `@vitejs/plugin-react`: Frontend build
- `esbuild`: Server bundling
- `tsx`: TypeScript execution
- `typescript`: Type checking
- `@replit/vite-plugin-*`: Replit-specific plugins (error modal, cartographer, dev banner, meta images)

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required)
- `SESSION_SECRET`: Session encryption key (defaults to dev secret)
- `NODE_ENV`: Environment flag (development/production)
- `REPL_ID`: Replit deployment identifier (optional, for dev plugins)

### Font Resources
- **Google Fonts**: Inter (body), Outfit (headings)
- Loaded via `<link>` tags in index.html