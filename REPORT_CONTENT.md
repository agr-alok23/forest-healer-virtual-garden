# Forest Healer
## Where traditional medicine meets technology

### BCA Major Project Report Draft

**Project title:** Forest Healer: Where Traditional Medicine Meets Technology  
**Project type:** Full-stack educational web application  
**Technology:** HTML, CSS, vanilla JavaScript, Node.js, Express, SQLite  
**Academic year:** ____________________  
**Submitted by:** ____________________  
**Programme / semester:** ____________________  
**Institution:** ____________________  
**Project guide:** ____________________

> **Formatting note:** This is a long-form report draft, not a paginated document. Final page count depends on the institution's margins, font, line spacing, cover/certificate pages, diagrams, and genuine screenshots. At a conventional double-spaced academic layout with the diagrams and screenshot evidence in this repository, the material is intended to support an approximately 60–70 page submission. Add institution-specific front matter and capture the screenshots described in `report_assets/screenshots_guide.md`; do not present placeholders as completed approvals or evidence.

## Abstract

Virtual Gardens are immersive environments that enable users to explore the medicinal, cultural, and ecological significance of plants such as Neem and Aloe Vera through multimedia, AI-assisted support, and interactive databases.

Forest Healer is a browser-based educational project that develops this concept as a full-stack application. The public website presents a botanical landing page, an interactive garden scene, a searchable medicinal-plant library, detailed plant records, a question-and-answer guide, a five-question quiz, sustainability content, and an explanation of the project. Its library is supplied through REST endpoints backed by a local SQLite database. Twenty starter records provide common and scientific names, regional context, everyday or traditional uses, cultural notes, ecological roles, growing tips, cautions, and source references.

The optional guide uses an Anthropic model when a server-side API key is configured. The server gives the model the plant catalogue as context and instructs it to answer only within educational plant topics, avoid diagnosis and treatment recommendations, and append an educational-use notice. When the key is absent, a local keyword-matching implementation remains available. The project includes an administrator panel for maintaining plant records, protected API routes, a database migration for source fields, integration tests, architecture documentation, and report assets.

The application is intended for learning and demonstration. It is not a clinical or botanical authority, and its source references are institutional starting points rather than plant-by-plant evidence reviews. The project illustrates how a modern web interface, a small structured database, a REST API, and an optional AI service can be combined while keeping clear safety and operational boundaries.

**Keywords:** medicinal plants, traditional knowledge, virtual garden, SQLite, Express, REST API, educational chatbot, web application, digital learning.

## Table of contents

1. Problem Definition  
2. Objectives  
3. System Study  
4. System Analysis  
5. Software Development Life Cycle  
6. System Design  
7. Database Design  
8. Testing  
9. Results  
10. Limitations  
11. Future Enhancements  
12. Conclusion  
Appendices: operation guide, API summary, test summary, and references

---

# Chapter 1 — Problem Definition

## 1.1 Introduction

Plants are part of daily life as food, materials, sources of shade, and subjects of cultural and ecological knowledge. Many communities also maintain traditions involving plants commonly described as medicinal. This knowledge is diverse: it varies by region, language, family, species, preparation, and context. It may be shared through conversation, practice, written sources, or community institutions. A small student project cannot capture that diversity completely, but it can create an inviting way to learn introductory facts and understand that plant knowledge has cultural and ecological dimensions.

Digital learning tools can bring searchable information, images or illustrations, interactive discovery, and question-based exploration together. A website also makes it possible to connect a visual garden metaphor to a structured data source. A plant can be selected in a scene, searched by name, or explored through its scientific identity and descriptive fields. The same record can then support the detail view, local chatbot matching, and administration interface.

Forest Healer was developed as an educational prototype responding to this opportunity. It combines a responsive browser experience with an Express application server, a SQLite database, an optional AI guide, and a password-protected plant editor. The system emphasizes accessible exploration and avoids presenting its content as personal medical guidance.

## 1.2 Problem statement

Introductory plant information is often encountered in disconnected sources. A learner may need to switch between a plant list, a cultural explanation, a growing guide, and a separate search tool. In a project setting, the data may also be embedded directly in page code, making updates difficult and preventing consistent use across different features. A chatbot added without boundaries can produce unsupported health recommendations or imply certainty that the underlying content does not justify.

The problem addressed by this project is therefore: **how can a beginner-friendly web application organize a small educational plant collection and present it through interactive, searchable, and maintainable features while clearly communicating its limitations and keeping optional AI functionality under server-side control?**

## 1.3 Need for the system

The system responds to several practical needs:

1. A learner needs a simple interface in which plant records can be found through common names, scientific names, tags, regions, or uses.
2. A project maintainer needs one database record to support the library, detail dialog, garden scene, and guide context, avoiding duplicate hard-coded content.
3. A student demonstration benefits from interaction beyond static text, such as a clickable garden, saved favorites, and a short quiz.
4. An administrator needs to add, edit, and remove records without editing application source code.
5. The guide must remain useful when no model key is configured and must not expose secrets in the browser.
6. Learners need a visible reminder that educational plant summaries do not replace qualified medical advice.

## 1.4 Project scope

The scope includes a public web interface, twenty seeded plant records, local database persistence, plant search and details APIs, a local guide fallback, optional Anthropic integration, a five-question quiz, browser-local favorites, an admin CRUD workflow, documentation, and automated tests. The project also includes a mobile-aware layout, keyboard focus indicators, safe text insertion, reduced-motion support, and explicit notices.

The scope does not include clinical recommendations, diagnosis, treatment plans, dosage information, plant identification from photographs, online ordering, a multi-user account system, cloud synchronization, or production hosting. The admin password is a single shared project secret. These exclusions are intentional for a focused educational prototype.

