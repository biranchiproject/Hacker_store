# ⚔️ Brog Tools - Ethical Hacking & Cybersecurity Marketplace

Brog Tools is a high-performance, **cyber-themed** marketplace designed for the cybersecurity community. It provides a specialized platform for developers to share **Ethical Hacking Tools**, **Network Reconnaissance Kits**, and **Security Practices** in both **APK** and **PWA** formats.

Built with a stunning **cyber-dark interface**, **matrix effects**, and a robust **Supabase-driven** backend, Brog Tools is the ultimate hub for modern security enthusiasts.

---

## 🌟 Key Features

- **🔐 Cyber Authentication**: Role-based access control (User, Developer, Super Admin) powered by Supabase.
- **🚀 Dual-Format Support**: Upload and manage both Android APKs and Progressive Web Apps (PWA).
- **🎨 Stunning UI/UX**: Cinematic cinematic-dark theme with fluid animations, neon accents, and interactive matrix-rain backgrounds.
- **🖼 Screenshot Gallery**: Fluid preview systems for app explorers.
- **⭐ Review System**: Community-driven ratings and feedback for security tools.
- **📊 Real-time Stats**: Track downloads and user visits to monitor tool popularity.
- **🛡 Admin Console**: Full control over app approvals, site branding, and analytics.

---

## 🏗 Tech Stack

### Frontend
- **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Radix UI](https://www.radix-ui.com/)
- **State Management**: [TanStack Query](https://tanstack.com/query/latest)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend & Storage
- **Server**: [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (managed by Supabase)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Storage**: [Supabase Storage](https://supabase.com/storage)

---

## 📂 Project Structure

```bash
├── client/          # Frontend React + Vite source
├── server/          # Express backend & API routes
├── shared/          # Database schema & shared Zod types
├── scripts/         # Database migrations & maintenance scripts
└── dist/            # Production build output (Frontend build)
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- Supabase Project (Database & Storage)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/brog-tools.git
   cd brog-tools
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env` file in the root directory and add the following:
   ```env
   DATABASE_URL=your_postgresql_url
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_key
   PORT=5002
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

---

## 🛡 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👾 Built with passion for the Ethical Hacking community.
