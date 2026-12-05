# Feature descriptions

## Botanical landing page

The home section introduces Forest Healer through a green-and-cream botanical design, project tagline, animated foliage, responsive navigation, and a clear route into the library and garden. The interface uses visual movement for atmosphere while keeping text and controls available to keyboard and reduced-motion users.

## Virtual Garden scene

The scene arranges database-backed plant controls within a stylized garden. Visitors can select a plant to open the same full detail view used by the library. Day/night controls, sky decorations, plant sway, and pollinator motion provide an exploratory metaphor without changing the underlying plant record.

## Plant Library

The library requests plant data from Express rather than hard-coding it in the browser. Cards show common and scientific names, a regional label, a short educational description, and a route to more detail. Search uses the public plant endpoint and supports common/scientific names, tags, region, and uses. Loading placeholders appear while the initial database request is pending.

## Plant details and references

The detail dialog presents each record's name, scientific name, region, traditional or everyday context, cultural note, ecological role, growing tip, caution, and source field. It includes a visible educational-use disclaimer and a button that downloads a text-based PDF profile. The dedicated references page lists the institutional sources used by the seeded records. These are starting points, not a plant-by-plant evidence review.

## Homepage statistics and impact

Animated statistics show the live plant total, five quiz questions, three knowledge sources, and sixteen grouped core site features. A four-card impact section describes traditional-knowledge preservation, interactive learning, the digital plant archive, and sustainability awareness.

## Favorites

Visitors can save or unsave a plant and filter the library to saved records. Favorite IDs are stored in that browser's local storage, so this is a per-browser convenience rather than an account-based or synchronized feature.

## Forest Healer guide

Visitors can ask plant-related questions using the chat interface and suggested prompts. The server uses a local keyword matcher if there is no Anthropic key. With a configured key, it sends the plant database context and question to Anthropic using a restrictive educational system prompt. Every reply includes the educational-use notice; the guide is not intended for diagnosis, treatment, or dosage advice.

## Five-question quiz

The quiz asks five multiple-choice questions about plants represented in the project. It gives immediate answer feedback, tracks progress, shows a final score, and allows another attempt. Score animation and confetti are decorative and are disabled or simplified when reduced motion is requested.

## Admin panel

Administrators can sign in with the locally configured `ADMIN_PASSWORD`, list existing records, add a new record, edit a record, and delete a record. The API validates required fields and lengths, generates IDs, protects write routes with an expiring session, and rejects cross-origin admin actions when an Origin header is supplied.

## Sustainability and project information

The sustainability section connects plant learning to biodiversity, respectful knowledge-sharing, and mindful growing. The About section includes the requested project abstract and explains that this is a learning project rather than medical guidance.

The footer identifies the project title and tagline, carries the educational disclaimer, and labels the work as a BCA Major Project.

## Responsive and accessible behavior

The site adapts to phone and desktop widths, provides keyboard focus styles and labeled controls, uses live regions for updates, and observes reduced-motion preferences. Browser checks at a 390px viewport found no horizontal overflow on the public page, admin dashboard, or references page.