## 1.5 Stakeholders

| Stakeholder | Interest in the project |
| --- | --- |
| Learner or visitor | Discover plant records, search, read details, explore a garden, use the guide, and complete the quiz |
| Project administrator | Maintain accurate and appropriately sourced records |
| Student developer | Demonstrate frontend, backend, database, testing, and documentation skills |
| Faculty guide or evaluator | Review the objectives, requirements, architecture, and test evidence |
| Knowledge holders and communities | Have cultural knowledge represented respectfully and not treated as unrestricted or clinically validated data |
| Healthcare and botanical professionals | Provide expert context that the current prototype does not replace |

## 1.6 Expected contribution

The project demonstrates a coherent path from a data record to several user experiences. A plant is not a decorative card alone: its record can be searched, opened in a dialog, selected in the garden, included in AI context, and maintained through the admin interface. The application also demonstrates a local fallback for optional AI and documents where further evidence, governance, and review are needed.

## 1.7 Definition of success

For this implementation, success means that the application starts locally, seeds twenty records, returns expected API responses, supports user-facing interactions, protects admin data routes behind a configured session, passes the implemented automated tests, and fits the tested phone width without horizontal overflow. Success does not imply medical accuracy, formal accessibility certification, production-grade security, or scientific validation.

---

# Chapter 2 — Objectives

## 2.1 General objective

To design and implement a full-stack, responsive educational web application that presents introductory medicinal-plant information through a virtual garden, searchable library, interactive learning activities, optional AI-assisted questions, and a maintainable administrator interface.

## 2.2 Specific objectives

1. Create a visually cohesive Forest Healer site using HTML, CSS, and vanilla JavaScript.
2. Make the layout usable on desktop and phone-size viewports, with keyboard focus and reduced-motion behavior.
3. Store at least twenty educational plant records in SQLite, including the requested descriptive fields and references.
4. Develop REST endpoints for listing, searching, and retrieving plant records.
5. Render library cards from API data instead of a fixed frontend catalogue.
6. Provide plant details with cultural, ecological, growing, caution, and source information.
7. Add a clickable garden scene whose plant controls open the corresponding details.
8. Implement browser-local favorites and a five-question quiz.
9. Provide an educational guide using local database matching by default and optional Anthropic processing when configured.
10. Keep AI credentials on the server and make the guide's boundaries visible.
11. Add an admin sign-in and protected plant create, read, update, and delete operations.
12. Add a backward-compatible database migration for source references.
13. Verify representative public, admin, and responsive workflows and record actual results.
14. Prepare documentation suitable for a BCA project report, including diagrams and requirements.

## 2.3 Objective-to-feature mapping

| Objective | Implementation evidence |
| --- | --- |
| Responsive learning interface | `public/index.html`, `public/style.css`, viewport checks |
| Structured plant data | `db.js`, `seed.js`, `data/plants.db` |
| Public REST interface | `/api/plants`, `/api/plants/:id`, `/api/chat` in `server.js` |
| Interactive exploration | Garden controls, plant dialog, library, favorites, quiz |
| Optional AI assistance | Anthropic SDK path with local fallback in `server.js` |
| Administrative maintenance | `public/admin.html`, `public/admin.js`, protected `/api/admin/*` routes |
| Quality verification | `tests/api.test.js`, `tests/test_cases.md` |
| Academic documentation | `docs/`, `report_assets/`, this report draft |

## 2.4 Measurable project outcomes

At the time of verification, the seed command reported twenty medicinal plant records. The Node test runner completed twenty-eight automated API cases with no failures or skips. Browser smoke checks covered the core public interactions, administrator create/edit/delete workflow, and page widths at a 390px viewport. The observed document width was 375px on both the public site and the admin panel. These measurements provide reproducible project evidence; they do not represent a full performance or compatibility benchmark.

## 2.5 Educational objectives

The implementation provides practice in semantic HTML, responsive CSS, DOM rendering, event handling, HTTP requests, JSON, Express routing, prepared SQL, schema migration, environment configuration, cookie-based sessions, input validation, testing, and technical writing. The integration of these skills is a key academic outcome: each feature crosses one or more application layers and requires consistency between UI, API, and database behavior.

---

# Chapter 3 — System Study

## 3.1 Existing approach

An introductory project might present plant facts in a static HTML list. This has a low setup cost and is straightforward to demonstrate, but the list becomes difficult to maintain as records grow. Search may only inspect visible text. If plant information is duplicated between a gallery, chatbot, and garden scene, updates can become inconsistent. A static page also provides limited insight into API design, data persistence, or administrator workflows.

Another common approach is to place all content and behavior in one browser script. This can be appropriate for a tiny prototype, but it couples presentation and data. A change to a plant description may require editing source code and redeploying files. There may be no clear validation boundary, record identifiers, or audit of how a data change affects consumers.

## 3.2 Proposed system

Forest Healer divides responsibilities across a browser interface, an Express server, and a local SQLite database. The browser requests records as JSON. The server owns validation, query execution, admin sessions, and optional AI calls. The database serves as a central source for the public library and contextual interactions. Seed data gives the project a known starting dataset, while admin CRUD supports subsequent maintenance.

The user-facing design combines a section-based landing page, a garden illustration with plant controls, searchable library cards, detail dialog, guide, quiz, sustainability section, and About content. The administrator opens a separate responsive page and authenticates before calling protected routes.

## 3.3 Comparative overview

