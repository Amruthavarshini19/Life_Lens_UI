# LifeLens UI

**See Your Future Before You Live It**

LifeLens is a UI-first design prototype for an AI-assisted future planning and career guidance platform. This repository contains the visual frontend experience only; backend implementation is not included and will need to be added later.

## Theme

AI & Future Technologies + Education + Career Guidance

## Core Problem

Students and professionals make life-changing choices using:

- Friends' opinions
- Parents' advice
- Social media
- Random internet articles

They cannot truly visualize the long-term impact of those decisions.

## Main Concept

Instead of offering only recommendations, LifeLens helps users explore future timelines visually. The application is designed to generate multiple future paths and show the possible outcomes of different choices.

## WOW UI Moment

The app is intended to let a user enter:

- Current age
- Skills
- Interests
- Goals

Then LifeLens generates a future universe where the screen transforms into a timeline of career and life milestones, such as:

- 2026 → Learn AI
- 2027 → Internship
- 2028 → Software Engineer
- 2030 → Team Lead
- 2034 → Startup Founder

Each future node is clickable and can show:

- Salary prediction
- Skills acquired
- Lifestyle changes
- Opportunities unlocked

## Unique Screens

- Future Galaxy Screen: Multiple future paths are represented as glowing stars.
- MBA Path, AI Engineer Path, Government Job Path: Each path is visualized separately.
- Future Self Chat: A chat experience with “Future You - 2035”.
- Reality Gap Screen: Compares Current You → Skills Missing → Future You.

## Expected User Flow

1. Landing
2. Profile Creation
3. Goal Selection
4. AI Analysis
5. Future Path Generation
6. Explore Futures
7. Compare Paths
8. Roadmap Generation
9. Save Journey

## Target Users

- Students
- Freshers
- Career changers

## Benefits

- Better decision making
- Reduced confusion
- Clear roadmap planning

## Tech Stack

This UI project uses the following technologies:

- Vite 6.3.5
- React
- Tailwind CSS 4.1.12
- @tailwindcss/vite
- @vitejs/plugin-react
- MUI Icons and Material
- Radix UI components
- Lucide React icons
- React Router
- Recharts
- Motion animations
- Sonner toast notifications
- Various UI libraries for form inputs, carousels, and layout

## What is included

- Full frontend design files and components under `src/app` and `src/components`
- Tailwind-based styling and theme setup
- A UI-focused experience for future path visualization and career guidance

## What is not included

- Backend services
- AI model inference
- Data storage or API integrations

## Running locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Then open `http://localhost:5173/` in your browser.

## Notes

This repository is currently a frontend/UI design project only. The backend and AI decision engine should be implemented separately to complete the product.
