# Limitations

## Content and evidence

- Plant entries are short educational summaries, not a medical reference, botanical identification tool, or systematic literature review.
- The source field is a shared institutional starting reference for each seeded record. It does not prove that a specific source reviewed each plant description or that each plant appears in WHO monographs.
- Common names can refer to different species in different regions. Scientific names and descriptions still require expert review.
- Cultural notes are necessarily brief and may not represent the diversity of communities that hold or use this knowledge.
- The project does not independently verify every traditional or ecological claim. It should not be used to make health, foraging, or conservation decisions.

## Application and infrastructure

- The application is designed for local demonstration, not production hosting.
- Admin authentication uses one shared password. In-memory sessions are lost on restart and do not provide individual user identity or auditability.
- SQLite is a single local database file; there is no cloud synchronization, multi-instance coordination, or automated backup.
- Favorites use browser local storage and do not synchronize across browsers or devices.
- The chat matcher is keyword-based and can misunderstand ambiguous queries. Anthropic answers depend on an external provider, an API key, network availability, model behavior, and usage costs.
- No formal penetration test, privacy impact assessment, load test, or cross-browser compatibility matrix has been completed.

## Evaluation

- Automated API tests cover the principal public and admin request paths.
- Browser smoke checks were run on the local server, including add/edit/delete via the admin interface, search, plant details/source display, favorites filter, quiz completion, chat safety notice, and 390px layouts.
- These checks are not a substitute for user research, accessibility certification, clinical review, or deployment security assessment.
