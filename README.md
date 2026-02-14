# Smart Bookmark App

This is a **Smart Bookmark App** built with [Next.js](https://nextjs.org) (App Router), [Supabase](https://supabase.com) for authentication, database, and realtime updates, and Tailwind CSS for styling. Users can log in with Google, add bookmarks, and see updates in real-time.

## Live Demo
[https://your-app.vercel.app](https://smart-bookmark-app-2026-omega.vercel.app/)  
Log in using your Google account to test the app.

## Tech Stack
- **Next.js (App Router)** – Frontend & Routing
- **Supabase** – Auth, Database, Realtime
- **Tailwind CSS** – Styling

## Features
- Google Authentication
- Add, edit, delete bookmarks
- Realtime updates across sessions
- Responsive design with Tailwind CSS

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/ShiddheshwarManwatkar047/smart-bookmark-app-2026.git
cd smart-bookmark-app


Challenges & Solutions
Realtime updates not working
Fixed by adding a Supabase Realtime listener in useEffect with proper cleanup.

Google login redirect failed in production
Solved by adding the Vercel URL in Supabase Auth redirect settings and updating .env.local.

Tailwind CSS styles not applying
Fixed by importing globals.css correctly with Tailwind base, components, and utilities.


Author

Shiddheshwar Manwatkar
GitHub: https://github.com/ShiddheshwarManwatkar047
