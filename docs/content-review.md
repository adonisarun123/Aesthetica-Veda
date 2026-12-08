# Content and launch review

Items found while migrating the legacy site into the new build. Each one needs a named owner before cutover.
"Blocking" means the site should not replace the current one until it is resolved.

## 1. Clinic facts (clinic operations)

| Item | Status | Blocking |
| --- | --- | --- |
| Koramangala floor: legacy pages say both "1st floor, Suites 6 & 7" and "2nd floor" | Floor hidden; reception asked to give directions | Yes |
| Sarjapur Road (Docube Healthcare, Janatha Colony) appears in the workbook but not on the current site | Held, not rendered | Yes, confirm open or closed |
| Phone numbers +91 63667 89520 / 89521 / 89522 | Shown, not in structured data until verified | Yes |
| Hours 10:30 am – 7:30 pm daily, from the previous contact page | Shown with a "please call before you visit" note; no "Open now" | Yes |
| WhatsApp: the Whitefield number is used as "Message central reception" | Confirm who answers it and their hours | Yes |
| Map pins for HRBR Layout and Koramangala; none for Whitefield | Links shown where known | No |
| HRBR Layout, Kammanahalli and Kalyan Nagar refer to one premises | Aliases shown on the clinic page | No |

When a fact is verified, set `phone_verified`, `address_verified` or `hours_verified` on the branch. The address,
phone and opening hours then appear in the clinic's structured data automatically.

## 2. Clinicians (medical director)

| Person | Issue | Current state |
| --- | --- | --- |
| Dr Santhoshi SV | Heading says Santhoshi, biography says Santoshi | Held, no URL |
| Dr Shilpa Sharath Kumar | Public copies show this name or Dr Tejaswini Satyanarayan for cosmetology | Held, no URL |
| Dr Gayathri M, Dr Chandana Reddy | On the latest /our-team snapshot, not in the workbook roster | Held, no URL |
| All 11 published profiles | Biographies are migrated verbatim; titles, qualifications and registrations need sign-off | Published |
| Clinic schedules | No clinician is linked to a clinic yet, so profiles do not list consulting clinics | Add `professional_branches` rows |

Treatment pages show "Clinically reviewed by" only once a reviewer and review date are set.

## 3. Treatment pages (clinical lead and editor)

* 38 pages are migrated with their legacy overview and FAQs, unedited. Several overviews are a single paragraph; the
  PRD's fuller page structure (suitability, procedure, recovery, risks, cost guidance) still needs writing.
* Legacy video captions named clinicians, including Dr Santoshi SV and Dr Vandhana M (not on the roster). Captions
  were shortened to the topic. Confirm the videos themselves can stay.
* Legacy copy repeats "best" claims in places. Review against advertising rules for medical services.
* No treatment has an offering (clinic, clinician, visit type) yet, so "Where to get this treatment" lists every
  clinic and asks reception to confirm. Add `offerings` rows to make it specific.

* `/patient-resources` (preparing for your visit) is new practical copy. Confirm the "what to bring" list, the
  photo ID request and "arrive a little early" with reception.
* The "How it works" steps on the home page describe the call-back process. Confirm they match how reception works.

## 4. Guides (editor)

5 of the 14 legacy guides were recovered from public archives and are live with `noindex`:

* acne-is-the-most-common-problem-in-adolescents-and-young-adults
* acne-solutions-for-all-ages-treatment-options-for-clearer-skin
* fighting-hair-loss-why-a-hair-transplant-is-your-best-option
* laser-hair-treatment-bangalore
* understanding-the-link-between-oral-health-and-overall-health

These 9 were not archived and need the original text from the clinic (blocking, or decide to redirect each to its
closest treatment page):

* tummy-tuck-360-lipo-what-you-need-to-know
* tattoo-removal-safe-effective-treatments
* laser-hair-removal-benefits-process-results
* laser-hair-reduction-a-comprehensive-guide
* effective-dermatology-solutions-for-a-healthy-glow
* the-importance-of-baby-teeth-they-matter-more-than-you-think
* when-to-be-concerned-about-molesskin-tags-and-dark-spot
* winter-proofing-your-hair-essential-care-for-cold-weather
* top-myths-and-facts-regarding-prp-therapy-for-hair-loss

Other notes: guide hero images could not be recovered; one author ("Dr. Bhavyashree") is not on the roster, so that
guide shows no author; set `indexing = 'index'` per guide after approval.

## 5. Legal and privacy (counsel)

* The privacy notice is a new draft describing exactly what the form collects. It needs approval.
* Terms and conditions are migrated verbatim, including shop, payment and delivery clauses for a store that no
  longer sells online. Revise.
* Confirm the request retention period (180 days in the build) and the contact-permission wording.

## 6. Operations and security (owner)

* Rotate the Neon database password; it was shared in a chat message.
* Replace interim Basic auth on `/staff` with named accounts, MFA and per-clinic queues.
* Choose an alert channel for new requests and set `RECEPTION_WEBHOOK_URL`; schedule `/api/jobs/dispatch`.
* Shop: decide whether to relaunch with verified products, prices and seller details, or keep the notice.
* Confirm the canonical origin (`https://aestheticaveda.com`, no `www`) in Search Console before DNS cutover.
