# Project requirements

## Functional requirements

| ID | Requirement |
| --- | --- |
| FR-01 | The server shall serve the public Forest Healer website and admin page from the `public` directory. |
| FR-02 | The system shall expose a list endpoint for plant records and include source information. |
| FR-03 | The system shall search plant names, scientific names, tags, region, and uses using an optional query. |
| FR-04 | The system shall expose a details endpoint for one plant and return a not-found response for unknown IDs. |
| FR-05 | The plant library shall render its records from the API rather than a hard-coded browser catalogue. |
| FR-06 | The detail view shall show traditional/everyday context, cultural note, ecological role, growing tip, caution, source, and educational notice. |
| FR-07 | Visitors shall be able to save or remove favorites and filter the library to saved records. |
| FR-08 | The browser shall persist favorite plant IDs in local storage on that browser. |
| FR-09 | Visitors shall be able to ask the guide questions through `POST /api/chat`. |
| FR-10 | The server shall use local database matching when no Anthropic key exists and optional Anthropic context when configured. |
| FR-11 | Every assistant response shall include the educational-use notice and avoid diagnosis, treatment, or dosage instructions. |
| FR-12 | Visitors shall be able to complete a five-question interactive quiz and see a final score. |
| FR-13 | Visitors shall be able to select plants in the garden scene and open their details. |
| FR-14 | Visitors shall be able to switch the garden scene between day and night presentation. |
| FR-15 | The interface shall provide sustainability and project-abstract content. |
| FR-16 | An administrator shall authenticate with the password configured in the server `.env`. |
| FR-17 | Unauthenticated users shall not list, create, update, or delete plants through admin APIs. |
| FR-18 | Authenticated administrators shall create, read, update, and delete plant records. |
| FR-19 | The system shall validate required fields, lengths, duplicate IDs, session state, and request origin for admin changes. |
| FR-20 | The seed command shall populate or update at least 20 specified plant records without deleting unrelated custom records. |

## Non-functional requirements

| ID | Quality attribute | Requirement and evidence |
| --- | --- | --- |
| NFR-01 | Usability | Interface labels and feedback should be understandable to a beginner; the README gives direct startup steps. |
| NFR-02 | Responsiveness | Public and admin pages should fit phone and desktop widths without horizontal overflow; checked at 390px and 1440px. |
| NFR-03 | Accessibility | Use semantic headings, labels, keyboard focus, dialog controls, live status regions, and reduced-motion preferences. |
| NFR-04 | Safety | Clearly state educational-only status and avoid representing plant content as treatment advice. |
| NFR-05 | Security | Keep secrets server-side; protect admin routes with expiring HttpOnly sessions; validate inputs and limit failed login attempts. |
| NFR-06 | Data integrity | Use SQLite constraints, prepared statements, transaction-based seed operations, and a backward-compatible source migration. |
| NFR-07 | Maintainability | Separate browser, server, database, seed, documentation, and tests into focused files. |
| NFR-08 | Portability | Use Node.js and local SQLite; default local service port is 3000. |
| NFR-09 | Performance | Keep dependencies lightweight and use vanilla browser JavaScript/CSS; avoid large front-end frameworks. |
| NFR-10 | Reliability | Return explicit HTTP errors for invalid input or external AI failures rather than silently pretending success. |
| NFR-11 | Privacy | Do not embed API keys in front-end code; explain that optional chat questions are sent to Anthropic when enabled. |
| NFR-12 | Compatibility | Use standard HTML, CSS, JavaScript, and JSON interfaces supported by current browsers. |
