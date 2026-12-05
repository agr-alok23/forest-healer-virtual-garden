# API documentation

## Conventions

- Base URL for local use: `http://localhost:3000`
- Request and response bodies use JSON unless noted.
- Plant IDs are URL-safe slugs generated from the common name for admin-created records.
- `source` is included in list and detail responses.
- Error responses use `{ "error": "Readable explanation." }`.
- Do not put an Anthropic key in a browser request; configure it in the server `.env`.

## Public endpoints

### `GET /api/plants`

Returns all plants alphabetically.

Optional query:

| Parameter | Meaning |
| --- | --- |
| `q` | Search common name, scientific name, tags, region, or uses; trimmed and limited to 100 characters |

Example:

```http
GET /api/plants?q=lemongrass
```

Response:

```json
{
  "plants": [
    {
      "id": "lemongrass",
      "name": "Lemongrass",
      "scientific_name": "Cymbopogon citratus",
      "emoji": "🌾",
      "region": "Native to tropical parts of Asia and widely cultivated in warm regions.",
      "uses": "Its lemon-scented leaves are used in regional cooking, teas, and fragrance.",
      "tags": "lemongrass,lemon grass,cymbopogon,tea,culinary,aromatic",
      "cultural_note": "Lemongrass is a familiar ingredient in South and Southeast Asian cuisines and household gardens.",
      "ecological_role": "Dense grass clumps provide ground cover and shelter for small garden wildlife.",
      "growing_tip": "Plant in full sun and well-drained soil; divide established clumps and give them room to spread.",
      "caution": "Lemongrass essential oil is concentrated and may irritate skin. Culinary use is different from medicinal use; ask a professional about pregnancy or medicines.",
      "source": "Ministry of AYUSH (...); National Medicinal Plants Board (NMPB) (...); WHO, Monographs on Selected Medicinal Plants (...; species coverage varies)"
    }
  ],
  "count": 1,
  "chat_mode": "local"
}
```

`chat_mode` is `local` when `ANTHROPIC_API_KEY` is absent and `anthropic` when configured. No key value is returned.

### `GET /api/plants/:id`

Returns `{ "plant": { ... } }` for a known slug. Unknown IDs return `404` and `{ "error": "Plant not found." }`.

### `POST /api/chat`

Request:

```json
{ "message": "Tell me about Tulsi" }
```

Response in local mode:

```json
{
  "reply": "Tulsi ... Educational use only, not medical advice.",
  "source": "local",
  "educational_notice": "Educational use only, not medical advice."
}
```

When configured, the server sends the question and plant database context to the Anthropic Messages API. It uses a plant-education-only system prompt and appends the safety notice if the model response omitted it. If the external service fails, the API returns `502` rather than a success-shaped fallback.

Validation:

- Empty/non-string messages return `400`.
- Messages longer than 1,000 characters return `413`.
- The local assistant matches against database content and declines personal treatment, dosage, diagnosis, or off-topic requests.

## Admin endpoints

Admin login is enabled only when `ADMIN_PASSWORD` is configured. The session cookie is HttpOnly, SameSite=Strict, scoped to `/`, and expires after eight hours. Session state is held in server memory, so a restart invalidates sessions.

The admin plant object accepts these string fields: `name`, `scientific_name`, `emoji`, `region`, `uses`, `tags`, `cultural_note`, `ecological_role`, `growing_tip`, `caution`, and `source`. Every field except `tags` is required. Field lengths are validated server-side; the generated `id` should not be submitted.

| Method and path | Authentication | Purpose |
| --- | --- | --- |
| `GET /api/admin/session` | No | Returns `{ "enabled": boolean, "authenticated": boolean }` |
| `POST /api/admin/login` | Password body | Signs in and sets the session cookie |
| `POST /api/admin/logout` | Current cookie | Invalidates the current session and clears the cookie |
| `GET /api/admin/plants` | Required | Lists all current records |
| `POST /api/admin/plants` | Required | Creates a plant; returns `201` and `{ "plant": ... }` |
| `PUT /api/admin/plants/:id` | Required | Updates supplied fields while preserving omitted values |
| `DELETE /api/admin/plants/:id` | Required | Deletes a record; returns `{ "deleted": true, "id": "..." }` |

Example creation:

```http
POST /api/admin/plants
Content-Type: application/json
Cookie: forest_healer_admin=<session>
Origin: http://localhost:3000
```

```json
{
  "name": "Example Herb",
  "scientific_name": "Examplea herba",
  "emoji": "🌱",
  "region": "Example region",
  "uses": "Educational culinary context.",
  "tags": "example,herb",
  "cultural_note": "Example cultural note.",
  "ecological_role": "Example ecological role.",
  "growing_tip": "Example growing tip.",
  "caution": "Educational content only.",
  "source": "Example source reference."
}
```

Relevant status codes: `200` success; `201` created; `400` invalid/missing fields; `401` missing/invalid admin session or password; `403` cross-origin admin request; `404` missing plant; `409` duplicate plant ID/name; `413` oversized chat body/message; `429` login throttled; `502` Anthropic service failure; `503` admin password is not configured.

Admin routes apply same-origin checking when an `Origin` header is supplied. Login is limited to five failed attempts per IP per 15-minute window. These controls are suitable for a local project, not a substitute for a production identity provider, HTTPS deployment, persistent session store, or full security review.
