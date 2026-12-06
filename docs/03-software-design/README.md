# 03 — Software Design

All design work is in one document: **`SDD-v0.4-ar.pdf`** (CLN-SDD-001, Arabic, 50 A4 pages, traces to SRS v0.4).
It uses the same format as the other formal design documents: a cover, document control, contents, a list of figures, numbered sections, figures and tables, and an appendix.

| Section | Contents |
|---------|----------|
| 1 | Introduction: purpose, scope, references, terms, diagram notation |
| 2 | Design decisions ADR-01…12, design goals mapped to the NFRs |
| 3 | Context diagram (DFD level 0), external entities |
| 4 | Use case catalog UC-01…25, two use case diagrams, detailed specs (UC-02, 04, 07, 10, 14) |
| 5 | Architecture (deployment view), backend layers, components, stack, project tree |
| 6 | Agent design: prompt layers, tools, RAG, safety layers, message batching and ordering, staff alerts and escalation, memory, evaluation, fallback |
| 7 | Data design: domain class diagram, four ERDs, constraints, retention |
| 8 | Service design: agent core and provider class diagrams |
| 9 | Dynamic behaviour: 3 activity, 5 sequence and 2 state diagrams |
| 10–11 | REST API and realtime events, roles matrix and security controls |
| 12–14 | Build plan M1–M10, risks, open decisions |
| App. A | Traceability matrix: every requirement → use case → design → module → screen |

## Build

```bash
zsh source/build.sh
```

- Source: `source/sdd.html` (content, styles and the pagination script) and `source/diagrams.js` (every diagram, drawn as SVG).
- Fonts load from Google Fonts, so the build needs an internet connection.
- Older versions are kept in `archive/`: v0.1 (the Mermaid draft), v0.2 and v0.3 (PDF and source).
