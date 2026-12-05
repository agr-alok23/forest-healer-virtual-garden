# Project architecture and diagrams

## Context

Forest Healer is a local learning application with four principal actors or systems:

- **Visitor:** browses the garden, searches plant records, saves favorites locally, asks educational questions, and completes the quiz.
- **Administrator:** signs in using the configured project password and curates plant records.
- **Forest Healer server:** serves static files, validates requests, maintains short-lived admin sessions, and coordinates database and AI work.
- **External Anthropic service:** used only when an administrator configures `ANTHROPIC_API_KEY`.

### Context diagram

```mermaid
flowchart LR
    Visitor[Visitor / learner]
    Admin[Administrator]
    App[Forest Healer web application]
    DB[(SQLite plant database)]
    AI[Anthropic Claude API<br/>optional]
    Visitor -->|Search, browse, chat, quiz| App
    App -->|Plant content and guide replies| Visitor
    Admin -->|Sign in and manage plant content| App
    App -->|Session-validated CRUD| DB
    DB -->|Plant records| App
    App -->|Question and plant context| AI
    AI -->|Generated educational reply| App
```

## Runtime architecture

1. A browser requests `/` or `/admin.html`; Express serves files from `public/`.
2. The public JavaScript requests `/api/plants` and `/api/plants/:id`. Express uses prepared SQLite statements and returns JSON.
3. The library search sends a query to the same list endpoint. Favorites stay in the visitor's local storage; quiz state is in the page.
4. The guide sends user text to `/api/chat`. The server validates message shape and length, uses local keyword matching without a key, or calls Anthropic with database context when configured.
5. The admin interface signs in through `/api/admin/login`. Subsequent list/create/update/delete calls carry the HttpOnly session cookie.

## Level 1 data-flow diagram

```mermaid
flowchart LR
    Visitor[Visitor]
    Admin[Administrator]
    P1((1.0 Browse and search plants))
    P2((2.0 View plant details))
    P3((3.0 Ask the garden guide))
    P4((4.0 Manage plant records))
    P5((5.0 Run learning quiz))
    D1[(D1 Plant database)]
    D2[(D2 In-memory admin sessions)]
    D3[(D3 Browser local storage)]
    AI[Anthropic API optional]
    Visitor -->|Search query| P1
    P1 -->|Search/read| D1
    D1 -->|Matching plants| P1
    P1 -->|Plant cards| Visitor
    Visitor -->|Plant selection| P2
    P2 -->|Read plant| D1
    D1 -->|Record details and source| P2
    P2 -->|Accessible detail dialog| Visitor
    Visitor -->|Question| P3
    P3 -->|Read context| D1
    P3 -->|Optional context + question| AI
    AI -->|Answer| P3
    P3 -->|Safe guide reply| Visitor
    Visitor -->|Favorite action| D3
    D3 -->|Saved plant IDs| Visitor
    Visitor -->|Quiz answers| P5
    P5 -->|Feedback and score| Visitor
    Admin -->|Password and CRUD requests| P4
    P4 -->|Validate session| D2
    P4 -->|Create/read/update/delete| D1
    D1 -->|Updated records| P4
    P4 -->|Success or validation result| Admin
```

## Level 2 data-flow diagram: guide interaction

```mermaid
flowchart TD
    U[Visitor enters question]
    V1{Message is non-empty<br/>and within 1,000 chars?}
    E400[Return validation error]
    R[Read plant records from SQLite]
    C{ANTHROPIC_API_KEY<br/>configured?}
    L[Match plant names and terms<br/>against database context]
    S{Question is a treatment,<br/>dosage, diagnosis, or off-topic request?}
    L2[Create educational local response]
    A[Send question + plant context<br/>to Anthropic Messages API]
    G{AI request successful?}
    E502[Return explicit temporary-service error]
    N[Ensure educational safety notice<br/>is present]
    O[Return reply, source mode,<br/>and safety notice]
    U --> V1
    V1 -->|No| E400
    V1 -->|Yes| R
    R --> C
    C -->|No| L
    L --> S
    S -->|Yes| L2
    S -->|No matching plant| L2
    S -->|Known plant| L2
    C -->|Yes| A
    A --> G
    G -->|No| E502
    G -->|Yes| N
    L2 --> N
    N --> O
```

## Use-case diagram

```mermaid
flowchart LR
    Visitor[Visitor / learner]
    Admin[Administrator]
    Claude[Anthropic API<br/>optional external actor]
    UC1((Browse virtual garden))
    UC2((Search plant library))
    UC3((View sourced plant details))
    UC4((Save or filter favorites))
    UC5((Ask plant education question))
    UC6((Complete quiz))
    UC7((Read sustainability and abstract))
    UC8((Sign in))
    UC9((Add plant))
    UC10((Edit plant))
    UC11((Delete plant))
    UC12((Generate contextual answer))
    Visitor --- UC1
    Visitor --- UC2
    Visitor --- UC3
    Visitor --- UC4
    Visitor --- UC5
    Visitor --- UC6
    Visitor --- UC7
    Admin --- UC8
    Admin --- UC9
    Admin --- UC10
    Admin --- UC11
    UC5 -. optional configured service .-> UC12
    Claude --- UC12
```

## Deployment and trust boundaries

The default deployment is one local Node.js process on port 3000, one local SQLite file, and one browser. The optional AI path crosses the machine boundary and sends the visitor's chat question plus the current plant context to Anthropic. Do not send secrets from the browser; the server loads them through `dotenv`. Users should avoid entering personal health or identifying details into the guide.

The admin password is a single shared project secret rather than an account system. Sessions live in process memory, use an HttpOnly/SameSite=Strict cookie, expire after eight hours, and are lost on restart. Admin writes check the request origin when present; failed logins are rate-limited. Before internet-facing deployment, add HTTPS, secure secret management, persistent session storage, backups, audit logging, monitoring, and a formal security review.