| Capability | Static list approach | Forest Healer approach |
| --- | --- | --- |
| Data storage | Embedded in page or script | SQLite table with migration |
| Search | Often limited to rendered text | API query across selected fields |
| Plant detail | Repeated static markup | One record retrieved by slug |
| Content update | Edit frontend source | Admin CRUD interface |
| Guide behavior | None or fixed response | Local database matching and optional AI |
| Learning interaction | Primarily reading | Garden selection, favorites, quiz, chat |
| Testing | Manual page inspection | Automated API tests plus browser smoke checks |
| Limitations | Data may be difficult to maintain | Still local prototype; requires review and hardening |

## 3.4 Feasibility study

### Technical feasibility

The selected stack is suitable for a modest single-machine project. Node.js provides a familiar JavaScript runtime; Express exposes routes and static assets; `better-sqlite3` provides synchronous SQLite operations for a small dataset; and standard browser technologies avoid a large UI framework. The optional AI integration is isolated in the server so that the app remains operable without external credentials.

### Operational feasibility

The main operational steps are short: install dependencies, seed the database, optionally configure `.env`, start the server, and browse to the local URL. The README documents these tasks. The administrator interface is designed for a beginner, though an administrator still needs access to the project folder to configure the password.

### Economic feasibility

The local application and SQLite database can be used without hosting costs. Node dependencies are open-source packages. Anthropic use is optional and may incur costs, so the local fallback is an important zero-key mode. Production operation would introduce hosting, backup, monitoring, and security costs not represented in this prototype.

### Schedule feasibility

The work can be divided into manageable increments: interface, data model, public API, dynamic rendering, admin operations, chatbot integration, tests, and documentation. This structure enables demonstration after each milestone and supports iterative correction. A school or college team can adapt the schedule to its term calendar.

### Legal, ethical, and social feasibility

The project avoids giving treatment or dosage recommendations and places a caution notice in the public experience. It does not claim that a tradition is clinically proven. The source references are clearly described as starting points. Future publication should consider source licensing, community attribution, species identification, conservation status, and expert review before distributing plant information at scale.

## 3.5 Risks identified

The most important risks are inaccurate plant facts, overinterpretation of cultural summaries, misleading health expectations, unauthorized admin operations, leaked API secrets, loss of local database files, and AI responses that exceed intended scope. The implementation mitigates some of these risks through cautions, server-side secrets, validation, session protection, safety instructions, test coverage, and explicit limitations. These mitigations reduce project risk but do not remove the need for review.

## 3.6 Study conclusion

The system is technically feasible for an educational prototype and gives a clearer separation of content, behavior, and persistence than a static-only page. The proposed architecture is intentionally modest: it demonstrates full-stack concepts without pretending to provide clinical reliability or production operations. This distinction informs the requirements and design in the next chapters.

---

# Chapter 4 — System Analysis

## 4.1 Requirements analysis

The requirements are divided into functional behavior and quality constraints. Functional requirements describe what visitors and administrators can do. Non-functional requirements describe how the system should behave with respect to safety, responsiveness, accessibility, security, and maintainability. The complete requirements matrix is in `report_assets/requirements.md`.

The principal functional flow is: load the homepage; request the plant list; render records; allow search; request one plant's detail; optionally save favorites; send questions to the guide; and allow quiz progression. For administrators, the flow begins with a password submission and proceeds to a session-protected plant list and CRUD form.

## 4.2 User classes

### Visitor

A visitor does not need an account. They can explore public content, filter by search, save favorites in the current browser, ask the guide a question, and complete the quiz. The application does not collect a visitor profile.

### Administrator

An administrator has access to the shared password configured by the project owner. The admin can list and maintain plant records. There are no separate roles or identities in the current version, so password distribution must be controlled by the local project owner.

### External AI service

When enabled, Anthropic is a system actor rather than a user. The server sends the visitor's message and database context to the service. This external data boundary should be explained to users before using a public deployment.

## 4.3 Functional analysis

### Plant data

The data model includes a slug ID, common name, scientific name, emoji, region, uses, tags, cultural note, ecological role, growing tip, caution, and source. These fields support library search and detail presentation. The seed contains twenty records; the administrator may create additional records.

### Search and detail

Search is performed through `GET /api/plants?q=...`. The query is trimmed and capped at 100 characters and matched against name, scientific name, tags, region, and uses. A detail request uses the plant's stable ID. A missing ID returns HTTP 404. The UI displays data using text-safe DOM APIs.

### Chat

The chat endpoint validates that a message is non-empty and no longer than 1,000 characters. Without a configured API key, the server matches text to plant content. When configured, it sends the full plant context to Anthropic and applies the system prompt. The endpoint does not promise a response if the external service fails; it returns an explicit 502 error. The browser appends a safety message if needed.

### Administration

The login endpoint validates the configured password and issues an HttpOnly, SameSite=Strict cookie. Sessions are held in memory and expire in eight hours. Failed attempts are limited to five per IP over fifteen minutes. List/create/update/delete routes require a live session. Admin write routes compare the supplied Origin host to the current request host when an Origin header exists.

## 4.4 Non-functional analysis

The site should work at narrow and wide viewport widths, expose visible keyboard focus, use labels and status regions, and honor reduced-motion preferences. Data updates should be validated and persisted. Error responses should be explicit. A server-side secret must not appear in client source. Plant and AI content must remain framed as educational.

## 4.5 Acceptance criteria

The project is considered ready for the documented demonstration when:

- The seed command completes and the public API reports at least twenty plants.
- Search returns relevant records and an unknown query returns an empty result.
- Plant detail responses include source and caution fields.
- The guide's local mode responds without an Anthropic key and includes its safety notice.
- Admin routes deny unauthenticated access and allow authenticated CRUD.
- Public and admin pages are usable at phone size without horizontal scrolling.
- The automated test suite and browser smoke checks are documented with actual outcomes.

