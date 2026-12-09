# Crystal People

A monthly review tool where managers score their team, write clear feedback, and let AI check that each score matches the comment before it is sent. Employees see their progress over time.

**Live site:** https://soumyajit-crystal-people.vercel.app


![Crystal People screenshot](soumyajit-crystal-people.vercel.app_manager.png)

## Features

- Manager and employee sign-in
- Monthly score and written feedback for each person
- **Check with AI**: flags comments that don't match the score
- **Save review**: stores reviews in a Supabase Postgres database
- Employee timeline of past reviews
- **Summarise my progress**: AI summary of an employee's reviews

## Tech stack

- Next.js (frontend and API routes)
- Supabase (Postgres database)
- Groq API (AI checks and summaries)
- Vercel (hosting)

## Demo accounts

| Role | Username | Password |
|------|----------|----------|
| Manager | manager | manager123 |
| Employee | soum | pass123 |

This is a prototype, so accounts are fixed in the code. In production, HR would create accounts and people would sign in with company SSO or Supabase Auth.

## Run locally

1. Clone the repo:

        git clone https://github.com/soumyajitpaul748/soumyajit-crystal-people.git
        cd soumyajit-crystal-people

2. Install packages:

        npm install

3. Create a file named `.env.local` in the project root with:

        NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
        NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_key
        GROQ_API_KEY=your_groq_key

4. Start the app:

        npm run dev

5. Open http://localhost:3000

## Limitations and next steps

- Replace hardcoded accounts with real authentication
- Add Supabase row-level security so people only see their own data
- Add tests and error handling for AI failures