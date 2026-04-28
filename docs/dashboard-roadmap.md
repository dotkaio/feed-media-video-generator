# Dashboard Build Roadmap

## Goal

Build a complete operations dashboard for short-form video generation and social publishing across TikTok, YouTube Shorts, Instagram Reels, Facebook Reels, Snapchat Spotlight, and Pinterest Idea Pins.

## Scope

- In: dashboard UI scaffold, analytics pages, social-post management pages, typed mock data, and explicit implementation TODO contracts.
- Out: live integrations with social APIs, authentication, persistent database schema, and background queue workers.

## Action items

[ ] Create route shell and page hierarchy under `app/dashboard`.
[ ] Implement `lib/dashboard/types.ts` as the single source of truth for dashboard domain models.
[ ] Implement `lib/dashboard/mock-data.ts` with realistic data fixtures for jobs, posts, and analytics trends.
[ ] Implement `computeOverviewKpis`, `rankPlatformsByViews`, and data selectors in `lib/dashboard/services.ts`.
[ ] Build Overview page with control-panel forms for generation, quality, dimensions, filters, and distribution.
[ ] Build Analytics page with KPI cards, daily trend tables, and per-platform ranking matrix.
[ ] Build Posts page with queue table, post composer fields, and publishing status panels.
[ ] Add TODO contracts for `VideoGenerationOrchestrator`, `SocialPublisher`, and `AnalyticsSnapshotService`.
[ ] Add API route stubs for `/api/dashboard/generation`, `/api/dashboard/posts`, and `/api/dashboard/analytics`.
[ ] Wire persistent storage and schedule workers, then replace mock selectors with real repositories.

## Completion criteria

- Every dashboard page renders from typed data without runtime errors.
- Control panel includes full field coverage for generation and distribution decisions.
- TODO contracts are specific enough to implement directly in subsequent tickets.