## 4.6 Data-flow analysis

The context diagram, Level 1 DFD, Level 2 guide DFD, ER diagram, and use-case diagram are provided in `docs/project_architecture.md` and `docs/database_schema.md`. Together, they show users interacting with processes, processes reading and writing the plant store, and the optional AI boundary. These diagrams describe the implemented local architecture rather than a proposed cloud service.

## 4.7 Constraints and assumptions

The application assumes Node.js and native `better-sqlite3` dependencies install successfully for the target operating system. It assumes local disk access for the database and that a configured Anthropic key is valid if AI mode is used. It assumes plant information is used for learning only. It does not assume stable internet for local mode, a separate user account, or a synchronized database.

---

# Chapter 5 — Software Development Life Cycle

## 5.1 Selected development approach

An iterative, incremental lifecycle is appropriate for this project. A strict one-pass process would make it difficult to discover mismatches between the interface, database, and API before the final presentation. Small increments provide visible progress, early feedback, and opportunities to test a feature at the layer where it is implemented.

## 5.2 Project phases

| Phase | Main work | Output |
| --- | --- | --- |
| 1. Problem understanding | Define learning goal, content boundary, audiences, and safety needs | Project objectives and scope |
| 2. Requirements | List visitor, administrator, content, and quality requirements | Requirements matrix |
| 3. Design | Plan page sections, fields, endpoints, security boundary, and diagrams | Architecture and schema documents |
| 4. Data foundation | Create the schema, source migration, and seed records | SQLite database and repeatable seed |
| 5. Public implementation | Build responsive sections, API-driven library, detail dialog, and interactions | Visitor-facing site |
| 6. Server and chat | Add Express routes, local guide, and optional Anthropic integration | REST API and educational assistant |
| 7. Administration | Add password configuration, session routes, CRUD endpoints, and UI | Admin management workflow |
| 8. Verification | Run integration tests and browser smoke checks; correct defects | Test results and acceptance evidence |
| 9. Documentation | Describe modules, data, API, diagrams, requirements, and report content | Project handover materials |

## 5.3 Iteration and feedback

The project evolved from a static interface into a full-stack site. The initial visible behaviors—gallery, search, favorites, details, chatbot, and quiz—provided continuity. Later iterations introduced centralized data, source references, administration, and documentation. Existing features were retained while their data path changed from hard-coded client content to an API.

This progression illustrates a useful development principle: preserve working user behavior when replacing its implementation. The library continues to behave as a library, but now requests records from SQLite. The plant detail dialog continues to open from the garden and cards, but now fills itself from the detail endpoint. The local guide offers a baseline even when an external model is unavailable.

## 5.4 Configuration and environment management

Configuration is kept outside browser code. `.env.example` contains empty placeholders for `ADMIN_PASSWORD` and `ANTHROPIC_API_KEY`; the real `.env` file is ignored. The project owner sets local values and restarts the server. An empty AI key selects local mode. An empty admin password leaves the admin login disabled. Test credentials used during verification were temporary process environment values and were not committed to project files.

## 5.5 Quality activities

Quality activities include source review, syntax checks, a transaction-based seed run, API integration tests, manual browser interactions, mobile width checks, console error observation, and documentation consistency checks. Tests were selected to cover both successful and rejected cases, including missing sessions, wrong passwords, cross-origin requests, duplicate records, invalid fields, and missing IDs.

## 5.6 Risk management

| Risk | Mitigation in this project | Remaining exposure |
| --- | --- | --- |
| Incorrect plant content | Include caution fields and limitations; use institutional starting references | No independent expert review per plant |
| Medical overreach | System prompt, local fallback boundaries, repeated notice | Model or content may still need review |
| Secret exposure | `.env`, server-side SDK, ignored secret file | Misconfigured deployment remains possible |
| Unauthorized admin change | Session cookie, route guards, origin check, login throttle | Shared password; no account or audit log |
| Data loss | SQLite local file and repeatable seed | No automatic backup |
| UI regressions | Automated tests and browser checks | Limited browser/device matrix |
| External AI outage | Local fallback when no key; explicit error when configured service fails | AI mode requires network and provider availability |

## 5.7 Change management and maintenance

The schema migration is additive so an older local database can gain the `source` field without discarding records. Seed rows are inserted or updated by ID, making repeated seeding predictable. Documentation should be updated whenever routes, fields, safety behavior, or setup instructions change. Before publication, a maintainer should also review dependencies, source references, and the exact behavior of the deployed server.

## 5.8 Lifecycle conclusion

The iterative method kept the project demonstrable while increasing its technical depth. The use of explicit scope, validation, tests, and documentation makes the result easier to understand and extend. The method also makes it possible to state what remains unverified instead of treating a successful local demo as evidence of production readiness.

---

# Chapter 6 — System Design

## 6.1 Architectural design

The application follows a small client-server architecture. The browser contains presentation and interaction logic. Express serves assets and routes requests. SQLite provides persistence. Anthropic is an optional external service called only by the server. The design has no build step for frontend assets and no front-end framework, reducing setup complexity for a beginner project.

The browser and server communicate using HTTP and JSON. Static pages live under `public/`; browser code calls relative paths such as `/api/plants`. This keeps local deployment simple because the UI and API share an origin. The public APIs are readable without authentication. Admin data operations use a session cookie.

## 6.2 Component responsibilities

