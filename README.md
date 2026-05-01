# 🏙️ Smart City AI

An AI-powered smart city platform designed to improve urban living through real-time insights, intelligent assistance, and data-driven decision-making.

---

## 🚀 Overview

Smart City AI is a modern web application that integrates environmental monitoring, healthcare assistance, and smart city services into a single unified platform.

The goal is to provide users with real-time insights, alerts, and AI-powered recommendations to make cities smarter, safer, and more efficient.

---

## ✨ Key Features

- 🤖 AI-powered assistant (chat + voice interaction)
- 📊 Real-time smart city dashboard
- 🌍 Environmental monitoring (air quality, alerts)
- 🏥 Healthcare assistance & nearby services
- 🚨 Emergency alerts and notifications
- 📄 Report generation with PDF download
- 🎤 Voice-based interaction (Speech-to-Text)
- 🔐 Authentication & user management

---

## 🛠️ Tech Stack

### Frontend
- React + Vite
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- Supabase (Auth, Database, Real-time, Storage)
- Supabase Edge Functions
- Supabase Direct OAuth for Google Sign-In

### Other Tools
- Web Speech API (Voice Recognition)
- jsPDF + html2canvas (PDF Generation)
- Framer Motion (Animations)
- Git & GitHub

---

## 🧠 System Design

The platform is built using a modern full-stack architecture:

- Frontend handles UI, interaction, and API communication
- Supabase manages authentication, database, and real-time updates
- Modular component structure for scalability and maintainability

---

## 📸 Screenshots

_Add your project screenshots here_

---

## 🚀 Live Demo

👉 https://smartcityaipoweredbyartificialintelligence.lovable.app

---

## 🎯 Use Cases

- Monitor city conditions in real-time
- Get health recommendations based on environment
- Report city issues (waste, road damage, etc.)
- Access emergency alerts and services
- Interact with AI assistant via chat or voice

---

## 🚀 Deployment

### Deploy on Vercel

This project includes a `vercel.json` so that SPA deep links and OAuth callback URLs do **not** return `404: NOT_FOUND` on refresh:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Google Sign-In on Vercel (Direct Supabase OAuth)

The app uses **Supabase OAuth directly** (`supabase.auth.signInWithOAuth`) so Google sign-in works on any host (Vercel, Netlify, custom domain), not only on Lovable's managed proxy.

To enable Google sign-in on your Vercel deployment:

1. **Google Cloud Console** → Create an OAuth 2.0 Web Client.
   - **Authorized JavaScript origins**: `https://your-app.vercel.app`
   - **Authorized redirect URIs**: `https://<your-supabase-ref>.supabase.co/auth/v1/callback`
2. **Supabase Dashboard** → Authentication → Providers → **Google**: paste the Client ID and Client Secret, then enable.
3. **Supabase Dashboard** → Authentication → URL Configuration:
   - **Site URL**: `https://your-app.vercel.app`
   - **Additional Redirect URLs**: `https://your-app.vercel.app/dashboard`
4. Redeploy on Vercel — Google sign-in will now work.

---

## 🔮 Future Improvements

- Advanced AI predictions (traffic, pollution)
- Integration with IoT sensors
- Mobile app version
- Multi-language support

---

## 👤 Author

**Zahid Hasan**

- GitHub: https://github.com/zahid397
- Portfolio: https://zahidportfolio.vercel.app

---

## 💡 Inspiration

This project is built to solve real-world problems in developing regions where access to healthcare, environmental data, and smart services is limited.

---

## 📄 License

This project is for educational and demonstration purposes.
