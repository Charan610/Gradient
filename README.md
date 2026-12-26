# GRADIENT — Personal Study Workspace

A browser-local learning companion for undergraduate programming preparation. Keep the existing learning-day sequence: a lesson advances when its required tasks are marked complete, not when a calendar day passes.

## What works today

- 30 C++ Foundations lessons and 20 introductory DSA in C++ lessons, with exercises, example checks, recall explanations, and hints.
- Session-budget guidance: a learning day can span multiple shorter sessions.
- Sequential completion, multiline lesson notes and task evidence, resume links, maintenance mode, and an explicit end-of-lessons screen.
- Recall spacing of 1, 3, 7, 21, and 45 learning steps from the latest attempt. Completing lessons advances the step; an explicit next-set action supports recall after the courses end.
- Local application tracking, project notes, self-assessed phase rubrics, and metrics derived from saved lesson records.
- JSON export of local workspace records, including tasks, reviews, gates, and project notes; local reset.

## Limits

Beyond P0 and the 20 guided DSA lessons in P2, roadmap material remains self-directed outlines. The DSA path introduces the basics; it does not complete all Phase 2 topics. Tasks and rubrics are self-assessed: the app does not grade code, verify repository evidence, or certify interview readiness. Practice includes optional browser-based tracing. Resource links and chapter labels can change; the unit tests do not verify live URLs.

The study UI uses browser-local records scoped to the current workspace. Supabase stores account identity, optional password hashes, and account preferences; it does not automatically sync study progress. Sign-in uses HttpOnly cookies. Settings provides version-1 JSON export and a validated restore preview. Keep a separate backup before clearing browser data. Resetting local progress does not delete the remote account.

Completion uses an internal recovery record so a failed browser-storage write can finish on retry or reload. Portable backups keep their existing record IDs and format. During a connection or storage error, a previously verified workspace in the current tab can export a read-only recovery copy without switching identities.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. For a separate test workspace use `npm run dev -- --port 3100`; browser storage is origin-specific.

```bash
npm test
npx tsc --noEmit
npm run build
```

The regression suite covers sequence validation, evidence preservation, concurrent task saves, repeat completion, review retention/rescheduling, local export/reset, and maintenance mode. Browser verification is documented in `docs/PRODUCT_REVIEW.md`.

## Generated study indexes

Installation, development startup, tests and production builds generate
`src/lib/generated/` from the curriculum using `scripts/build-study-index.ts`.
Run `npm run study-index` after changing curriculum data while the dev server
is running. Edit the source catalog and lesson drafts directly. The generated
files are ignored by Git. Browser pages should import only the readers they need.

## Content

`src/lib/db/study-guidance.ts` and `src/lib/db/dsa-curriculum.ts` contain the original exercises and recall explanations. `src/lib/db/curriculum-data.ts` supplies the roadmap, modules, and resource catalog. Start with the assigned resource rather than accumulating courses.