The public browser module is responsible for navigation, library rendering, search input, favorites, garden interactions, plant dialogs, quiz state, and chat presentation. The admin browser module handles the login form, plant form, list rendering, and status messages. Neither client decides whether a request is authorized; the server makes that decision.

The server validates request data, checks sessions, interacts with SQLite, assembles the optional AI context, and returns JSON. `db.js` owns schema creation and migration. `seed.js` owns the starter dataset. Tests verify externally visible route behavior. Documentation describes these boundaries for maintainers.

## 6.3 User-interface design

The visual language uses botanical greens, cream backgrounds, turmeric-gold accents, rounded surfaces, and expressive headings. The homepage groups content into clear sections: hero, garden, library, guide, quiz, sustainability, and project information. The admin screen uses a distinct but related style to emphasize record management.

Plant cards provide a compact summary and an explicit detail action. The full detail view separates ordinary uses and cultural notes from ecological and growing information, displays a caution panel, cites a source field, and repeats the educational notice. This separation is intended to make browsing understandable without implying clinical guidance.

## 6.4 Interaction design

Search uses a short delay before requesting API results, avoiding a request on every keystroke. Plant cards are generated from returned records. Favorites update the count and can filter the card set. The virtual scene and library share one details-opening pathway, reducing differences between the same plant shown in different locations. The quiz uses one answer at a time, disables options after selection, updates progress, and presents a score with a restart action.

The chatbot displays a typing indicator, suggested questions, user messages, and bot responses. Replies are inserted as text rather than markup. The admin interface uses accessible live regions for login and CRUD feedback, and user-entered plant data is rendered through text nodes.

## 6.5 Security and privacy design

`ANTHROPIC_API_KEY` is consumed by the server SDK and never embedded into HTML or JavaScript. The admin password is compared on the server, and a random token is placed in an HttpOnly cookie. SameSite=Strict reduces cross-site cookie sending; an origin check is applied to admin mutations when the header is present. Failed login attempts are rate-limited. Admin fields have type and length checks, plant IDs are generated from names, and SQL statements are prepared.

These are appropriate project-level safeguards, not a guarantee of internet-facing security. The application still uses a shared password, process-memory sessions, and a development-oriented setup. If deployed publicly, it requires HTTPS, stronger identity management, durable session storage, operations monitoring, and a security assessment.

The public chat should not receive private health or identifying details. In AI mode, questions and the plant context are sent to Anthropic. A public deployment should display a clear privacy notice, provider disclosure, and data-retention information before chat use.

## 6.6 Accessibility and responsive design

The page uses semantic sections, heading hierarchy, labels, accessible button names, visible focus styles, and live status regions. Plant selection is implemented as buttons so it can be used with a keyboard. A skip link helps bypass repeated navigation. Motion-heavy details respect the `prefers-reduced-motion` system setting. Dialog close behavior supports a labeled control and Escape.

The public and admin pages were measured in an integrated browser at a 390px viewport. In both cases the observed document width was 375px, so no horizontal overflow was present in that test. This is a narrow validation point rather than proof of flawless behavior on every screen, browser, or text zoom level.

## 6.7 Error handling

Invalid user input returns client errors with readable messages. Missing plant IDs return 404. Admin requests without a session return 401. Duplicate records return 409. Oversized chat messages return 413. If Anthropic fails, the server logs the failure and returns 502 with an explicit service-unavailable message. It does not disguise the failure as an AI response.

## 6.8 Design trade-offs

SQLite and one server process keep installation and explanation simple, but are not designed for horizontal scaling or collaborative multi-user operation. Local storage avoids account complexity but cannot synchronize favorites. A static frontend served from Express simplifies origin and setup but places public and admin assets on the same host. A keyword chatbot works offline but is not conversationally sophisticated. These trade-offs match a BCA prototype goal and are recorded as future work rather than hidden.

## 6.9 Detailed diagrams

The system context, Level 1 DFD, Level 2 chatbot DFD, use-case diagram, and module relationships appear in `docs/project_architecture.md`. The ER diagram and field definitions appear in `docs/database_schema.md`. Those diagrams should be included as figures in the final formatted report, with captions and figure numbers.

---

# Chapter 7 — Database Design

## 7.1 Database choice

SQLite is used because it is a lightweight relational database stored in a local file. It requires no separate database service for the local demonstration and supports SQL constraints and transactions. `better-sqlite3` exposes SQLite operations to the Node application. For twenty starter records and a single local server process, this is a practical choice.

## 7.2 Entity model

The current relational model contains a single primary entity, `plants`. Each row represents one educational plant record. The `id` is the primary key and is used in URLs and browser favorites. There are no foreign keys because the current scope does not model users, references, or taxonomic hierarchies as separate entities.

## 7.3 Data dictionary

| Field | Role in the application | Example or constraint |
| --- | --- | --- |
| `id` | Stable identity and API route | `aloe-vera`; unique primary key |
| `name` | Human-readable common name | `Aloe Vera` |
| `scientific_name` | More precise botanical label | `Aloe vera (Aloe barbadensis miller)` |
| `emoji` | Visual identifier | Plant-related emoji |
| `region` | Geographic context | Native range and cultivation notes |
| `uses` | Everyday/traditional context | Culinary, household, or historical context |
| `tags` | Search terms | Comma-separated string |
| `cultural_note` | Cultural context | Short and non-exhaustive |
| `ecological_role` | Environmental context | Habitat, pollinator, food, or soil role |
| `growing_tip` | Introductory cultivation information | Light, moisture, soil, or space |
| `caution` | Safety and uncertainty note | Does not recommend personal treatment |
| `source` | References displayed to the learner | Institutional reference text |

## 7.4 Source field and migration

