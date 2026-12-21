# Curriculum Resource & Problem Verification Report (A2)

- **Date checked**: `2026-12-20`
- **Owner**: A2 Curriculum Resource Verifier Agent
- **Scope**: `src/lib/curriculum-drafts/` only (`verified-resources.ts`, `problem-catalog.ts`, `verification-report.md`)
- **Verification methods**:
  - Direct `curl -sSL` HTTP status + final URL (redirect) + HTML `<title>` inspection with desktop Chrome User-Agent.
  - `curl -sSL --compressed` for gzip-only responses (`amazon.jobs`).
  - `search_web` only when a site returned an HTTP 403/400 anti-bot/Cloudflare challenge (`leetcode.com`, `cloudflare.com`, `runestone.academy`, `uber.com`, `metacareers.com`, `baeldung.com`) or timed out (`15445.courses.cs.cmu.edu`). No anti-bot challenges were bypassed.
  - No copyrighted/paywalled course prose or code was copied. Only original metadata, chapter labels, URLs, access flags, and canonical problem keys were recorded.

## 1. Registry Summary (`verified-resources.ts`)

- **Total unique verified resources**: **337** (0 duplicate IDs, 0 duplicate URLs)
- **Legacy `RESOURCES` (R01–R41) coverage**: **41 / 41** mapped via `legacyResourceId`
- **Access level breakdown**:
  - `free`: **240**
  - `freemium`: **90** (all have a `fallbackResourceId` pointing to a `free` / `account_free` resource)
  - `account_free`: **6** (free content, account required to submit/save interactive progress)
  - `paid`: **1** (`res-am-sd-url-shortener-paid`, recorded strictly as a control reference with `isPremium: true` and free fallback `res-roadmap-proj-url-shortener`)
- **Verification method breakdown**:
  - `http_curl`: **316**
  - `http_curl_redirect`: **10**
  - `search_web_bot_gated`: **7**
  - `http_curl_gzip`: **2**
  - `http_curl_transient_retry`: **1**
  - `search_web_timeout`: **1**
- **Domains covered**:
  - `cpp_foundations` (35), `java_foundations` (31), `dsa_primary` (45), `dsa_alternative` (31), `sql_dbms` (24), `git_github` (21), `os` (12), `networks` (12), `backend_fastapi` (24), `backend_spring` (10), `frontend_fullstack` (2), `roadmap_projects` (17), `testing_devops_security` (9), `system_design_lld` (40), `career_aptitude` (22), `ai_elective` (2).

## 2. AlgoMaster Free vs. Premium Audit (`2026-12-20`)

Direct inspection of Next.js App Router RSC metadata and rendered SSR pages on `algomaster.io`:

| Course / Path | Findings | Policy Applied |
| --- | --- | --- |
| **DSA Text Course** (`/learn/dsa/*`, 966 slugs) | Explicitly displays notice: *"As of December 1, 2026, the text-based version of this course is completely free, including the full DSA patterns practice."* Premium upsell remains for video, audio ("Unlock Audio"), company tags, AI features, and unlimited judge submissions. | Marked `freemium` (text free, extras paid). Paired with free Striver takeUforward / USACO fallbacks. Used as primary DSA text course per D04. |
| **DSA Patterns Sheet** (`/practice/dsa-patterns`, 600 problems across 37 patterns) | Live RSC JSON contains all 600 unique LeetCode slugs tagged across `am_75` (75), `am_150` (150), `am_300` (300: 48 Easy, 196 Medium, 56 Hard), and `am_600` (600). Zero duplicates across all 600. | Selected `am_300` tier per D04, plus 4 classic Easy `am_600` warmups (`two-sum`, `contains-duplicate`, `valid-anagram`, `binary-search`) for beginner Week 1–4 ramp. |
| **Java Course** (`/learn/java/*`, 442 slugs) | Sample chapters (`course-setup`, `arrays-basics`, `classes-and-objects`, `hashmap`, `generics-basics`, etc.) returned HTTP 200 SSR HTML (17k–27k chars) with **no hard text paywall observed**, **no `isPremium` flag in sidebar**, and **no explicit perpetual-free banner** (unlike DSA), while showing site-wide AlgoMaster Premium promos and locked audio. Pricing tiers ($39/mo, $99/yr, $199 lifetime) exist on the platform. | Marked `freemium` (not assumed guaranteed-free). **Official Oracle `dev.java/learn/*` (`free`) is assigned as primary / fallback** for every Java lesson. |
| **System Design** (`/learn/system-design/*`, 186 slugs) | Sidebar RSC explicitly encodes `isPremium`: **50 chapters `isPremium: false`** (Core Concepts, Networking, Load Balancers, Rate Limiting, AuthN/AuthZ, JWT, Messaging, Caching, ACID, Indexing, Sharding, Observability), **93 chapters `isPremium: true`**, 43 unflagged. Note: `design-url-shortener` (`isPremium: true`) still renders article markup in raw SSR HTML, confirming SSR presence alone does not guarantee free interactive access. | Only `isPremium: false` chapters referenced (marked `freemium` with free fallbacks to System Design Primer / PostgreSQL / MDN / Beej). `design-url-shortener` recorded strictly as `paid` control (do NOT require). |
| **Low-Level Design** (`/learn/low-level-design/*`, 136 slugs) | Sidebar RSC encodes **53 chapters `isPremium: true`**, **83 unflagged**, 0 explicit `isPremium: false`. Note: `/learn/lld/course-introduction` works for the intro hub, while individual chapters live under `/learn/low-level-design/<slug>`. | Unflagged OOP/SOLID/Strategy pages marked `freemium` and paired with free primaries (Wikipedia SOLID, Dev.java OOP, Refactoring Guru Design Patterns). |

