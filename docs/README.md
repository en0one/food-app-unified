# Recetify

## Project Overview
Recetify is a modern web application built with Next.js, TypeScript, and Tailwind CSS.

## Tech Stack
- **Framework**: Next.js 15.3.3 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Shadcn/ui
- **Backend**: Convex (real-time database with API caching)
- **APIs**: Spoonacular (ingredients/recipes), Gemini (recipe generation)
- **Authentication**: Clerk (ready to configure)
- **Deployment**: Vercel (ready to configure)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`

### Development
- Dev server: `npm run dev` (with Turbopack)
- Build: `npm run build`
- Start production: `npm start`
- Lint: `npm run lint`

## Project Structure
```
recetify/
├── src/
│   ├── app/          # Next.js App Router pages
│   ├── components/   # Reusable UI components
│   └── lib/          # Utility functions
├── public/           # Static assets
└── docs/            # Project documentation
```

## Features (Planned)
- Recipe management
- Modern UI with Shadcn/ui components
- User authentication
- Database integration with Supabase 