The source field was added to an existing schema with an additive migration. At database initialization, the application inspects the table columns. If the `source` field is absent, it uses `ALTER TABLE` to add a non-null text field with an empty default. This preserves existing rows. The seed then updates the twenty known IDs with source text.

The current references include the Ministry of AYUSH, National Medicinal Plants Board, and WHO's selected medicinal plant monographs. Because these are shared discovery references, users should not infer that each has been individually mapped to every plant or claim. A more rigorous future data model should relate each record to one or more plant-specific publications and store citation details and review status.

## 7.5 Database operations

Public list and search use prepared queries. Detail requests use the ID parameter. Admin insertion, update, and deletion use prepared statements. SQLite's primary key and unique constraints prevent duplicate IDs. Seed operations run in a transaction and use an upsert strategy for known IDs. Custom records with different IDs remain when the seed script is rerun.

## 7.6 Data integrity and validation

Admin input fields are strings and are trimmed on the server. Required fields cannot be empty, field limits are checked, and tags are the only field allowed to be blank. An ID is generated by normalizing the plant name into a lowercase slug. Duplicate IDs are translated into a conflict response rather than an unhandled database error. Validation is performed server-side even though the form also uses browser constraints.

## 7.7 Backup and recovery

The database is stored in `data/plants.db`, which is ignored by Git. This is appropriate for local project use but means a fresh clone must run the seed script. Any administrator-created records should be backed up manually before destructive environment changes. A future release should document a safe SQLite backup procedure and restore verification.

## 7.8 Future relational extensions

Possible future entities include `sources`, `plant_sources`, `users`, `favorites`, `quiz_questions`, `review_events`, and `plant_images`. These should only be introduced when required. For example, a normalized source relationship would enable a plant to cite multiple items with stable bibliographic metadata. Accounts and persistent favorites would require privacy, consent, deletion, and access-control design.

---

# Chapter 8 — Testing

## 8.1 Testing objectives

Testing verifies that the application performs its principal learning and administration tasks and rejects malformed or unauthorized requests. The tests aim to exercise observable behavior rather than internal implementation. They include successful paths, not-found responses, input validation, authentication, cross-origin request checks, and responsive browser observations.

## 8.2 Test levels

### Seed and database check

The seed command was run and reported twenty records. The automated test suite independently checked that list count equals the number of records and that all eight requested additions were present. The source field is checked on every public record.

### API integration testing

The Node built-in `node:test` runner makes HTTP requests to a running local server. Public cases cover list, source, requested plant additions, search, detail, and chat behavior. Admin cases use a temporary configured password, sign in, retain the cookie, perform CRUD, and verify authorization and validation failures. The test record lists all twenty-eight individual cases.

### Browser smoke testing

An integrated browser was used to verify that the public application loaded twenty cards, search returned Lemongrass, a plant dialog displayed source and safety text, favorites filtered to the saved record, quiz progression reached the score screen, and a local guide answer included the notice. Admin browser actions added, edited, and deleted a temporary record, then signed out. A temporary record was removed at the end.

### Responsive and console checks

Both pages were inspected at 390px viewport width. The measured document width was 375px for the public site and admin page. Browser console and page-error listeners recorded no errors during the final public and admin smoke checks.

## 8.3 Test environment and reproducibility

The local server ran at `http://localhost:3000`. The test suite requires the server to be started with an `ADMIN_PASSWORD`; `TEST_ADMIN_PASSWORD` in the test process must match it. These credentials were used only as temporary process environment values during verification. For a user's own setup, create a local `.env` with a unique password and do not commit it.

Reproduction:

```bash
npm run seed
npm start
```

In another terminal, with `TEST_ADMIN_PASSWORD` set to the same value configured as `ADMIN_PASSWORD`:

```bash
npm test
```

## 8.4 Results

The final automated run seeded twenty records and reported **28 tests, 28 passed, 0 failed, 0 skipped**. Nineteen browser smoke cases are recorded as passed in `tests/test_cases.md`, including CRUD, PDF data generation, theme persistence, and phone-width checks. The local guide path was exercised; the Anthropic-enabled path was not, because no real key was configured.

## 8.5 Defect and correction record

The admin browser workflow initially used a verification assertion against text that the record list does not display (the updated `uses` field is not part of the list summary). The browser showed the successful update status. The check was corrected to verify that status and the record's presence, then deletion and sign-out were completed successfully. This was a test-observation mismatch, not a failed application update.

## 8.6 Test limitations

The integration suite does not test actual Anthropic network responses or AI quality. Browser checks do not replace a complete browser matrix, screen-reader audit, keyboard-only usability study, large-text review, performance benchmark, load test, penetration test, or medical review. Automated pass status means the assertions passed in the documented local environment, not that every possible input is correct.

---

# Chapter 9 — Results

## 9.1 Implemented result

Forest Healer now presents a single coherent educational application. The public website is served from Express and its plant library is backed by SQLite. The database contains twenty seeded records, including the eight requested additions. Records include all requested fields and a visible source entry. The interactive scene, library, guide, quiz, sustainability content, and project abstract are integrated in the public page.

The admin interface supports authentication and plant CRUD. Server routes check the session before allowing data operations. The database migration adds the source column without discarding earlier records. API integration tests exercise the main successful and invalid paths. Technical and academic documentation describes the components and constraints.

## 9.2 Functional results

