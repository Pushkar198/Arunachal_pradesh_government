# Overview

This is a government scheme review document analysis application built with a modern full-stack architecture. The system allows users to upload policy documents (PDFs, images), automatically extracts and analyzes the content using AI, and provides interactive chat capabilities for querying document insights. The application generates comprehensive reports with sentiment analysis, performance metrics, and visualization dashboards to help government officials and policy analysts understand scheme effectiveness and outcomes.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling and development server
- **Routing**: Wouter for client-side routing with file-based page structure
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Component Structure**: Organized into pages, layout components, and feature-specific components (dashboard, chat, upload)

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints for document upload, analysis, and chat interactions
- **File Processing**: Multer for file uploads with in-memory storage, supporting PDF and image formats
- **Document Processing**: 
  - PDF text extraction using pdf-parse library
  - OCR for images using Tesseract.js
  - Text chunking for vector storage and retrieval

## Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM with type-safe schema definitions
- **Vector Storage**: Simple in-memory vector database for document chunk embeddings and similarity search
- **Session Storage**: Connect-pg-simple for PostgreSQL-backed session management
- **File Storage**: Memory-based storage for uploaded files during processing

## Database Schema Design
- **Documents Table**: Stores document metadata, processing status, and analysis results (scheme name, authority, sentiment, key findings)
- **Document Chunks Table**: Stores text chunks with embeddings for vector similarity search
- **Chat Messages Table**: Stores conversation history between users and the AI assistant
- **Relationships**: Foreign key relationships between documents and their chunks/chat messages

## AI Integration Architecture
- **AI Provider**: Google Gemini AI for document analysis, chat responses, and embedding generation
- **Document Analysis**: Structured extraction of scheme information, sentiment analysis, and key insights
- **Chat System**: Context-aware responses using document chunks and conversation history
- **Visualization Hints**: AI-generated suggestions for data visualization and performance metrics

## Authentication & Authorization
- Session-based authentication using Express sessions
- No user management system currently implemented - operates in single-user mode
- CORS configured for cross-origin requests in development

# External Dependencies

## AI Services
- **Google Gemini AI**: Primary AI service for document analysis, chat functionality, and embedding generation
- **API Integration**: Uses @google/genai SDK with environment variable configuration

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting via @neondatabase/serverless
- **Drizzle ORM**: Type-safe database operations with schema migrations
- **Connection Pooling**: Built-in connection management for serverless environments

## Document Processing Libraries
- **PDF Processing**: pdf-parse for extracting text and metadata from PDF documents
- **OCR Services**: Tesseract.js for optical character recognition on image files
- **File Upload**: Multer middleware for handling multipart form data

## UI Component Libraries
- **Design System**: Extensive Radix UI component collection for accessible, unstyled primitives
- **Charts & Visualization**: Recharts library for rendering performance metrics and sentiment analysis charts
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming

## Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **Code Quality**: TypeScript for type safety across frontend and backend
- **Development Environment**: Replit-specific plugins for runtime error handling and development tooling