## 3. Existing Legacy URLs (`R01–R41`, `dsa-curriculum.ts`, Career Portals)

- **Healthy HTTP 200**: R01–R09, R11–R16, R18–R26, R28–R35, R37–R41, all 9 `usaco.guide` links, all 6 `learn.microsoft.com` C++ STL links, all 3 `learncpp.com` lesson links, `huggingface.co` and `sbert.net`.
- **Gzip-encoded HTTP 200** (initial Python UTF-8 decode warning without `--compressed`, confirmed 200 with `--compressed`):
  - `R36` `https://www.amazon.jobs/en/jobs/10513277/...` (live May 2027 SDE Intern listing; keep `https://www.amazon.jobs/` as durable portal).
  - `https://www.amazon.jobs/`
- **Bot/WAF Challenge (verified live via `search_web`, NOT bypassed)**:
  - `R10` `https://leetcode.com/studyplan/leetcode-75/` — HTTP 403 Cloudflare (`account_free`; fallback: `res-am-dsa-patterns-300`).
  - `R27` `https://www.cloudflare.com/learning/dns/what-is-dns/` — HTTP 403 Cloudflare (`free`; fallback: `res-am-sd-dns`).
  - `https://runestone.academy/ns/books/published/cppds/Trees/TreeTraversals.html` (legacy `P2-D17`) — HTTP 403 challenge (`free`; fallback: `res-am-dsa-binary-tree`).
  - `https://www.metacareers.com/` — HTTP 400 (`free`; active portal confirmed via `search_web`).
  - `https://www.uber.com/us/en/careers/` — redirected to `https://jobs.uber.com/`, HTTP 403 challenge (`free`; active portal confirmed via `search_web`).
- **Connection Timeout (verified live via `search_web`)**:
  - `R17` `https://15445.courses.cs.cmu.edu/fall2025/schedule.html` — 20s timeout from this network; both Fall 2025 and Fall 2026 offerings confirmed live via `search_web`. Fallback: PostgreSQL docs chapters 11/13/14.
- **Redirects in legacy career portals (HTTP 200 final)**:
  - `https://careers.adobe.com/` → `https://careers.adobe.com/us/en`
  - `https://careers.salesforce.com/` → `https://www.salesforce.com/company/careers/?bc=OTH`
  - `https://jobs.apple.com/` → `https://www.apple.com/careers/us/`

## 4. Broken / Redirected URLs Caught During New-Provider Probing (Excluded from Catalog)

These candidate URLs returned 404 or redirected and were replaced with their verified canonical HTTP 200 targets:

