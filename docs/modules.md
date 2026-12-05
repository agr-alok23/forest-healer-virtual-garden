# Application modules

## 1. Public presentation module

**Files:** `public/index.html`, `public/style.css`, `public/app.js`

Builds the responsive visitor experience: header and navigation, hero, botanical scene, library cards, guide, quiz, sustainability content, abstract, footer, and accessible plant-details dialog. The browser requests records from the API rather than embedding the plant catalogue in the page. CSS supplies the botanical design and reduced-motion behavior; JavaScript coordinates interactions and animations.

## 2. Interactive garden module

**Files:** `public/index.html`, `public/app.js`, `public/style.css`

Renders one tappable control per record in the garden illustration. The scene includes day/night state, sky decoration, pollinator animation, tooltips, and plant sway. Selecting a plant opens the same detail dialog as selecting a library card.

## 3. Plant library and favorites module

**Files:** `public/app.js`, `/api/plants`, `/api/plants/:id`

Loads the 20 seeded records, filters by a search query, renders cards and loading placeholders, and requests full details when the user opens a plant. Favorites are stored by plant ID in browser local storage and can be filtered in the library. Text from records is placed through DOM text APIs to avoid interpreting it as HTML.

## 4. Guide module

**Files:** `public/app.js`, `server.js`, `seed.js`

The browser sends a chat message to `/api/chat`, shows a typing state, and renders each reply with the educational notice. The server validates requests, then uses local keyword matching or the optional Anthropic SDK. The AI system prompt limits the guide to plant-related education and receives the plant catalogue as context.

## 5. Quiz module

**Files:** `public/index.html`, `public/app.js`, `public/style.css`

Presents five multiple-choice plant-learning questions, disables duplicate answers, marks correct/incorrect choices, updates an accessible progress bar, calculates a score, and offers a restart. Score/confetti animations respect reduced-motion preferences.

## 6. Server and API module

**Files:** `server.js`

Express serves the static front end and provides JSON endpoints for plants, chat, and admin operations. It validates message length and admin form fields, returns explicit HTTP errors, uses parameterized/prepared SQLite queries, and applies login-attempt throttling and same-origin checks to admin operations.

## 7. Database and seed module

**Files:** `db.js`, `seed.js`, `data/plants.db`

Creates the `plants` table, migrates existing databases by adding the `source` column, and transactionally seeds or updates 20 educational plant records. The SQLite database is local and ignored by Git.

## 8. Administration module

**Files:** `public/admin.html`, `public/admin.css`, `public/admin.js`, `server.js`

Provides a password sign-in screen and an editor/list for adding, editing, and deleting records. The browser never stores the admin password beyond the login submission; the server issues an HttpOnly session cookie and requires the session for record-management routes. The admin page is responsive and communicates status through accessible live regions.

## 9. Documentation and verification module

**Files:** `docs/`, `report_assets/`, `tests/`, `REPORT_CONTENT.md`

Describes the database, endpoints, system architecture, modules, requirements, test plan/results, and academic report content. Automated integration cases are implemented using Node's built-in `node:test` runner. Browser verification covers the user-facing and admin workflows documented in the test-case record.

## Key module relationships

```mermaid
flowchart TD
    UI[Public and admin browser modules] --> API[Express route module]
    API --> DB[(SQLite database)]
    API --> CHAT[Local matching or Anthropic adapter]
    UI --> LOCAL[(Browser local storage<br/>favorites)]
    SEED[Seed and migration modules] --> DB
    DOC[Documentation and tests] -. describe / verify .-> UI
    DOC -. describe / verify .-> API
    DOC -. describe / verify .-> DB
```
