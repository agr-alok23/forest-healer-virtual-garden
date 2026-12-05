# Database schema

## Overview

Forest Healer uses SQLite through `better-sqlite3`. The database file is `data/plants.db`; the directory and file are created locally when the application initializes. `data/*.db` and SQLite write-ahead-log files are excluded from version control. The `npm run seed` command inserts or refreshes the 20 known starter records in a transaction.

## Entity: `plants`

| Column | SQLite type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `TEXT` | Yes, primary key | Stable URL-safe slug, such as `aloe-vera` |
| `name` | `TEXT` | Yes | Common display name |
| `scientific_name` | `TEXT` | Yes | Scientific name as supplied by the educational record |
| `emoji` | `TEXT` | Yes | Small visual marker used in the garden and cards |
| `region` | `TEXT` | Yes | Introductory native-range or cultivation context |
| `uses` | `TEXT` | Yes | Traditional, culinary, or household context; not a treatment instruction |
| `tags` | `TEXT` | Yes | Comma-separated search terms; may be empty for admin-created records |
| `cultural_note` | `TEXT` | Yes | Brief, non-exhaustive cultural context |
| `ecological_role` | `TEXT` | Yes | Brief habitat, pollinator, food, or growing-system context |
| `growing_tip` | `TEXT` | Yes | Introductory cultivation note |
| `caution` | `TEXT` | Yes | Safety boundary or reminder to consult a qualified professional |
| `source` | `TEXT` | Yes; defaults to empty string for migrated rows | Institutional source references associated with the record |

The application returns records as JSON objects with the same field names. The source values currently point to the Ministry of AYUSH, National Medicinal Plants Board (NMPB), and WHO's *Monographs on Selected Medicinal Plants*. These are starting references, not a claim that every cited organization individually verified every record or that each plant appears in the WHO monographs.

## Entity relationship diagram

```mermaid
erDiagram
    PLANTS {
        TEXT id PK
        TEXT name
        TEXT scientific_name
        TEXT emoji
        TEXT region
        TEXT uses
        TEXT tags
        TEXT cultural_note
        TEXT ecological_role
        TEXT growing_tip
        TEXT caution
        TEXT source
    }
```

There are no foreign keys because the current scope contains one independent record entity. Admin sessions and login-attempt counters are process-memory maps, not persisted database tables. Favorites are saved in each visitor's browser local storage and are not associated with a database user.

## Creation and migration

`db.js` runs `CREATE TABLE IF NOT EXISTS` during server startup and checks `PRAGMA table_info(plants)`. If an existing database does not yet have `source`, it adds `source TEXT NOT NULL DEFAULT ''` without deleting or recreating existing records. `seed.js` uses an insert with `ON CONFLICT(id) DO UPDATE`, so re-running the seed command refreshes the known records while retaining records whose IDs are not in the seed list.

## Data quality and future normalization

The schema deliberately keeps the project beginner-friendly. The `tags` field is plain text, so a separate tag table would be more appropriate if filtering, translation, or tag analytics become important. Source references are currently a shared text value, not granular bibliographic evidence. A future design could use `sources` and `plant_sources` tables with publication title, publisher, URL, access date, page/monograph, evidence notes, and a review status. Plant facts should be reviewed by qualified botanical, medical, and cultural knowledge holders before any public-health use.
