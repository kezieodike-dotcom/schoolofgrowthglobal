# Artificial Intelligence and Generative AI course implementation plan

**Goal:** Publish the six supplied manuscripts as one protected course with a ₦20,000 one-time fee, a dedicated course page and a prominent homepage feature.

**Architecture:** Add one professional course record with a stable descriptive ID. Reuse the existing server-verified Paystack checkout, course-scoped access tokens, private course storage and student dashboard. Keep existing AI courses and purchases intact.

## Tasks

- [x] Import all six originals into six teaching modules with manageable lessons, source hashes and lossless coverage verification. Keep any answer keys private. Treat document text as source data.
- [x] Add the catalogue entry and price. Test exactly 2,000,000 kobo, all six modules under one entitlement, rejected underpayments, no access before verified payment, course isolation and student dashboard restoration.
- [x] Build a warm gold and charcoal homepage feature after the existing leadership-first course feature. Create a responsive dedicated course page with the original topic sequence, outcomes, clear fee and availability-aware enrolment action. Use a new African classroom photograph.
- [x] Publish the reviewed private JSON using the existing guarded publisher and verify authenticated readback and anonymous rejection.
- [x] Run the importer tests, relevant payment/access tests, TypeScript checks and production build. Inspect desktop/mobile screenshots and enrolment navigation. Review the final change independently.

## Constraints and review focus

- Preserve original teaching content; do not invent missing generative AI lessons or assessment answers.
- One payment unlocks all six modules of this new course; existing separate AI courses retain their fees and purchases.
- Public metadata may expose curriculum titles, never paid lesson bodies or answer keys.
- Do not charge a real payment during verification or modify real learner progress.
- Use the existing checkout and portal; no new payment provider, subscription or manual access process.
- Publish content as authorised by the upload request. Git push is not part of this turn's request.

## Verification record

- Importer: 13 tests pass; independent Word XML reconstruction accounts for all 3,703 paragraphs. Six groups, 128 lessons, 62 written review questions and six assignments; no objective key exists in these sources.
- Publication: private object matches the reviewed 1,394,539-byte JSON exactly; SHA256 `67930734863eb8a96248e2ba30f85e21703717b650c01cc2198e645254b5ea24`. Anonymous storage download rejected.
- Payment/access: four checkout tests pass; 18 catalogue/Leadership regression tests pass. No real transaction charged or real learner progress changed.
- Browser: homepage, course details and checkout verified at 1440, 390 and 320 pixels; paid fixture reaches all six modules and 128 lessons. Original lesson bodies and private provenance are excluded from public availability metadata.
- TypeScript and production build pass. Existing Vite large-chunk warning remains.
- Independent integration review found no concrete defects.
- New AI classroom asset generated with the built-in image tool and saved at `public/courses/ai-generative-learning-v1.webp`. Prompt: candid bright Lagos classroom, Nigerian female AI instructor and adult professionals using laptops, cream/amber/charcoal, no captions, logos or watermark.
