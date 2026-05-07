FCL (Farara Premier League)

You are a senior full-stack architect and UI/UX expert.

I want you to build a complete cricket tournament management platform called Farara Premier League (FCL) inspired by the IPL ecosystem and professional cricket league websites.

This is a real production-ready system, not a demo project.

The project must have:

Modern IPL-style UI
Public cricket portal
Admin management panel
Season-based architecture
Live score system
Team standings
Mobile responsive design
Real-time updates
Sponsor management
Professional database structure
Scalable architecture
TECH STACK

Build the complete system using:

Next.js 15 (App Router)
TypeScript
Tailwind CSS
Shadcn UI
Supabase
Supabase Auth
Supabase Realtime
React Query / TanStack Query
Zustand (if state management needed)
Framer Motion
React Hook Form + Zod validation

The whole project should be production-ready and structured properly.

PROJECT GOAL

We are organizing a village cricket tournament called:

Farara Premier League (FCL)

This tournament is similar to IPL but for our village.

We need a full digital portal where:

Superadmin can manage the whole tournament
Public users can view all tournament data
Live scores update in realtime
Team standings automatically update
Statistics are calculated automatically
Every season’s data is stored separately
Sponsors can be promoted on public portal

The portal should feel like a real cricket league website.

The UI quality should feel inspired by:

IPL
Cricbuzz
ESPN Cricinfo
Pro Kabaddi
ISL
Fantasy sports apps
CORE REQUIREMENT

IMPORTANT:

The entire platform must be built with a season-first architecture.

Every data entry must belong to a season.

Examples:

Teams belong to a season
Players belong to a season
Matches belong to a season
Points table belongs to a season
Sponsors belong to a season
Statistics belong to a season

When the system is first initialized:

Superadmin must create a season
All tournament operations must happen under selected season

Examples:

FCL 2026
FCL 2027
FCL 2028

The public portal should allow switching between seasons.

USER ROLES
1. SUPERADMIN

Only one admin role needed initially.

Superadmin can:

Login securely
Manage seasons
Manage teams
Manage players
Upload team logos
Upload player images
Create matches
Schedule matches
Update toss
Update innings
Update score ball-by-ball
Manage sponsors
Manage points table manually if needed
Publish match results
Manage tournament settings
Control homepage banners
Add announcements/news
Upload gallery images
Generate reports
PUBLIC PORTAL FEATURES

Public users can only view data.

No editing permissions.

Public portal should include:

HOME PAGE
Hero section
Tournament branding
Live matches
Upcoming matches
Recent results
Sponsor banners
Featured teams
Points table preview
Top players
Match highlights
Announcements/news
Gallery section
TEAMS PAGE

Show:

Team logo
Team name
Captain
Matches played
Wins
Losses
Net run rate
Points

Clicking team opens:

Team profile page
Squad list
Team statistics
Match history
PLAYERS PAGE

Show:

Player image
Name
Team
Role
Runs
Wickets
Strike rate
Economy
Matches played

Player profile should include:

Batting stats
Bowling stats
Match history
Season stats
MATCHES PAGE

Sections:

Live matches
Upcoming matches
Completed matches

Match card should show:

Team logos
Team scores
Match status
Overs
Toss info
Venue
Match result
LIVE SCORE SYSTEM

This is extremely important.

Need realtime live scoring system similar to Cricbuzz basic version.

Features:

Ball-by-ball updates
Over summaries
Scorecard
Current batsmen
Current bowler
Partnership
Fall of wickets
Extras
Run rate
Required run rate
Match commentary
Match timeline

Admin should be able to update scores from admin panel.

Public portal should auto-update in realtime using Supabase realtime subscriptions.

POINTS TABLE

Must automatically calculate standings.

Columns:

| Team Logo | Team Name | Matches | Wins | Losses | NRR | Points |

Rules:

Win = 2 points
Loss = 0
Tie = configurable

Should auto-update after match completion.

