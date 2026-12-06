# 01 — How we wrote the requirements

## The method
1. **Personas**: imagine real users (Lina the laser patient, Abu Omar with a toothache at 2 am, Dr. Khaled, Maya at reception).
2. **Journeys**: walk through each persona's day or treatment step by step, and note what they need at each moment.
3. **Needs → requirements**: every need becomes a numbered requirement (FR-xx), so later diagrams and code can point back to it (traceability).
4. **Priorities (MoSCoW)**: Must / Should / Could / Won't. This is how we cut the MVP.

## Functional vs non-functional
- **Functional**: what the system *does*. "The agent shall book an appointment."
- **Non-functional**: how *well* it does it, or under which limits. "Reply in under 10 seconds", "never diagnose", "encrypt health data".
- Quick test: if you can tick it as "the feature exists", it's functional. If you measure it or it applies across many features, it's non-functional.

## Good requirement checklist
- Starts with "The system/agent shall…"
- One thing per requirement
- Testable (you could write a test for it)
- Says *what*, not *how* (no "use PostgreSQL" in a requirement)

## Lesson specific to AI agents
The most important non-functional requirements are about **behavior and safety**: grounded answers only, no diagnosis, escalation, and an evaluation set of risky questions. In a normal app a bug shows a wrong screen. In a medical agent, a bug says something wrong to a patient.
