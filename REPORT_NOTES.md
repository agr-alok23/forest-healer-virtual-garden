# Forest Healer — Report Notes

## Architecture

Forest Healer is a single-server web application. Express serves the public and admin HTML/CSS/JavaScript from `public/`, exposes JSON endpoints, and reads or writes plant records through `better-sqlite3`. SQLite stores 20 seeded records and is created or migrated by `db.js`. The public browser retrieves plant records over HTTP; favorites remain in that browser's local storage.

The guide endpoint uses the local database by default. When `ANTHROPIC_API_KEY` is present, the server supplies the plant records as context to the Anthropic Messages API and instructs the model to stay within plant education and include the safety notice. The secret remains server-side. Admin CRUD endpoints require a session cookie established using `ADMIN_PASSWORD`; the cookie is HttpOnly and SameSite=Strict, sessions expire after eight hours, and login attempts are rate-limited.

## System diagram

```mermaid
flowchart LR
    U[Visitor or administrator] --> B[Browser<br/>HTML, CSS, vanilla JavaScript]
    B -->|Static assets and JSON requests| E[Express server<br/>port 3000]
    E -->|Read/search/update| D[(SQLite<br/>plants table)]
    E -->|Optional question plus plant context| A[Anthropic Claude API]
    A -->|Guide response| E
    D -->|Plant records| E
    E -->|JSON and web assets| B
```

## Feature mapping to the project abstract

| Abstract goal | Project feature |
| --- | --- |
| Responsive front-end | Mobile-aware layout, keyboard focus states, reduced-motion support, and responsive admin forms |
| Structured backend database | SQLite plants table, additive source-column migration, seed script, and Express CRUD/read endpoints |
| Integrated AI assistant | Claude receives the plant catalogue as context when configured; a local database-matching mode works without a key |
| Digital preservation of traditional knowledge | Twenty educational records carry regional, cultural, growing, ecological, caution, and source-reference fields |
| Interactive education | Tap-to-open garden, search, source-aware detail dialogs, saved favorites, five-question quiz, and admin curation |

## Safety and source notes

- The public footer, plant dialogs, and guide responses state that the content is educational and not medical advice.
- Plant descriptions are short, introductory, and intentionally avoid dosage or personal treatment instructions.
- Source fields point to the Ministry of AYUSH, National Medicinal Plants Board (NMPB), and WHO's *Monographs on Selected Medicinal Plants*. These are starting references; they should not be read as plant-by-plant validation or as a claim that every plant appears in the WHO volumes.
- Administrators should preserve source quality and review new content before publishing it.

## Limitations

- The plant summaries are not a clinical reference, systematic review, or substitute for botanical identification.
- Shared institutional references are not yet individual citations for each factual statement.
- Local chat matching is simple and less flexible than the optional hosted model.
- Claude requires a user-provided API key, an internet connection, and may incur charges.
- Admin sessions are in memory, expire after eight hours, and are lost when the process restarts.
- The project is intended for local learning; it has no multi-user identity system, hosted database, backup service, deployment hardening, or audit trail.
- Favorites are stored per browser and are not synchronized.
- No formal user study or screen-reader certification has been performed.

## Future work

- Add reviewed, plant-specific citations and a curator workflow with source verification.
- Add multilingual content and audio descriptions.
- Conduct accessibility review with assistive technology and learner testing.
- Add a curated image collection and richer plant interactions.
- Add database backups, audit logs, stronger production session storage, and deployment documentation before a public launch.
- Review traditional-knowledge attribution and data governance with relevant communities and subject experts.

## Detailed documentation

See `docs/` for the database schema, API contract, project architecture and Mermaid data-flow/context/use-case diagrams, and module descriptions. See `report_assets/` for report-ready requirements, feature/module summaries, limitations, future enhancements, and a screenshot guide. The twelve-chapter draft is in `REPORT_CONTENT.md`.
