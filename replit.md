# Overview

This is a memory game web application built with React and Express. Players must memorize and input sequences of random numbers within a time limit. The game features progressive difficulty levels, a scoring system, background music selection, and a leaderboard for high scores. The application includes both frontend and backend components with persistent data storage for player scores and game sessions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **State Management**: Zustand for global state management with multiple stores:
  - `useMemoryGame`: Core game logic, level progression, scoring
  - `useAudio`: Audio controls and background music management
  - `useGame`: Simple game phase transitions
- **UI Components**: Radix UI primitives with custom styling using Tailwind CSS
- **Styling**: Tailwind CSS with PostCSS for utility-first styling
- **Build Tool**: Vite for fast development and optimized production builds
- **Audio Support**: HTML5 Audio API for sound effects and background music

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Pattern**: RESTful API endpoints for high scores and game sessions
- **Middleware**: Custom logging middleware for API request tracking
- **Error Handling**: Centralized error handling with proper HTTP status codes

## Data Storage
- **Database**: PostgreSQL using Neon serverless database
- **Schema Design**: Three main tables:
  - `users`: Basic user authentication (username/password)
  - `high_scores`: Best scores per player with level and total score
  - `game_sessions`: Individual game session records for analytics
- **Migrations**: Drizzle Kit for schema management and migrations
- **Connection**: Neon HTTP driver for serverless PostgreSQL connections

## Game Logic Architecture
- **Level Progression**: Dynamic sequence generation with increasing difficulty
- **Scoring System**: Points based on level completion and accuracy
- **Timer System**: 5-second memorization period with visual countdown
- **Input Validation**: Real-time sequence validation with immediate feedback
- **Failure Handling**: Maximum 5 failed attempts before game over

## Audio System
- **Background Music**: Multiple selectable tracks with loop functionality
- **Sound Effects**: Hit and success sound feedback
- **Music Management**: Track switching and mute/unmute controls
- **Auto-play**: Background music starts when game begins (if not muted)

## Development Workflow
- **Development Server**: Vite dev server with hot module replacement
- **Production Build**: Optimized builds with esbuild for server bundling
- **Asset Handling**: Support for audio files (MP3, OGG, WAV) and 3D models
- **Type Safety**: Comprehensive TypeScript configuration across client and server

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with HTTP driver
- **Connection Pool**: `connect-pg-simple` for session management

## UI and Styling
- **Radix UI**: Comprehensive set of accessible React components
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Modern icon library
- **Class Variance Authority**: Type-safe component variants

## State Management and Data Fetching
- **Zustand**: Lightweight state management with subscription support
- **TanStack Query**: Server state management and caching
- **Zod**: Runtime type validation and schema parsing

## Development Tools
- **Vite**: Build tool with plugin ecosystem including GLSL shader support
- **TSX**: TypeScript execution for development server
- **ESBuild**: Fast JavaScript bundler for production builds
- **Drizzle Kit**: Database schema management and migration tool

## Audio and Media
- **HTML5 Audio API**: Native browser audio capabilities
- **Font Source**: Inter font family for consistent typography
- **Asset Support**: Built-in support for various media formats

## 3D Graphics Support
- **React Three Fiber**: React renderer for Three.js
- **React Three Drei**: Useful helpers for React Three Fiber
- **React Three Postprocessing**: Post-processing effects for 3D scenes
- **GLSL Support**: Shader compilation via Vite plugin

## Utility Libraries
- **Date-fns**: Modern date utility library
- **clsx**: Conditional className utility
- **cmdk**: Command palette component
- **nanoid**: URL-safe unique ID generator