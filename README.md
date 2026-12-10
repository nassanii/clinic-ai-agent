# Clinic AI Agent

AI agent for clinics (dental, cosmetic, dermatology). Currently targeting 3 clinics.

**Goal of this project:** learning by doing — RAG, AI agents, tools (function calling), and clean software engineering, step by step. No vibe coding.

## Roadmap

| # | Phase | Folder | Status |
|---|-------|--------|--------|
| 0 | Project setup (folders) | — | ✅ Done |
| 1 | Requirements specification (FR, NFR, scope, what makes us different) | `docs/01-requirements` | 📝 SRS v0.4 (EN + AR PDF) |
| 2 | Wireframes | `docs/02-wireframes` | ✅ Done (19 sheets, W-00…W-18) |
| 3 | Software design: use case, class, activity, sequence diagrams, ERD, architecture | `docs/03-software-design` | 📝 SDD v0.4 (AR PDF) |
| 4 | UI design | `docs/04-ui-design` | ✅ Design language rev B "Yasmin" · ✅ Screens S-01 – S-25 (`UI design.pdf`) |
| 5 | Implementation plan: 15 sprints, demo point 21 Mar 2027, MVP 23 May 2027 | `docs/05-implementation-plan` · [GitHub board](https://github.com/users/nassanii/projects/5) | ✅ Done |
| 6 | Coding | `src` | ⬜ Starts with Sprint 0 (walking skeleton) |

## Structure

```
clinic-ai-agent/
├── docs/
│   ├── 01-requirements/        # SRS: functional & non-functional requirements
│   ├── 02-wireframes/          # Low-fidelity screens and flows
│   ├── 03-software-design/
│   │   ├── use-case-diagram/
│   │   ├── class-diagram/
│   │   ├── activity-diagrams/
│   │   ├── sequence-diagrams/
│   │   └── erd/
│   ├── 04-ui-design/           # High-fidelity design
│   └── 05-implementation-plan/ # Sprints, milestones, MVP line
├── knowledge-base/             # Clinic data the agent will search (RAG source)
│   ├── dental-clinic/
│   ├── cosmetic-clinic/
│   └── dermatology-clinic/
├── learning-notes/             # What we learned at each step
└── src/                        # Code (tech stack decided after design)
```



## Structure
backend/         FastAPI app, agent, workers, migrations, tests
dashboard/       React + Vite clinic dashboard (RTL)
evals/           Agent evaluation sets
infra/           Server, proxy, deploy, backups
docs/            SRS, SDD, UI design, plan
knowledge-base/  Clinic data used by the agent
learning-notes/  What I learned per issue

## Run locally
Needs: Docker, uv, Node 20+

```bash
cp .env.example .env
pre-commit install          # once
docker compose up           # works after #4
```
