# 🍳 Recetify - Your Recipe Manager

A modern recipe management application built with Next.js, TypeScript, and Tailwind CSS.

## ✨ Features

- 📝 **Organize** - Keep all your recipes organized in one place
- 🔍 **Discover** - Find new recipes based on your preferences  
- 👥 **Share** - Share your favorite recipes with others
- 🎨 **Modern UI** - Beautiful interface with Shadcn/ui components
- 📱 **Responsive** - Works perfectly on all devices
- 🔐 **Authentication** - Secure user authentication with Clerk

## 🚀 Tech Stack

- **Framework**: Next.js 15.3.3 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Shadcn/ui
- **Authentication**: Clerk
- **Backend**: Convex
- **Testing**: Vitest + React Testing Library
- **Deployment**: Vercel (ready to deploy)

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ 
- A Clerk account (https://clerk.com)
- A Convex account (https://convex.dev)

### 1. Clone the repository

```bash
git clone <repository-url>
cd recetify
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your configuration:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Convex
NEXT_PUBLIC_CONVEX_URL=https://your-convex-url.convex.cloud
```

### 4. Set up Clerk

1. Go to https://dashboard.clerk.com and create a new application
2. Copy the Publishable Key and Secret Key to your `.env.local`
3. Configure the sign-in and sign-up URLs in your Clerk dashboard

### 5. Set up Convex

1. Go to https://dashboard.convex.dev and create a new project
2. Copy the deployment URL to your `.env.local`
3. Run `npx convex dev` to start the Convex dev server

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📚 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run tests with Vitest
- `npm run test:ui` - Run tests with UI
- `npm run test:coverage` - Run tests with coverage report

## 📁 Project Structure

```
recetify/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── globals.css     # Global styles
│   │   ├── layout.tsx      # Root layout with ClerkProvider
│   │   └── page.tsx        # Home page
│   ├── components/         # Reusable components
│   │   ├── ui/            # Shadcn/ui components
│   │   └── features/      # Feature-specific components
│   ├── lib/               # Utilities and configurations
│   │   ├── convex-client.tsx  # Convex client provider
│   │   └── utils.ts       # Helper functions
│   ├── test/              # Test files
│   │   ├── setup.ts       # Test setup
│   │   └── auth.test.tsx  # Auth tests
│   └── types/             # TypeScript type definitions
├── convex/                # Convex backend functions
├── docs/                  # Project documentation
├── public/               # Static assets
└── ...config files
```

## 🔐 Authentication

This project uses Clerk for authentication. The following routes are protected:

- `/collection` - User's recipe collection (requires sign-in)
- `/api/*` - API routes (require sign-in)

Public routes:
- `/` - Home page with pantry and recipe generator (read-only for guests)

### User Flow

1. Users can browse the pantry and recipe generator without signing in
2. To add ingredients or save recipes, users must sign in
3. The recipe collection tab is disabled for non-authenticated users
4. Sign in/out buttons are available in the header

## 🔧 Development Guidelines

- **Code Language**: All code must be written in English
- **TypeScript**: Strict typing is enabled
- **ESLint**: Follow the configured rules
- **Components**: Use Shadcn/ui components when possible
- **Testing**: Write tests for new features using Vitest

## 🧪 Testing

Tests are located in `src/test/` and use Vitest with React Testing Library.

```bash
# Run tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## 📖 Documentation

- [Development Guide](./docs/development.md) - Detailed development instructions
- [Project Overview](./docs/README.md) - Project architecture and features

## 🚀 Deployment

This project is ready to deploy on Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=<your-repository-url>)

### Environment Variables for Production

Make sure to set these environment variables in your Vercel dashboard:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL`
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`
- `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`
- `NEXT_PUBLIC_CONVEX_URL`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

Built with ❤️ using Next.js, Clerk, Convex, and modern web technologies.
