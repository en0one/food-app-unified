# 🍳 Recetify - Your Recipe Manager

A modern recipe management application built with Next.js, TypeScript, and Tailwind CSS.

## ✨ Features

- 📝 **Organize** - Keep all your recipes organized in one place
- 🔍 **Discover** - Find new recipes based on your preferences  
- 👥 **Share** - Share your favorite recipes with others
- 🎨 **Modern UI** - Beautiful interface with Shadcn/ui components
- 📱 **Responsive** - Works perfectly on all devices

## 🚀 Tech Stack

- **Framework**: Next.js 15.3.3 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Shadcn/ui
- **Backend**: Supabase (ready to configure)
- **Deployment**: Vercel (ready to deploy)

## 🛠️ Getting Started

1. **Clone the repository**
```bash
git clone <repository-url>
cd recetify
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.local.example .env.local
# Edit .env.local with your configuration
```

4. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📚 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 📁 Project Structure

```
recetify/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── globals.css     # Global styles
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Home page
│   ├── components/         # Reusable components
│   │   ├── ui/            # Shadcn/ui components
│   │   └── features/      # Feature-specific components
│   ├── lib/               # Utilities and configurations
│   │   └── utils.ts       # Helper functions
│   └── types/             # TypeScript type definitions
├── docs/                  # Project documentation
├── public/               # Static assets
└── ...config files
```

## 🔧 Development Guidelines

- **Code Language**: All code must be written in English
- **TypeScript**: Strict typing is enabled
- **ESLint**: Follow the configured rules
- **Components**: Use Shadcn/ui components when possible

## 📖 Documentation

- [Development Guide](./docs/development.md) - Detailed development instructions
- [Project Overview](./docs/README.md) - Project architecture and features

## 🚀 Deployment

This project is ready to deploy on Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=<your-repository-url>)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

Built with ❤️ using Next.js and modern web technologies.
