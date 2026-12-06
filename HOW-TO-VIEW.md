# Catalyst Talent Directory: how to view this project

Submitted for review by the ChiEAC Data Science Alliance, December 2026.

The Catalyst Talent Directory is a searchable website where Data Science Alliance members publish one profile (résumé, GitHub, LinkedIn, portfolio, skills and projects) and recruiters search everyone in one place. ChiEAC admins review every profile before it goes public. Everything in the project brief is built, tested and released as version 1.0.0.

There are three ways to look at it. The first takes two minutes and needs nothing installed.

## 1. Open the live site (quickest)

**https://catalyst-talent-directory.vercel.app**

Try this short walkthrough:

1. **Search:** type "python" in the search box. The list narrows to the matching candidates.
2. **Filter:** in the left column, tick **Remote** and **GitHub included**, or choose a location. The page address updates, so a filtered view can be copied and shared.
3. **Sort:** switch between Featured first, Newest and Name A–Z.
4. **Profile page:** click **View profile** on any candidate to see their bio, projects, links, work preferences and the Contact button.
5. **Member sign-in:** click **Members: add your profile**. Members sign in with a one-time email link (no password) and fill in a guided form with headshot and résumé upload. New and edited profiles go to the admin review queue, not straight to the public directory.

The 12 candidates on the site are fictional sample profiles for demonstration.

## 2. Run it on your own computer

You need [Node.js](https://nodejs.org) version 20 or newer. In a terminal, from this folder:

```bash
npm install
npm run dev
```

Then open http://localhost:3000. With no database settings, the app runs in **demo mode** using the same 12 sample profiles, so the directory, search, filters and profile pages all work offline from any database. Sign-in, the member form and the admin dashboard need the live database and show a short notice in demo mode.

## 3. Read the code and documentation

| What | Where |
| --- | --- |
| Setup, database and deployment guide | `README.md` |
| Admin guide (approve, request changes, hide, feature, export CSV) | `docs/admin-guide.md` |
| Member guide (how to submit and update a profile) | `docs/member-guide.md` |
| Recruiter guide (how to search and contact candidates) | `docs/recruiter-guide.md` |
| Database schema and security rules | `supabase/migrations/` |
| App pages | `src/app/` |
| Search and filter logic | `src/lib/filters.ts` |
| Automated tests | `tests/` (run with `npm test`) |

### What was built

| For | What they get |
| --- | --- |
| Recruiters | Public directory with full-text search and 15 filters (location, relocation, remote/hybrid/in-person, target role, skills, programming languages, tech stack, project type, experience, education, availability, work authorization, and whether GitHub, a portfolio or a résumé is included), sorting, shareable filter links, a mobile layout and a profile page per candidate. |
| Members | Password-free email sign-in, a guided profile form with validation, headshot and résumé upload, a project editor, and a status banner (in review, live, hidden or changes requested). |
| Admins | Review queue with Approve, Request changes, Hide, Feature, Edit and Delete, plus CSV export of member data. |

Access rules are enforced by the database itself: the public only ever sees approved profiles, members can change only their own profile, and members cannot publish or feature themselves. These rules were tested against the live database.

**Stack:** Next.js 16, TypeScript, Tailwind CSS, Supabase (Postgres, Auth, Storage), hosted on Vercel.

### Delivered in four phases

| Release | Phase |
| --- | --- |
| v0.1.0-phase1 | Project setup, database schema with security rules, sample data |
| v0.2.0-phase2 | Public directory with search, filters and sorting |
| v0.3.0-phase3 | Profile pages, member sign-in and submissions, admin dashboard, CSV export |
| v0.4.0-phase4 | Documentation and automated checks |
| v1.0.0 | Launch-ready release |

## Usage terms

This project is submitted for review and evaluation only. Viewing the live site, reading the code and running it locally to evaluate the work are welcome. Any other use, including operating it for members, hosting it, or copying or building on the code, requires a separate written agreement. The full terms are in the `LICENSE` file.

## Interested in using it?

The Catalyst Talent Directory is available to purchase or license for ChiEAC's ongoing use. That can include handing over the code and hosting, setting it up on ChiEAC's own accounts, replacing the sample profiles with real members, and support after launch. Pricing and terms are open for discussion; reply to the email this came with to start that conversation.