| Feature | Observed outcome |
| --- | --- |
| Initial plant catalogue | API and browser showed 20 records |
| Search | Lemongrass query reduced the card list to one result |
| Plant details | Neem dialog showed institution references and education notice |
| Favorites | Saving Neem updated the count to one and filtered to one card |
| Guide | Local fallback answered a plant question with the required safety notice |
| Quiz | Five question sequence reached a final score out of five |
| Admin | Browser workflow signed in, added, edited, deleted, and signed out |
| Public API and admin API | 28 integration cases passed |
| Responsive layout | At 390px viewport, measured document width was 375px on both pages |
| Browser console | No console/page errors captured in final smoke check |

## 9.3 Academic outcomes

The project demonstrates separation of interface, API, and persistence responsibilities. It also demonstrates how a conventional database can serve several user-facing interactions and how a third-party AI integration can be optional rather than required for core functionality. The documentation and test case record make the implementation easier to present and evaluate.

## 9.4 Interpretation

The results show that the implemented workflows function in the tested local environment. The feature set is suitable for demonstrating an educational web application and basic full-stack engineering. Results must be interpreted within the test scope: they do not prove that the medical content is correct, the AI answers are clinically safe in every case, the system is hardened for public access, or the interface conforms to every accessibility requirement.

## 9.5 Evidence for final presentation

The final submission should include genuine screenshots of the homepage, garden, library, search result, plant details, guide, quiz, admin login/dashboard, and mobile layouts. The screenshot guide defines suggested filenames and capture steps. Screenshots should be captured from the running local project and labeled as figures with a description, viewport, and date. The project should not represent text-only test records as screenshot evidence.

---

# Chapter 10 — Limitations

## 10.1 Plant and health information

The content is educational and introductory. It does not provide complete botanical descriptions, validated dosage information, treatment advice, or a clinical evidence review. A person may encounter adverse effects, allergies, interactions, or other risks when using plant products; these are not addressed comprehensively by a short website entry. The content should never guide an individual health decision.

Common names are not globally unique. A name can refer to multiple species depending on language and region. Scientific names improve precision but can also change through taxonomic revision. The application does not provide a plant-identification service and cannot confirm the identity, purity, preparation, or safety of a product.

## 10.2 Sources and cultural representation

The seeded source field points to three institutional sources as starting references. It does not attach a precise citation to each claim or establish that each institution validates every plant entry. WHO selected monographs cover selected plants, not necessarily every plant in this dataset. Source improvement requires research, citation metadata, dates, and subject-matter review.

Cultural notes are short and necessarily selective. Traditional knowledge belongs to communities and may have protocols around sharing, attribution, and use. A database entry cannot capture these relationships fully. Future versions should consult relevant communities and specialists and consider whether a particular knowledge item should be shared at all.

## 10.3 Technical limitations

SQLite is local to one project directory and does not provide remote synchronization. There is no automated backup, multi-instance coordination, or deployment migration management. Admin identity is represented by one password, so the system lacks individual attribution and role separation. Sessions are stored in memory and are lost after server restart.

The local chatbot depends on simple keyword matching. It may fail to recognize synonyms, ambiguous questions, spelling errors, or nuanced context. The Anthropic mode depends on connectivity, provider availability, key validity, and model behavior. It may incur usage costs. The application has not been evaluated against a curated clinical safety benchmark.

## 10.4 Accessibility and compatibility limitations

The project includes semantic structure, keyboard focus, labels, and reduced-motion behavior, but no external accessibility certification or structured user research. Responsive checks were conducted at specified local viewport widths and do not cover all devices, font scaling, browser engines, assistive technologies, or localization requirements.

## 10.5 Security and operational limitations

The local development setup does not constitute a complete production deployment. It needs HTTPS, persistent and protected session storage, secret rotation, backup and recovery procedures, monitoring, logging review, stronger account management, dependency updates, and formal threat modeling before exposure to the public internet. The admin panel page itself is served publicly; its data-changing API operations are protected. Server logs and AI-provider data handling should be reviewed before a real public service.

## 10.6 Evaluation limitations

Twenty-eight API assertions and nineteen browser smoke checks were completed. The work did not include a large participant study, load test, formal penetration test, clinician review, botanical review, or actual Anthropic API integration test. The result should therefore be described as a working prototype that passed its stated local checks, not as a validated health product.

---

# Chapter 11 — Future Enhancements

## 11.1 Research and curation

The highest-priority enhancement is improving evidence quality. Each plant should have carefully checked scientific nomenclature, region-specific common names, and individual citations for cultural, ecological, cultivation, and traditional-use claims. A source record should include title, author or organization, publication year, URL, access date, page or monograph, and editorial notes. Qualified reviewers should document their review status.

Traditional knowledge should be presented with respect for its holders. Future work should consult community representatives and establish attribution and sharing protocols. The interface should distinguish between historical use, culinary use, research findings, and established medical guidance rather than blending them into a single category.

## 11.2 Product improvements

Possible learner-facing additions include a glossary, plant-family filters, region filters, translated content, audio descriptions, printable learning sheets, and lesson collections. A curated image collection could help users recognize plant form, but every image should be licensed or created for the project, identified accurately, and accompanied by appropriate alternative text. Conservation notes should discourage harvesting threatened species from the wild.

The quiz could offer several difficulty levels and explain each answer with a source. The guide could use an evaluated retrieval workflow with carefully selected sources, citations in responses, safe refusal behavior, and a test set that includes sensitive health questions. These changes would require testing rather than relying on prompt wording alone.

## 11.3 Administration and data quality

The current admin panel could be extended with publication states, plant-specific sources, review metadata, edit history, and a curator workflow. A structured audit log would record who changed a field and when. If several administrators are needed, replace the shared password with individual accounts, roles, password reset procedures, and a durable identity system.

Data backup and restore should be implemented before records become valuable. A migration strategy should be tested on a copy of the database, and operators should know how to restore a known-good version. Hosted deployment should use a production session store and secure environment management.

