# CredentialHub - Digital Skills Certification Platform

## Overview

CredentialHub is a comprehensive digital platform for managing skills certifications and qualifications in India. The system serves three primary user types: learners who can manage their digital certificates, employers who can search and verify candidate credentials, and training providers who can issue certificates and manage courses. The platform integrates with the National Skills Qualifications Framework (NSQF) and provides QR code-based verification for authentic credential validation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The client is built as a React-based single-page application using modern web technologies:

- **React 18** with TypeScript for type safety and component composition
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management, caching, and data fetching
- **Vite** as the build tool and development server for fast compilation
- **Tailwind CSS** for utility-first styling with custom CSS variables for theming

The UI framework leverages **shadcn/ui** components built on Radix UI primitives, providing:
- Consistent design system with customizable themes
- Accessibility-first component library
- Form handling with React Hook Form and Zod validation
- Toast notifications and modal dialogs

### Backend Architecture

The server follows a Node.js Express.js REST API pattern:

- **Express.js** server with TypeScript for type-safe backend development
- **RESTful API design** with structured endpoints for different entities
- **Modular route registration** system for organized endpoint management
- **Centralized error handling** middleware for consistent error responses
- **Request/response logging** with timing and JSON response capture

The server architecture separates concerns through:
- Route handlers for HTTP endpoint logic
- Storage abstraction layer for data access patterns
- Shared schema definitions between client and server
- Environment-based configuration management

### Data Storage Solutions

The application uses a **PostgreSQL** database with **Drizzle ORM** for type-safe database operations:

- **Drizzle Kit** for database schema migrations and management
- **Neon Database** serverless PostgreSQL for cloud deployment
- **Schema-first development** with TypeScript types generated from database schema
- **JSONB columns** for flexible skill arrays and metadata storage

Database schema includes:
- Users table for learner, employer, and provider profiles
- Certificates table with NSQF level mapping and skill tracking
- Courses table for training provider course management
- Student progress tracking for enrollment and completion status

### Authentication and Authorization

Currently implements a simplified authentication pattern with:
- Mock user IDs for demonstration purposes
- Session-based request handling
- User type differentiation (learner, employer, provider)
- Role-based feature access in the frontend

### External Service Integrations

The platform integrates with several external systems:

- **NSQF (National Skills Qualifications Framework)** for standardized skill level mapping
- **QR Code generation** for certificate verification
- **Multi-language support** for Indian regional languages
- **Font integration** from Google Fonts for typography
- **Replit-specific plugins** for development environment integration

The architecture supports future integrations with:
- Government certification bodies
- Training provider APIs
- Employer HR systems
- Blockchain verification systems

## External Dependencies

### Core Framework Dependencies
- **React ecosystem**: React 18, React DOM for UI framework
- **TypeScript**: Full type safety across client and server
- **Vite**: Modern build tool and development server
- **Express.js**: Node.js web application framework

### Database and ORM
- **Drizzle ORM**: Type-safe database toolkit
- **@neondatabase/serverless**: Serverless PostgreSQL driver
- **drizzle-zod**: Schema validation integration

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Headless UI component primitives
- **shadcn/ui**: Pre-built component library
- **Lucide React**: Icon library
- **class-variance-authority**: Component variant management

### State Management and Data Fetching
- **TanStack React Query**: Server state management
- **React Hook Form**: Form state management
- **Zod**: Schema validation library

### Development and Build Tools
- **ESBuild**: Fast JavaScript bundler
- **TSX**: TypeScript execution environment
- **PostCSS**: CSS processing with Autoprefixer

### Replit Integration
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Code mapping
- **@replit/vite-plugin-dev-banner**: Development indicators