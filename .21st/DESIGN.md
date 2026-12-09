# Syllabus AI design context

The study workspace uses warm ivory (#eeece3), ink teal (#204d44), and muted terracotta (#984d37). The stacked-page mark in public/favicon.svg identifies the landing page, setup, and workspace. Text labels accompany the navigation and action icons.

The shared tokens in src/index.css define frosted surfaces, light edges, inset highlights, and soft elevation. Primary actions use dark teal with ivory text. The dashboard's featured study topic uses tinted teal glass. Contrasting red identifies destructive controls and errors.

Geist Variable carries controls and body copy. Locally bundled Instrument Serif carries display titles. Monospace type distinguishes dates and compact labels. The dashboard pairs the next topic with its course completion, and the sidebar links to the nearest upcoming exam.

The landing page shows a sample week over a notebook photograph. Visitors can choose a subject, filter by day, and mark sample topics complete in either planner view. Completion updates the live progress bar and can be reset. A Base UI tabbed walkthrough describes the three planning steps. Local planning is available directly from the main action. Sign-in uses the Base UI provider dialog. On narrow layouts the calendar shows all seven weekdays and an agenda for the selected date.

The notebook photograph is bundled as src/assets/study-notebook.webp. [Source photograph](https://images.unsplash.com/photo-1455390582262-044cdead277a)

Framer Motion animates the landing introduction, sample controls, and workspace navigation. CSS handles form, chart, and dialog effects. Both respect the reduced-motion preference. Keyboard users can skip to content, dismiss menus and dialogs, and resume from their trigger.

New subjects and sample courses use muted colors from the palette. The visual theme is defined in the frontend. Stored subject colors and study records are retained.
