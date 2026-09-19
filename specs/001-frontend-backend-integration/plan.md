Plan: 001-frontend-backend-integration
=====================================

Purpose
-------
This plan records the actionable, non-destructive steps that resulted in the shipped v1.2 frontend integration using static JSON exports.

Phases
------
1. Sandbox frontend inspection (read-only)
   - Status: Historical planning phase; not part of the shipped runtime.
   - Outcome: The canonical repository boundary remains authoritative. The prohibited incoming frontend is not a source for current implementation.

2. Define export schema (v1)
   - Status: Implemented for the shipped index, module, manifest, and schema validation path.
   - Outcome: Versioned export contracts under `specs/001-frontend-backend-integration/schemas/` and runtime validation in the frontend adapter.

3. Implement exporter
   - Status: Implemented and active.
   - Action: `osks/engines/exporter.py` reads canonical metadata and writes versioned JSON to `osks/exported/v1/`.
   - Outcome: Exporter tests and traceability validation run in CI.

4. Frontend placement
   - Status: Shipped.
   - Outcome: `frontend/` contains the React/Vite SPA and `frontend/public/api/v1/` contains read-only snapshots from `osks/exported/v1/`.

5. CI integration (active)
   - Action: Run backend verification, export generation, traceability validation, and the static export bridge before the frontend build; deploy only after all required gates pass.
   - Outcome: `osks/exported/v1/` artifacts are copied into `frontend/public/api/v1/` for GitHub Pages consumption.

Shipped v1.2 behavior
---------------------
- Verified curriculum scope: `NET-101`, `NET-102`, and `LIN-102`.
- Verified UI: local production build renders the canonical curriculum list and module detail metadata, outcomes, references, glossary terms, and honest unavailable-state messaging.
- Intentionally unavailable: lesson-stage flow, previous/next lesson navigation, learner state, XP, quizzes, interactive diagrams, operational labs, threat intelligence, knowledge base, profile, achievements, notifications, and community systems.
- Future work: optional runtime API boundary, additional curriculum domains, and product systems only after explicit approval and real usage feedback.

Milestones
----------
- M1: File inventory and conflict report produced (historical).
- M2: JSON export schema approved and implemented.
- M3: Exporter implemented and verified.
- M4: Frontend import mapping approved and shipped.

Constraints
-----------
- The backend remains the authoritative content source.
- The v1.2 frontend consumes static exports and does not require a live API.
- No future-phase curriculum or product feature is implied by this integration plan.

Risks and Mitigations (brief)
-----------------------------
- Risk: Hidden naming collisions — Mitigation: preserve backend/frontend ownership boundaries.
- Risk: Frontend expects API — Mitigation: use the verified static export contract for v1.2; keep the API boundary future work.
- Risk: Unavailable product data is mistaken for shipped behavior — Mitigation: document honest unavailable states and do not add fabricated data.