| Probed URL | Result | Canonical Replacement Used |
| --- | --- | --- |
| `learncpp.com/cpp-tutorial/while-statements/` | 404 | `.../introduction-to-loops-and-while-statements/` (8.8, 200) |
| `learncpp.com/cpp-tutorial/introduction-to-debugging/` | 404 | `.../basic-debugging-tactics/` (3.4, 200) & `.../using-an-integrated-debugger-stepping/` (3.6, 200) |
| `learncpp.com/cpp-tutorial/welcome-to-object-oriented-programming/` | 301→200 | `.../introduction-to-object-oriented-programming/` (14.1, 200) |
| `learncpp.com/cpp-tutorial/classes-and-class-members/` | 301→200 | `.../member-functions/` (14.3, 200) & `.../introduction-to-classes/` (14.2, 200) |
| `developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Methods` | 404 | `.../Web/HTTP/Reference/Methods` (200) |
| `developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security` | 301→200 | `.../Web/Security/Defenses/Transport_Layer_Security` (200) |
| `docs.github.com/en/get-started/start-your-journey/about-github-and-git` | 301→200 | `.../start-your-journey/what-is-github` (200) |
| `docs.github.com/en/pull-requests/.../about-pull-requests` | 301→200 | `.../pull-requests/reference/pull-requests` (200) |
| `docs.github.com/en/actions/writing-workflows/quickstart` | 301→200 | `.../actions/get-started/quickstart` (200) |
| `junit.org/junit5/docs/current/user-guide/` | 301→200 | `https://docs.junit.org/6.1.3/overview.html` (JUnit 6.1.3 current) |
| `docs.docker.com/get-started/` | 301→200 | `https://docs.docker.com/learn/` (200) |
| `algomaster.io/learn/java/hello-world` | 404 | `.../learn/java/first-java-program` (200) |
| `algomaster.io/learn/java/control-flow` | 404 | `.../learn/java/if-else` (200) & `.../for-loop` (200) |
| `algomaster.io/learn/dsa/heap-introduction` | 404 | `.../learn/dsa/heaps-introduction` (200) |
| `algomaster.io/learn/dsa/trie-introduction` | 404 | `.../learn/dsa/tries-introduction` (200) |
| `algomaster.io/learn/dsa/graph-introduction` | 404 | `.../learn/dsa/graphs-introduction` (200) |
| `algomaster.io/learn/dsa/dijkstra-introduction` | 404 | `.../learn/dsa/dijkstras-algorithm` (200) |
| `algomaster.io/learn/dsa/lis-dp-practice` | 301→200 | `.../learn/dsa/longest-increasing-subsequence` (200) |
| `algomaster.io/learn/system-design/database-sharding` | 404 | `.../learn/system-design/sharding` (200) |
| `algomaster.io/learn/low-level-design/solid-principles` | 301→200 | `.../learn/low-level-design/srp` (200) |
| `refactoring.guru/solid-principles` & `/design-patterns/solid-principles` | 404 | `https://en.wikipedia.org/wiki/SOLID` (200) |
| `takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2` | 301→200 | `https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet` (200) |
| `takeuforward.org/data-structure/*` (legacy articles) | 301 or 404 | Canonical `takeuforward.org/blogs/data-structure-and-algorithm/<topic>/<slug>` discovered from `takeuforward.org/sitemap.xml` (all 16 cited articles verified HTTP 200) |
| `takeuforward.org/data-structure-and-algorithm/*` (stale search results) | 404 | Excluded; used only live HTTP 200 `/blogs/data-structure-and-algorithm/...` URLs |
| `baeldung.com/spring-boot` | 403 | Excluded; used official `spring.io/guides/*` and `docs.spring.io/*` (all 200) |
| `dev.java/learn/api/streams/` | 503→200 | Transient 503 on first probe, HTTP 200 on retry (noted on resource entry) |

All 11 OSTEP chapter PDFs (`cpu-intro`, `cpu-api`, `cpu-sched`, `vm-intro`, `vm-paging`, `threads-intro`, `threads-locks`, `threads-cv`, `threads-sema`, `threads-bugs`, `file-intro`) returned `HTTP 200` with `Content-Type: application/pdf`.

## 5. Problem Catalog Summary (`problem-catalog.ts`)

- **Total unique canonical problems**: **354** (`leetcode:<slug>`, **0 duplicates** verified programmatically)
- **DSA Core (`tier: 'core'`, Weeks 1–30)**: **220** problems (`Easy: 52`, `Medium: 144`, `Hard: 24`)
  - Cumulative weekly targets align exactly with `MASTER_PLAN.md`:
    - Month 1 (Week 4): **12**
    - Month 2 (Week 8): **40**
    - Month 3 (Week 12): **74**
    - Month 4 (Week 17): **115**
    - Month 5 (Week 21): **151**
    - Month 6 (Week 25): **186**
    - Month 7 (Week 30): **220**
- **DSA Stretch (`tier: 'stretch'`, Placement / 300-tier continuation)**: **84** problems (`Medium: 52`, `Hard: 32`)
  - Total DSA = **304** (all 300 problems from AlgoMaster `am_300` + 4 classic Easy `am_600` beginner warmups: `two-sum`, `contains-duplicate`, `valid-anagram`, `binary-search`).
- **SQL (`domain: 'sql'`, `tier: 'sql'`, tracked separately)**: **50** problems (`Easy: 32`, `Medium: 17`, `Hard: 1`) — complete **LeetCode Top SQL 50** across all 7 official groups, mapped to Weeks 6–23.
- **Verification note**: Direct curl to `leetcode.com` returns HTTP 403 Cloudflare challenge. All 304 DSA problem numbers/titles/slugs/difficulties/tags/lists were parsed from AlgoMaster's live `/practice/dsa-patterns` RSC metadata; all 50 SQL 50 problem numbers/titles/slugs were cross-verified against `search_web` results and public Top SQL 50 index headers (`1070`, `1731`, `1789`, `180`, `596`, `1907`, `2356` explicitly spot-checked via `search_web`). Every problem links to both a verified AlgoMaster DSA chapter URL (for DSA) and a verified Striver/takeUforward alternative URL.
