# Forest Healer

**Where traditional medicine meets technology**

Forest Healer is a full-stack educational web application for exploring medicinal plants alongside their cultural, ecological, and growing contexts. A responsive browser experience is served by Express, plant records live in SQLite, and an optional server-side Anthropic integration powers the garden guide.

> **Educational use only, not medical advice.** Plant information is introductory and does not diagnose, prevent, or treat any condition.

## Features

- Responsive botanical landing page, animated garden scene, and day/night scene toggle
- Searchable SQLite-backed library of 20 plants
- Plant details with uses, cultural notes, ecological roles, growing tips, cautions, and source references
- Homepage statistics, four impact highlights, a dedicated references page, and downloadable plant profile PDFs
- Favorites saved in browser local storage
- Five-question quiz with progress and score feedback
- Garden guide using Claude when configured, otherwise a local database-matching response
- Admin panel for password-protected plant creation, editing, and deletion
- Sustainability and project-abstract sections
- Keyboard navigation, visible focus, reduced-motion support, and safe text rendering

## Screenshots

The screenshots below show the application UI and its main features.

<details>
<summary>Homepage and plant library</summary>

<img src="screenshots/Homepage.png" alt="Forest Healer homepage" width="900">
<img src="screenshots/plant1.png" alt="Plant library overview" width="900">
<img src="screenshots/plant2.png" alt="More plants in the library" width="900">
<img src="screenshots/Plant_search.png" alt="Searching the plant library" width="900">
<img src="screenshots/PopUp_of_plant.png" alt="Plant detail dialog" width="900">
<img src="screenshots/plant_ProfileDownload.png" alt="Plant profile and PDF download" width="900">

</details>

<details>
<summary>Garden guide and quiz</summary>

<img src="screenshots/Chatbot.png" alt="Garden guide chat" width="900">
<img src="screenshots/Quiz1.png" alt="Quiz question 1" width="900">
<img src="screenshots/Quiz2.png" alt="Quiz question 2" width="900">
<img src="screenshots/Quiz3.png" alt="Quiz question 3" width="900">
<img src="screenshots/Quiz4.png" alt="Quiz question 4" width="900">
<img src="screenshots/Quiz5.png" alt="Quiz question 5" width="900">
<img src="screenshots/Quiz_Score.png" alt="Quiz score screen" width="900">

</details>

<details>
<summary>Mobile view, admin, references, and tests</summary>

<img src="screenshots/MobileView.png" alt="Forest Healer on a mobile viewport" width="450">
<img src="screenshots/Admin_pannel.png" alt="Admin sign-in page" width="900">
<img src="screenshots/Reference.png" alt="Plant information references page" width="900">
<img src="screenshots/Test_cases.png" alt="Automated test results" width="900">

</details>

## Technology

- Node.js, Express, and vanilla HTML/CSS/JavaScript
- SQLite through `better-sqlite3`
- `dotenv` for local server configuration
- Optional Anthropic Claude API through `@anthropic-ai/sdk`
- Node's built-in test runner for API integration tests

## Project structure

```text
forest-healer/
├── data/                       # Local SQLite database (generated; ignored by Git)
├── docs/                       # Schema, API, architecture, modules, and diagrams
├── old_version/                # Preserved starter project
├── public/                     # Public site, admin UI, references, and shared theme
├── report_assets/              # Report-ready requirements, features, and guides
├── tests/                      # API tests and test-case record
├── .env.example                # Environment variable template
├── db.js                       # Database connection and schema migration
├── seed.js                     # Twenty medicinal plant records
├── server.js                   # Express static server, APIs, and admin sessions
├── REPORT_CONTENT.md           # Twelve-chapter academic report draft
├── REPORT_NOTES.md             # Architecture summary and abstract mapping
└── package.json
```

## Get the source

```bash
git clone https://github.com/agr-alok23/forest-healer-virtual-garden.git
cd forest-healer-virtual-garden
```

Then follow the local setup steps below. Update the GitHub URL if you publish this project under a different account or repository name.

## Run locally

1. Use Node.js 22 or newer and open a terminal in the project folder.
2. Install packages and seed the database:

   ```bash
   npm install
   npm run seed
   ```

3. Configure the admin password (recommended before using the admin panel):

   - Copy `.env.example` to `.env`.
   - Set `ADMIN_PASSWORD` to a unique password. Do not share or commit `.env`.
   - Optionally set `ANTHROPIC_API_KEY` to enable Claude; leave it blank for the local guide.

4. Start the server:

   ```bash
   npm start
   ```

5. Open **http://localhost:3000**. Open **http://localhost:3000/admin.html** to manage plants.

The server uses port `3000` by default. Keep its terminal open while using the site; press **Ctrl+C** to stop it. Without `ADMIN_PASSWORD`, admin login is intentionally disabled. The database is stored locally in `data/plants.db`.

## Optional Claude setup

Add your Anthropic key to the server's `.env` file:

```dotenv
ANTHROPIC_API_KEY=your_key_here
```

Restart the server after changing `.env`. The key stays on the server and is never placed in front-end code. The AI guide is limited by its system prompt to medicinal-plant education, receives the plant database as context, and adds the educational-use notice. API use may incur charges. Without a key, the local keyword-matching guide continues to work.

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/plants` | List all plant records |
| `GET` | `/api/plants?q=neem` | Search common/scientific names, tags, region, or uses |
| `GET` | `/api/plants/:id` | Read one plant by slug ID |
| `POST` | `/api/chat` | Send `{ "message": "Tell me about Tulsi" }` to the guide |
| `GET` | `/api/admin/session` | Check whether admin is configured and the current session is authenticated |
| `POST` | `/api/admin/login` | Sign in with `{ "password": "..." }` |
| `POST` | `/api/admin/logout` | End the current admin session |
| `GET` | `/api/admin/plants` | List records (admin session required) |
| `POST` | `/api/admin/plants` | Add a record (admin session required) |
| `PUT` | `/api/admin/plants/:id` | Update a record (admin session required) |
| `DELETE` | `/api/admin/plants/:id` | Delete a record (admin session required) |

Full request/response examples and status codes are in [docs/api_documentation.md](./docs/api_documentation.md).

## Tests

The API integration suite expects the server to be running with `ADMIN_PASSWORD` set. Set `TEST_ADMIN_PASSWORD` in the test shell to the same value, then run:

```bash
npm test
```

The suite uses Node's built-in test runner and removes its temporary test record. Detailed cases and the observed results are recorded in [tests/test_cases.md](./tests/test_cases.md).

## Educational sources

Plant records include discovery references to the Ministry of AYUSH, National Medicinal Plants Board (NMPB), and WHO's *Monographs on Selected Medicinal Plants*. These are institutional starting points; their inclusion does **not** claim that every cited institution has individually reviewed every plant entry or that every species is covered by the WHO monographs. See the project documentation for limitations and future citation work.
