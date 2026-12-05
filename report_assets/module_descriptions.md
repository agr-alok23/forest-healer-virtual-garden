# Module descriptions

| Module | Responsibility | Main implementation |
| --- | --- | --- |
| Public interface | Layout, navigation, responsive sections, modal details, and visual design | `public/index.html`, `public/style.css` |
| Browser interactions | API calls, rendering, search, favorites, quiz, chatbot, garden scene, and motion | `public/app.js` |
| Express server | Static hosting, public endpoints, chat orchestration, admin security, and CRUD | `server.js` |
| Database access | SQLite initialization, table creation, and additive migration | `db.js` |
| Seed data | Idempotent transaction for 20 plant records and source references | `seed.js` |
| Admin interface | Sign-in, record form, editable list, status feedback | `public/admin.html`, `public/admin.css`, `public/admin.js` |
| Optional AI guide | Anthropic SDK, plant-context construction, bounded system prompt | `server.js`, configured through `.env` |
| Automated verification | HTTP integration tests for public APIs, admin API, and validation paths | `tests/api.test.js` |
| Project documentation | Schema, API, architecture, modules, test record, and report draft | `docs/`, `tests/test_cases.md`, `REPORT_CONTENT.md` |

### Request flow

The public browser loads static assets from Express and requests plant data as JSON. The API queries the SQLite file using prepared statements. Admin form actions use the same local server but require a session established by the login endpoint. The AI integration is optional and receives a server-side database context; without the secret, the local matching implementation continues to answer supported questions.

### Persistence boundaries

- Plant records and admin edits persist in SQLite.
- Seed updates refresh rows with known seed IDs but do not delete other custom IDs.
- Favorites persist in the individual browser's local storage.
- Quiz state and chat transcript exist in the active page and are not persisted.
- Admin session tokens exist in server memory and expire after eight hours or on restart.