## 11.4 Accessibility and user evaluation

Future testing should include keyboard-only navigation, screen readers, zoom and text resizing, color contrast, reduced motion, touch targets, and usability evaluation with learners. Translations should be reviewed by fluent speakers and subject experts. A user study could evaluate whether the garden scene makes plant information easier to navigate or merely adds decoration.

## 11.5 Deployment roadmap

| Stage | Proposed work | Exit condition |
| --- | --- | --- |
| 1. Evidence quality | Review every seeded record and add plant-specific references | Reviewer and source metadata available for each claim |
| 2. Accessibility | Conduct expert and user accessibility evaluation | High-priority barriers resolved and documented |
| 3. Administration | Add accounts, audit trail, backups, and persistent sessions | Recovery and access-control tests pass |
| 4. AI governance | Curate evaluation set, safety review, and privacy disclosure | Results and known failure modes documented |
| 5. Deployment | Add HTTPS, monitoring, secure secrets, and operational procedures | Deployment and recovery runbooks tested |
| 6. Learning evaluation | Pilot with students and educators | Feedback reviewed and improvements prioritized |

## 11.6 Prioritization principle

Future features should be prioritized by educational value, user safety, evidence quality, and maintainability. More animation or more plant entries are not automatically improvements. A smaller, reviewed, accessible catalogue is preferable to a larger set of unsupported claims.

---

# Chapter 12 — Conclusion

Forest Healer was created to demonstrate how traditional-plant learning can be represented through an interactive digital experience. The project combines a responsive frontend, a structured SQLite catalogue, REST APIs, an administrator workflow, an optional AI guide, and educational interactions. The site goes beyond a static gallery by allowing visitors to search records, open details, save favorites, explore a virtual garden, ask questions, and take a quiz.

The work achieved its main engineering objectives in the tested local environment. The seed contains twenty plants, including the eight requested additions. The server exposes public and protected endpoints. The admin dashboard completed browser-based add, edit, and delete checks. The local guide remained usable without an AI key. Twenty-eight automated API tests and nineteen browser smoke checks passed. At a 390px viewport, the public, admin, and references pages fit within the measured document width.

The project also makes its boundaries explicit. Plant summaries are not medical advice, and institutional source links do not establish that every fact has been individually reviewed. Optional AI functionality introduces external-service dependencies and should be accompanied by clear privacy information. The shared-password administration approach, in-memory sessions, local database, and lack of formal security review make this a learning prototype rather than a production service.

The most important next step is not simply to add more features. It is to strengthen the quality and governance of the information: verify plant-specific references, consult appropriate experts and knowledge holders, test accessibility with users, and prepare backup and deployment controls. By keeping learning, evidence, and safety connected, Forest Healer can serve as a foundation for a more reliable educational resource.

---

# Appendices

## Appendix A — Local operation guide

1. Open a terminal in the project folder.
2. Run `npm install`.
3. Run `npm run seed`; the expected message reports twenty seeded plants.
4. Copy `.env.example` to `.env` and set a unique `ADMIN_PASSWORD` if the admin panel will be used. Add `ANTHROPIC_API_KEY` only when optional hosted AI is intended.
5. Run `npm start`.
6. Open `http://localhost:3000`.
7. Open `http://localhost:3000/admin.html` for the administrator interface.
8. Press Ctrl+C in the server terminal to stop the server.

Do not include real secrets in report screenshots, source code, or a public repository.

## Appendix B — API summary

| Method | Route | Use |
| --- | --- | --- |
| GET | `/api/plants` | List records |
| GET | `/api/plants?q=...` | Search records |
| GET | `/api/plants/:id` | Read one record |
| POST | `/api/chat` | Ask the educational guide |
| GET | `/api/admin/session` | Check admin configuration/session |
| POST | `/api/admin/login` | Authenticate |
| POST | `/api/admin/logout` | End session |
| GET | `/api/admin/plants` | List records for admin |
| POST | `/api/admin/plants` | Create record |
| PUT | `/api/admin/plants/:id` | Update record |
| DELETE | `/api/admin/plants/:id` | Delete record |

Full request and response details are in `docs/api_documentation.md`.

## Appendix C — Test summary

- Database seeded: 20 records.
- Automated API tests: 28 passed, 0 failed, 0 skipped.
- Browser smoke checks: 19 passed.
- Public page, admin dashboard, and references page: 390px viewport tested; no horizontal overflow observed.
- Browser console/page errors: none captured in the final smoke check.
- Anthropic-enabled response quality: not tested because no real API key was configured.

The complete case-by-case record is `tests/test_cases.md`.

## Appendix D — References and further reading

These references are included as institutional starting points. Plant-specific claims should be checked against relevant publications and qualified reviewers.

1. Ministry of AYUSH, Government of India. Official portal: <https://ayush.gov.in/>.
2. National Medicinal Plants Board (NMPB), Government of India. Official portal: <https://nmpb.nic.in/>.
3. World Health Organization. *WHO Monographs on Selected Medicinal Plants*. Publication record: <https://www.who.int/publications/i/item/9241545178>. Coverage is selective and does not imply that every Forest Healer plant is included.
4. Node.js documentation: <https://nodejs.org/docs/>.
5. Express documentation: <https://expressjs.com/>.
6. SQLite documentation: <https://www.sqlite.org/docs.html>.
7. Mermaid diagram documentation: <https://mermaid.js.org/>.

---

**End of report draft.** Before submission, add institution-specific front matter, verify each plant and source with qualified reviewers, insert genuine screenshots, apply the institution's citation style, and update the test date and environment if the project changes.
