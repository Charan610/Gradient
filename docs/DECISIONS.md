# Gradient decisions

## Phase 1 — Language-specific study material

I select exercises, checks, recall prompts and readings when displaying a module.
This keeps module IDs and completed work stable when a student changes language.
The C++ foundations reuse the existing daily guidance so the course and module
teach the same material. Both module cards and lesson pages use the same resource
filter. Shared algorithm exercises stay shared when they work in either language.

The original catalog and version 1 backups keep their identifiers. Topic links
replace the general C++ indexes in the UI without changing stored assignments.

## Phase 2 — One C++ course

The course groups lessons by topic while Continue uses the existing sequence.
Lesson 25 belongs under Basics and unlocks after 24. This keeps saved checkpoints
valid and prevents skipping required lessons. Chapter counts come from the legacy
lesson map and existing completions. The display can grant credit without writing
a second progress record. Previously completed modules retain their credit.

Students can predict results and try recall before revealing answers. These
practice responses stay on the page. Existing notes and task evidence remain
the places to save work. The worked programs include input and expected output
so the same examples can be compiled and checked outside the browser.

## Phase 3 — Student-facing clarity, two-row course navigation, and Home contrast

I removed the floating `HeroDepth` overlay and the unexplained `01 / 50` counter from `/`
so the preview heading and caption stay unobstructed and WCAG AA contrast passes with
zero violations on both desktop and mobile. A pure `display.ts` formatter maps internal
keys, module tracks, week bounds, and durations into plain labels while preserving every
underlying catalog ID, storage key, and version 1 backup record. Long modules display hours
and session estimates computed from the learner's own daily budget (`300 min` at
`90 min/day` renders as `5 h, about 4 sessions`). On `/app/subjects`, merging My path
with the grouped lessons under a single primary `Continue` CTA eliminates the extra
navigation row while preserving access to C++ chapters, Java tracks, Practice, and outlines.

### Phase 3 follow-up — Clearer lessons and progress

Today shows the current lesson first and separates the next preview from the
main action. Course rows keep their labels and status together on narrow screens.
The first roadmap checklist follows the selected language so Java students can
practise with the tools they use in class.

Projects, Career and Internships count the same ten core milestones. Acceptance
checks have their own total. Reading the current milestone flag first and falling
back to the older code preserves saved progress, including an explicit uncheck.
No storage keys or backup formats changed.

## Phase 4 — Smaller downloads and private loading

The header used to pull every lesson and practice problem into every workspace.
Search now loads when opened. Today, Courses and progress summaries use small
indexes generated from the same validated source as the detailed readers.
The scheduler keeps the fields needed to select tasks, reading times and links.
Shared navigation no longer preloads every destination in the background.
The browser database SDK loads only for remote progress operations.

Account verification still runs before the workspace mounts. A neutral skeleton
fills that wait without reading the previous student's progress. No storage
keys, account boundary or backup format changed. The unused 3D components and
their packages were removed after checking the separate video project.

On a cold production visit the browser could check a radio button before React
attached the prediction handler. The demo keeps its fieldset disabled through
that brief interval so an accepted selection always enables the check button.
