# CareerTrack

CareerTrack is a full-stack job application tracker built with **React**, **Vite**, and **Supabase**. It helps you keep track of every application in one place—from applying to interviews and final selection.

## Features
- **Dashboard & Analytics:** View total applications, interviews, shortlisted, and selected counts at a glance.
- **Full CRUD with Supabase:** Add, edit, delete, and update application statuses with real-time database persistence.
- **Interview & Notes Tracking:** Save applied dates, interview dates, and preparation notes for each role.
- **Kanban Board & Views:** Switch between Dashboard, Applications, Kanban Board, Analytics, Interviews, and Profile sections.
- **Theme & Export:** Toggle between dark and light mode and export your applications to CSV.

## Tech Stack
- **Frontend:** React, Vite, CSS
- **Database:** Supabase (PostgreSQL)

## Environment Variables
Create a `.env` file in the `frontend` folder with your own Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
