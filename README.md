# 📘 SmartBook

**SmartBook** is a modern, high-performance digital bookmarking application designed for intelligence and speed. Built with a sleek, Gemini-inspired aesthetic, it provides a seamless space to organize and access your favorite web destinations with realtime synchronization.

---

## ✨ Features

- 🔐 **Secure Authentication**: Integrated with Google OAuth via Supabase for a frictionless login experience.
- ⚡ **Realtime Sync**: Powered by Supabase Realtime (Postgres Changes), your bookmarks update instantly across all open tabs and devices.
- 🎨 **Premium UI/UX**: A state-of-the-art interface featuring glassmorphism, smooth animations, and a tailored dark mode for a premium feel.
- 📱 **Fully Responsive**: Optimized for desktop, tablet, and mobile browsers.
- 🚀 **Performance Optimized**: Built on Next.js 15+ with React 19 for blazing-fast load times and smooth transitions.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Library**: [React 19](https://react.dev/)
- **Database & Auth**: [Supabase](https://supabase.com/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18.x or later
- A Supabase project

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd smart-bookmark-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env.local` file in the root directory and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to see your app in action.

---

## 📂 Project Structure

- `app/`: Next.js App Router components and pages.
- `lib/`: Utility functions and shared libraries (e.g., Supabase client).
- `public/`: Static assets and icons.
- `globals.css`: Core design system and Tailwind overrides.

---

## 📜 License

This project is licensed under nothing

# Live Demo

Open [(https://smart-bookmark-app-zeta-gray.vercel.app/)] 


---
*Created with ❤️ by Vaibhav Sharma