Learning references consulted during the improvement pass: [LearnCpp loop explanation](https://www.learncpp.com/cpp-tutorial/introduction-to-loops-and-while-statements/) and [Harvard CS50 debugging practice](https://cs50.harvard.edu/x/2025/practice/debug/). Exercises in this project are original self-check prompts, not copied course assignments.

## Course library and navigation

Open `/app/subjects` for six course tracks. C++ has 30 guided lessons and DSA in C++ has 20. SQL, CS core, backend, and AI remain self-directed outlines with resource shelves and browser-local saved interests. Saved interests do not subscribe to notifications. Search or filter lessons, revisit completed work, and preview future lessons. Press Ctrl+K (Windows/Linux) or Command+K (macOS) to search lessons, courses, phases, projects, and resources. Use arrow keys and Enter or normal Tab navigation.

The responsive UI is checked from 390px to 2560px, with scrolling sidebar navigation on short desktop windows. Course guidance lives in `src/lib/db/course-guides.ts`; library filtering and workspace search have dedicated regression tests.


## Moving study progress between devices or website addresses

In Settings, export your study records as JSON, then open Settings on the destination browser or deployed site and choose **Restore a study backup**. Localhost and the production domain have separate browser storage. Restore validates the complete version 1 backup, asks before replacing study records, and rolls back writes if browser storage fails. Theme settings and unrelated browser records are preserved. Keep the JSON file private because it contains notes and task evidence. Backups are limited to 5 MB; this is a manual transfer, not cloud sync.


See [the interaction checklist](docs/INTERACTION_CHECKLIST.md) for loading states, optimistic saves, Undo, mobile search, cache refresh, keyboard accessibility, and browser-specific enhancements.

## First C++ setup and current improvement phase

Open `/setup/cpp` for compiler setup, a first build, and troubleshooting on macOS, Windows, or Linux. Setup commands refer to official vendor documentation; the Windows route uses the MSYS2 UCRT64 terminal.

Home offers a gentle backup prompt after meaningful progress, with one-click download and a Later option. Settings previews restore before replacing the current workspace. See [Phase 1 delivery](docs/PHASE1_DELIVERY.md) for the verified flows and remaining Phase 2/3 work.

The requested Elaya design skills are installed in `.agents/skills`. Use their relevant guidance for future design work while preserving Gradient’s explicit calm identity and honest feature descriptions.

Phase 2 verification and known limits are recorded in `docs/PHASE2_DELIVERY.md`.

## Phase 3 design and public metadata

The UI uses locally served Manrope (license in public/fonts/OFL.txt), a flat surface system and keyboard-accessible navigation/search. Public metadata, favicon/social cards, sitemap, privacy, terms and a branded 404 are included. Private workspace and sign-in routes are marked noindex. Set NEXT_PUBLIC_SITE_URL to the actual production origin when deploying; local fallback is http://localhost:3000. See docs/PHASE3_DELIVERY.md for audit results and remaining validation limits.

## Workspace navigation

Use the sidebar or the navigation menu on smaller screens. Search with Ctrl+K or Command+K to open a specific problem, exercise, lab or deck. Today offers shortcuts and recent notebook entries. Progress keeps independent study totals separate from the guided sequence. The optional plans work alongside the main sequence. Checklist marks are scoped to your workspace and included in version 2 study backups. A checked item does not advance a lesson or count as a solved problem. For matching DSA questions, logging an attempt uses the same record as the DSA course. Other links open external resources. Prompt text is copied locally on request.

The editable study material in `src/lib/practice/` consolidates these public projects from the same account.

- [CourseCairn](https://github.com/Charan610/COURSE-CAIRN) supplies 48 weeks of C++ and DSA, 36 weeks of backend practice, and three published system design lessons with quizzes.
- [DSA Guide](https://github.com/Charan610/DSA-GUIDE) supplies five practice challenges and pitfalls, with step-by-step examples in Gradient.
- [CSE website](https://github.com/Charan610/cse-website) supplies CS, web and DSA topic checklists.
- [Motivation Code](https://github.com/Charan610/website-motive-code) supplies four study prompts.

Keep unit IDs and task positions stable when editing. Saved checks use the unit ID and zero-based task position. These are snapshots of study content. Prior study records from other apps are not imported.

### Where to find each feature

| Area | What you can do |
| --- | --- |
| [Learn](https://gradient-inky.vercel.app/app/subjects) | Follow a course, check your roadmap or open a self-paced study plan. Resources includes tools, prompts and study methods. |
| [Problems](https://gradient-inky.vercel.app/app/problems) | Browse 300 DSA problems, 31 pattern guides, five drills and ten supplemental problems. Expand a problem to log an attempt, take notes or write code. |
| [Visual labs](https://gradient-inky.vercel.app/app/labs) | Edit inputs for 50 algorithms, compare eight system models or trace C++ and Python. Save a session to reopen its inputs and position. Run saved code again to regenerate its trace. |
| [Projects](https://gradient-inky.vercel.app/app/projects) | Work on active projects or choose a new brief from Project ideas. |
| [Review](https://gradient-inky.vercel.app/app/review) | Clear the scheduled queue or choose one of nine independent flashcard and quiz decks. |
| [Career](https://gradient-inky.vercel.app/app/career) | Prepare for interviews, explore internships and placements, or track applications. |
| [Notebook](https://gradient-inky.vercel.app/app/notebook) | Filter saved sessions, bookmarks, notes and quiz results. Remove individual records or export a complete study backup in Settings. |

Older links under `/app/subjects/practice` redirect to the corresponding section. The underlying records and IDs are unchanged. The focus timer stays active across workspace navigation and resets on a full page reload. Use **Save session** before leaving an editor or switching languages. Problem drafts are separate per language. The notebook uses the existing workspace lock, restore revision and version 2 backup validator. A notebook can hold up to 1.5 MB of JSON within the overall 5 MB backup limit. Save only non-sensitive examples.

### Integration notes

The algorithm engine, diagrams, system models and tracing components in `src/lib/labs` and `public/practice` were adapted from CourseCairn. The C++ interpreter supports a bounded teaching subset. Python loads Pyodide on demand from jsDelivr inside a sandboxed frame and disposable worker. The frame has its own content security policy. Neither runner submits solutions for scoring. The system models use illustrative numbers.

Study plans use content from the four public sources above. Problem filtering, per-language scratch work, focus sessions and notebook features use Gradient's own UI and storage. Private study datasets, unrelated services, external accounts and separate deployment configurations were excluded.

Run `npm test`, `npx tsc --noEmit` and `npm run build` to check changes. The lab tests exercise every preset and simulation mode, pattern mappings, bounded C++ execution, quiz choices and account isolation. In a browser, also verify Python loading, a saved session after reload, and notebook records in a downloaded study backup.