Must look visually premium like IPL standings.

SPONSOR MANAGEMENT

Admin can:

Add sponsor
Upload logo
Add website link
Add sponsor category
Add banner image

Public portal should display:

Main sponsors
Gold sponsors
Silver sponsors
Match sponsors

Clickable sponsor cards.

ADMIN PANEL

Need complete admin dashboard.

Dashboard Widgets
Total teams
Total players
Total matches
Live matches
Completed matches
Total sponsors
Season statistics

Charts:

Runs scored
Top scorers
Match statistics
MATCH MANAGEMENT

Admin should:

Create fixture
Select teams
Assign venue
Set date/time
Start match
Update toss
Select batting first
Manage innings
Update score live
PLAYER STATISTICS SYSTEM

Need automatic statistics calculation.

Track:

Total runs
Balls faced
Fours
Sixes
Strike rate
Wickets
Economy
Overs bowled
Catches
Run outs
MVP awards

Leaderboards:

Orange cap
Purple cap
Most sixes
Best strike rate
DATABASE ARCHITECTURE

Use Supabase PostgreSQL.

Design proper scalable schema.

Need tables for:

seasons
teams
players
team_players
matches
innings
overs
balls
scorecards
standings
sponsors
venues
match_events
player_statistics
announcements
gallery
admins

Need:

Proper foreign keys
Cascading rules
Optimized indexes
Realtime subscriptions
Row Level Security (RLS)

Generate complete SQL schema.

AUTHENTICATION

Use Supabase Auth.

Admin login only.

Requirements:

Secure login
Protected admin routes
Middleware auth
Session persistence

Public routes remain open.

UI / UX REQUIREMENTS

UI should feel modern and premium.

Design inspiration:

IPL website
Cricbuzz
Dream11
ESPN Cricinfo

Use:

Dark cricket theme
Gradient cards
Glassmorphism where appropriate
Cricket-style score widgets
Team branding colors
Smooth animations

Must be:

Fully mobile responsive
Tablet optimized
Desktop optimized
MOBILE EXPERIENCE

Very important.

Most village users will access from mobile.

Need:

Bottom navigation
Mobile scorecards
Swipeable sections
Fast loading pages
Optimized images
Responsive tables
REALTIME FEATURES

Use Supabase realtime.

Realtime updates for:

Live scores
Match events
Commentary
Standings
Match status

Public users should see updates instantly without refresh.

PERFORMANCE REQUIREMENTS
Server-side rendering where needed
Optimized queries
Pagination
Lazy loading
Image optimization
SEO optimization
Fast page load
SEO REQUIREMENTS

Need proper SEO for public portal.

Include:

Dynamic metadata
Open Graph
Sitemap
Structured data
Team pages SEO
Match pages SEO
FILE STRUCTURE

Create professional scalable folder structure.

Need separation for:

components
modules
services
hooks
lib
types
schemas
actions
server functions
REQUIRED PAGES
PUBLIC
Home
Teams
Team Details
Players
Player Details
Matches
Match Details
Live Match
Points Table
Sponsors
Gallery
News/Announcements
ADMIN
Dashboard
Seasons
Teams
Players
Matches
Live Scoring
Sponsors
Gallery
Settings
REQUIRED COMPONENTS

Create reusable components for:

Team cards
Match cards
Score widgets
Leaderboards
Points table
Sponsor banners
Statistics cards
Player profile cards
Live commentary feed
API REQUIREMENTS

Build scalable API architecture.

Need:

REST APIs
Validation
Error handling
Type-safe responses
Pagination
Filtering
Search
DELIVERABLES

I want Claude Code to generate:

Complete project structure
Database schema
Supabase setup
Authentication setup
Full UI implementation
Public portal
Admin panel
Realtime live scoring
Responsive design
API routes
Reusable components
Production-ready architecture
Deployment instructions
Environment setup
SQL migrations
Seed data
README documentation