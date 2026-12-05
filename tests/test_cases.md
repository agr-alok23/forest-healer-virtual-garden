# Forest Healer test cases and observed results

## Test environment

- Local Express server: `http://localhost:3000`
- Database: SQLite, seeded with 20 records using `npm run seed`
- Automated runner: Node.js built-in `node:test`
- Admin integration tests: server and test runner used the same temporary process-only test password; no password was written to project files.
- Browser: integrated browser at desktop width and 390px mobile width.

The automated API suite was run after seeding: **28 passed, 0 failed, 0 skipped**. Browser observations below are smoke checks, not a substitute for a full cross-browser or accessibility study.

## Automated API test cases

| ID | Area | Test and expected behavior | Actual result | Status |
| --- | --- | --- | --- | --- |
| TC-01 | API/list | `GET /api/plants` returns 20 records and matching count | HTTP 200; count and array length both 20 | Pass |
| TC-02 | API/source | Every public plant includes institutional source text | All records include the NMPB source reference | Pass |
| TC-03 | Database | Requested eight added plants exist in seeded data | Lemongrass, Cinnamon, Clove, Cardamom, Shatavari, Arjuna, Bael, and Bhringraj found | Pass |
| TC-04 | Search | Search by common name | `q=Lemongrass` returned the `lemongrass` record | Pass |
| TC-05 | Search | Search by scientific name | `q=Cymbopogon` returned Lemongrass | Pass |
| TC-06 | Search | Search is case-insensitive | Lowercase `cardamom` returned Cardamom | Pass |
| TC-07 | Search | Unknown query returns empty list and zero count | `no-such-plant` returned `[]` and count `0` | Pass |
| TC-08 | Plant details | Known plant detail includes source | Arjuna returned HTTP 200 and a source containing WHO reference text | Pass |
| TC-09 | Plant details | Unknown plant ID is not found | Unknown ID returned HTTP 404 | Pass |
| TC-10 | Chatbot | Known-plant question receives local guide reply and safety notice | Tulsi response returned HTTP 200 and included the required notice | Pass |
| TC-11 | Chatbot | Off-topic request stays within educational boundary | Response returned HTTP 200 with the safety notice | Pass |
| TC-12 | Chatbot | Empty message is rejected | Whitespace-only input returned HTTP 400 | Pass |
| TC-13 | Chatbot | Oversized message is rejected | 1,001-character input returned HTTP 413 | Pass |
| TC-14 | Admin login | Plant manager cannot be listed without session | Request returned HTTP 401 | Pass |
| TC-15 | Admin login | Configured session endpoint reports enabled and signed-out state | `enabled=true`, `authenticated=false` | Pass |
| TC-16 | Admin login | Incorrect password is rejected | Login returned HTTP 401 | Pass |
| TC-17 | Admin security | Cross-origin login is rejected | Foreign Origin returned HTTP 403 | Pass |
| TC-18 | Admin login | Correct password establishes secure cookie attributes | HTTP 200; cookie had HttpOnly and SameSite=Strict | Pass |
| TC-19 | Admin API | Authenticated plant list returns all seeded plants | HTTP 200; 20 records returned | Pass |
| TC-20 | Add plant | Create generates stable slug from common name | HTTP 201; ID was `automated-test-plant` | Pass |
| TC-21 | Add plant | Duplicate plant name/ID is rejected | Duplicate create returned HTTP 409 | Pass |
| TC-22 | Add plant | Required fields are validated | Incomplete record returned HTTP 400 | Pass |
| TC-23 | Edit plant | Partial update preserves fields not submitted | Updated `uses`; source remained unchanged | Pass |
| TC-24 | Edit plant | Update of missing ID is not found | Returned HTTP 404 | Pass |
| TC-25 | Admin security | Cross-origin plant mutation is rejected | Foreign-Origin delete returned HTTP 403 | Pass |
| TC-26 | Delete plant | Authenticated delete removes test record | HTTP 200; response confirmed `deleted=true` | Pass |
| TC-27 | Delete plant | Delete of missing ID is not found | Returned HTTP 404 | Pass |
| TC-28 | Admin login | Logout expires session and denies later access | Logout returned HTTP 200; protected list then returned HTTP 401 | Pass |

## Browser smoke tests

| ID | Area | Test and expected behavior | Actual result | Status |
| --- | --- | --- | --- | --- |
| BT-01 | Public page | Home page loads and renders API-backed library | Forest Healer title loaded; 20 plant cards rendered | Pass |
| BT-02 | Search | Search for Lemongrass filters the library | One matching card displayed | Pass |
| BT-03 | Plant details | Open Neem details and inspect source and caution notice | Dialog opened; source included Ministry of AYUSH; educational notice was visible | Pass |
| BT-04 | Favorites | Save Neem and filter to Saved | Saved count became 1; filtered library showed 1 card | Pass |
| BT-05 | Quiz | Start and proceed through five questions | Final score screen displayed an “out of 5” result | Pass |
| BT-06 | Chatbot | Ask “What is Neem used for?” in local mode | Reply appeared and included “not medical advice” | Pass |
| BT-07 | Admin login | Sign in through admin form and load records | Dashboard showed 20 records; sign-out returned to login panel | Pass |
| BT-08 | Add plant | Add a temporary record using the admin form | Record appeared in the dashboard | Pass |
| BT-09 | Edit plant | Change temporary record through the editor | Dashboard confirmed update | Pass |
| BT-10 | Delete plant | Delete temporary record and confirm | Record disappeared; no test record remained | Pass |
| BT-11 | Mobile responsiveness | Inspect public page at 390px viewport | Document width was 375px; no horizontal overflow | Pass |
| BT-12 | Mobile responsiveness | Inspect admin dashboard at 390px viewport | Document width was 375px; no horizontal overflow | Pass |
| BT-13 | Browser console | Check public and admin flows for browser console/page errors | No console errors captured | Pass |
| BT-14 | Homepage statistics | Confirm counts load with the page and plant total follows the API | 20 plants, 5 quiz questions, 3 knowledge sources, and 16 features displayed | Pass |
| BT-15 | References page | Open the references page and check its source list and mobile layout | Three source cards displayed; no overflow at 390px | Pass |
| BT-16 | Impact section | Confirm all four project impact themes are present | Traditional Knowledge Preservation, Interactive Learning, Digital Plant Archive, and Sustainability Awareness displayed | Pass |
| BT-17 | Plant profile PDF | Open Neem details and activate the PDF control | Download link used `forest-healer-neem-profile.pdf`; browser Blob was `application/pdf`, began with `%PDF-1.4`, contained Neem and the safety notice, and had a valid cross-reference offset. The UI showed its download confirmation. The browser test harness did not expose a native download event. | Pass* |
| BT-18 | Dark mode | Switch themes and reload the public page | Theme changed and the selected theme persisted after reload | Pass |
| BT-19 | Browser errors and overflow | Inspect desktop and 390px public, admin, and references pages | No browser console/page errors; document scroll width did not exceed its client width | Pass |

## Result summary

- Automated integration suite: **28 / 28 passed**
- Browser smoke checks: **19 / 19 passed**
- Seed operation: **20 plants seeded**
- Phone viewport checks: **390px viewport; no horizontal overflow on the public, admin, and references pages**

The Anthropic-enabled chat path was not exercised because no real API key was configured for testing. The local fallback path was exercised. The results do not establish clinical accuracy, production security, formal accessibility conformance, or support for every browser/device combination.

`Pass*` confirms the generated PDF data and download-link configuration; the browser harness did not report a native download event, so the file-save event itself could not be independently observed there.
