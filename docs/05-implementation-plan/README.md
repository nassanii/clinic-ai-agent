# 05 — Implementation Plan

How we build the Clinic AI Agent: sprints of one to three weeks, from an empty app on the server to the MVP and beyond. Each sprint's length comes from a realistic estimate (see [Dates](#dates)).

- **Board:** [Clinic AI Agent · Sprints](https://github.com/users/nassanii/projects/5) (all issues; group by *Milestone* to see sprints)
- **Milestones:** one per sprint, with the goal and the increment in the description
- **Layer labels:** every issue says which part of the system it touches: `frontend` (React dashboard), `backend` (FastAPI API and workers), `ai` (LLM, prompts, tools, RAG, evals), `database` (schema, migrations, constraints), `devops` (server, CI/CD, Docker, backups). An issue can have more than one.
- **Writer labels:** `by:me` means I write it by hand (the AI core and DevOps). `by:ai` means AI writes it and I review it (backend and frontend). An issue with both has a UI written by AI and an AI part written by hand.
- **Order:** issue titles start with their order inside the sprint (`1.`, `2.`, …); work top to bottom. Tasks inside an issue are in order too.
- **Issues:** each has tasks, *Done when*, and references to the SRS (`FR-…`, `SAF-…`, `BR-…`), the SDD and the screens (`S-xx`)

## Rules we follow

1. **Deploy on day one (walking skeleton).** Sprint 0 puts an empty app on the server with HTTPS and CI/CD. From then on every merge to `main` is tested and deployed automatically.
2. **Every sprint ends with a working increment on the server**, something we can show, not just code.
3. **Vertical slices.** A feature is done when it works from WhatsApp (or the dashboard) down to the database, with tests.
4. **Safety evals gate the deploy** (SAF-06). From Sprint 6 a failing safety case blocks the release.
5. **A screen is done when all its numbered notes work.** Every issue that builds a screen (`S-xx`) is checked against that screen's numbered notes in `UI design.pdf`, not only against the picture.
6. **Learning by doing, no vibe coding.** Each step is understood before it is merged; decisions (D1, D2, D3, D6, ADRs) are written into the SDD.

## Sprints at a glance

| Sprint | Dates | Goal | Increment at the end | Issues |
|---|---|---|---|---|
| [Sprint 0 · Walking skeleton](https://github.com/nassanii/clinic-ai-agent/milestone/1) | 7 Dec 2026 – 20 Dec 2026 | Deploy on day one: an empty app that runs end to end on the server, with HTTPS and CI/CD. | `https://api.<domain>/health` and `https://app.<domain>` are live. Every push to `main` is tested and deployed automatically. | #1–#9 |
| [Sprint 1 · WhatsApp in and out](https://github.com/nassanii/clinic-ai-agent/milestone/2) | 21 Dec 2026 – 24 Jan 2027 (exam break 26 Dec – 15 Jan) | A real WhatsApp message reaches our server, is stored once, and gets a reply. | Message the test number on WhatsApp → the message is saved → a fixed reply comes back. | #10–#16 |
| [Sprint 2 · The agent answers from clinic data](https://github.com/nassanii/clinic-ai-agent/milestone/3) | 25 Jan 2027 – 7 Feb 2027 | The fixed reply becomes the AI agent: it answers in the patient's dialect, with facts only from the clinic's data. | Ask «قديش سعر الليزر لكامل الجسم؟» on WhatsApp → the agent answers with the real price and the active offer. | #17–#24 |
| [Sprint 3 · Knowledge base (RAG)](https://github.com/nassanii/clinic-ai-agent/milestone/4) | 8 Feb 2027 – 28 Feb 2027 | The agent answers from the clinic's own files and FAQs, and says «ما بعرف» instead of inventing. | Upload a preparation PDF → ask about it on WhatsApp → grounded answer; an unknown question is recorded. | #25–#30 |
| [Sprint 4 · Booking on WhatsApp](https://github.com/nassanii/clinic-ai-agent/milestone/5) | 1 Mar 2027 – 14 Mar 2027 | A patient books a real appointment from the first message, and only after tapping «تأكيد». | The S-22 flow works end to end: price → day → slot list → «لمين الموعد؟» → summary → تأكيد → LM-xxxx. | #31–#37, #97 |
| [Sprint 5 · Log in and see it in the dashboard](https://github.com/nassanii/clinic-ai-agent/milestone/6) | 15 Mar 2027 – 21 Mar 2027 | Close the core loop: what happens on WhatsApp shows up in the dashboard for the right people. | Reem signs up, invites Sara; both see the WhatsApp conversations and today's bookings. ⭐ Portfolio demo point. | #38–#43 |
| ⭐ | | **Portfolio demo point** (end of Sprint 5) | WhatsApp → agent → booking → dashboard works end to end. Good moment to start applying for jobs. | |
| [Sprint 6 · Safety and handoff](https://github.com/nassanii/clinic-ai-agent/milestone/7) | 22 Mar 2027 – 4 Apr 2027 | The agent knows when to stop: emergencies, medical questions and «بدي موظف» reach a human who can take over. | An emergency message gets the fixed reply before any LLM call and lights the red bar; Sara takes over and replies from the dashboard. | #44–#49 |
| [Sprint 7 · On-duty alerts, templates and the 24-hour window](https://github.com/nassanii/clinic-ai-agent/milestone/8) | 5 Apr 2027 – 11 Apr 2027 | Urgent cases reach a real phone at night, and nobody breaks WhatsApp's 24-hour rule. | An urgent message at 23:41 → on-duty phone gets the alert → opens the link → takes over on the phone (S-25). | #50–#54 |
| [Sprint 8 · Reminders, reschedule and cancel](https://github.com/nassanii/clinic-ai-agent/milestone/9) | 12 Apr 2027 – 18 Apr 2027 | Bookings stay alive: reminders go out, and patients can move or cancel within the clinic's rules. | The S-23 flow: reminder → «تغيير الموعد» → new slot → تأكيد; a late cancel goes to staff. | #55–#59 |
| [Sprint 9 · Clinic settings and knowledge in the dashboard](https://github.com/nassanii/clinic-ai-agent/milestone/10) | 19 Apr 2027 – 25 Apr 2027 | A clinic owner can set everything up from the dashboard, without us touching the database. | Reem edits services, hours and rules, uploads a file, and the agent's answers change right after saving. | #60–#64 |
| [Sprint 10 · Go-live: playground, checklist, WhatsApp connect](https://github.com/nassanii/clinic-ai-agent/milestone/11) | 26 Apr 2027 – 9 May 2027 | A new clinic can go from sign-up to a live assistant by itself. | New clinic: settings → playground test → checklist all green → connect WhatsApp → switch on. | #65–#70 |
| [Sprint 11 · MVP release 🚩](https://github.com/nassanii/clinic-ai-agent/milestone/12) | 10 May 2027 – 23 May 2027 | Release v1.0 to the 3 pilot clinics, meeting the SRS definition of done. | Production is live and separate from staging. 🚩 MVP: the SRS definition of done passes for 3 real clinics. | #71–#76 |
| 🚩 | | **MVP line** | Everything above is the MVP: all SRS *Must* requirements and the definition of done (SRS §8). Everything below builds on top of it. | |
| [Sprint 12 · Voice, media and delivery status](https://github.com/nassanii/clinic-ai-agent/milestone/13) | 24 May 2027 – 6 Jun 2027 | First increment on top of the MVP: the agent handles voice notes, images and unsupported types. | A voice note is understood and repeated back; images are stored for staff; message ticks show delivery. | #77–#80 |
| [Sprint 13 · Insights and manual bookings](https://github.com/nassanii/clinic-ai-agent/milestone/14) | 7 Jun 2027 – 13 Jun 2027 | The clinic learns from the data: analytics, action-needed list, unanswered questions, attendance. | Overview shows each number next to the clinic's usual range; staff book walk-ins and mark attendance. | #81–#85 |
| [Sprint 14 · Platform admin and AI quality](https://github.com/nassanii/clinic-ai-agent/milestone/15) | 14 Jun 2027 – 27 Jun 2027 | Run the platform: admin view, offers and retention settings, and better AI quality and cost. | Admin sees clinics, errors and AI cost without patient data; evals judge tone, and prompt caching cuts cost. | #86–#91, #98 |
| [Phase 2 · Later](https://github.com/nassanii/clinic-ai-agent/milestone/16) | later | Planned after the pilot (SRS §7.2). Not scheduled. | — | #92–#96 |

## Sprint details

### Sprint 0 · Walking skeleton

*7 Dec 2026 – 20 Dec 2026*

**Goal:** Deploy on day one: an empty app that runs end to end on the server, with HTTPS and CI/CD.  
**Increment:** `https://api.<domain>/health` and `https://app.<domain>` are live. Every push to `main` is tested and deployed automatically.

1. #1 Repo structure and local dev setup `area:infra` `must` `devops`
2. #2 FastAPI skeleton with /health `area:infra` `must` `backend`
3. #3 React dashboard skeleton (Vite, RTL, Yasmin tokens) `area:dashboard` `must` `frontend`
4. #4 Docker Compose: api, worker, dashboard, PostgreSQL + pgvector, Redis `area:infra` `must` `devops` `database`
5. #5 ADR: self-host on our VPS instead of managed services `area:docs` `decision` `must` `devops`
6. #6 Server: subdomains, reverse proxy and HTTPS `area:infra` `must` `devops`
7. #7 CI: lint and tests on every push and PR `area:infra` `test` `must` `devops`
8. #8 CD: build images, push to GHCR, deploy over SSH `area:infra` `must` `devops`
9. #9 Backups, uptime check and error tracking `area:infra` `must` `devops` `database`

### Sprint 1 · WhatsApp in and out

*21 Dec 2026 – 24 Jan 2027 (exam break 26 Dec – 15 Jan)*

**Goal:** A real WhatsApp message reaches our server, is stored once, and gets a reply.  
**Increment:** Message the test number on WhatsApp → the message is saved → a fixed reply comes back.

1. #10 Meta app and WhatsApp Cloud API test number `area:whatsapp` `must` `backend`
2. #14 Decide the job queue library (D1) `area:infra` `decision` `must` `backend`
3. #11 Core schema v1: clinics, numbers, patients, conversations, messages `area:auth` `must` `database`
4. #12 Webhook: verify challenge and signature `area:whatsapp` `must` `backend`
5. #13 Route by receiving number and process each message once `area:whatsapp` `must` `backend` `database`
6. #15 Conversation worker: lock and 4-second batching `area:whatsapp` `must` `backend`
7. #16 Send text replies (outbound client with retries) `area:whatsapp` `must` `backend`

### Sprint 2 · The agent answers from clinic data

*25 Jan 2027 – 7 Feb 2027*

**Goal:** The fixed reply becomes the AI agent: it answers in the patient's dialect, with facts only from the clinic's data.  
**Increment:** Ask «قديش سعر الليزر لكامل الجسم؟» on WhatsApp → the agent answers with the real price and the active offer.

1. #17 Clinic data schema and seed (profile, practitioners, services, hours, offers) `area:booking` `must` `database`
2. #18 Claude client and the agent loop (tool calling) `area:agent` `must` `ai` `backend`
3. #19 Layered system prompt (platform, clinic, instructions, conversation) `area:agent` `must` `ai`
4. #20 Tools: get_clinic_info and list_services `area:agent` `must` `ai` `backend`
5. #21 First reply: AI introduction and privacy link `area:agent` `must` `ai`
6. #22 Conversation memory and returning patients `area:agent` `must` `ai` `database`
7. #23 Turn tracing: tokens, cost, latency, tool calls `area:agent` `must` `ai` `database`
8. #24 Evals harness v1 (runs in CI) `area:safety` `test` `must` `ai` `devops`

### Sprint 3 · Knowledge base (RAG)

*8 Feb 2027 – 28 Feb 2027*

**Goal:** The agent answers from the clinic's own files and FAQs, and says «ما بعرف» instead of inventing.  
**Increment:** Upload a preparation PDF → ask about it on WhatsApp → grounded answer; an unknown question is recorded.

1. #25 Decide embeddings and speech-to-text providers (D2) `area:rag` `decision` `must` `ai`
2. #30 Sample knowledge for the 3 pilot clinics `area:rag` `must` `ai`
3. #26 Ingestion pipeline: extract, chunk, embed, store `area:rag` `must` `ai` `database`
4. #27 search_knowledge: query rewriting, hybrid search, RRF, threshold `area:rag` `must` `ai` `database`
5. #28 Treat retrieved text as data, never as instructions or prices `area:safety` `must` `ai`
6. #29 record_unanswered with grouping by meaning `area:rag` `must` `ai` `database`

### Sprint 4 · Booking on WhatsApp

*1 Mar 2027 – 14 Mar 2027*

**Goal:** A patient books a real appointment from the first message, and only after tapping «تأكيد».  
**Increment:** The S-22 flow works end to end: price → day → slot list → «لمين الموعد؟» → summary → تأكيد → LM-xxxx.

1. #31 Booking Provider interface and the built-in module `area:booking` `must` `backend` `database`
2. #32 Availability engine `area:booking` `must` `backend`
3. #33 No double booking (exclusion constraint) `area:booking` `must` `database`
4. #97 Audit log: append-only record of agent and staff actions `area:safety` `must` `backend` `database`
5. #34 Tools: check_availability and propose_booking `area:agent` `area:booking` `must` `ai` `backend`
6. #35 Interactive messages: buttons and lists `area:whatsapp` `must` `backend`
7. #36 Confirm tap handled by the system, then the confirmation message `area:booking` `must` `backend` `database`
8. #37 Reply check: every price, time and practitioner must match a tool result `area:safety` `must` `ai`

### Sprint 5 · Log in and see it in the dashboard

*15 Mar 2027 – 21 Mar 2027*

**Goal:** Close the core loop: what happens on WhatsApp shows up in the dashboard for the right people.  
**Increment:** Reem signs up, invites Sara; both see the WhatsApp conversations and today's bookings. ⭐ Portfolio demo point.

1. #38 Decide the transactional email provider (D6) `area:auth` `decision` `must` `backend`
2. #39 Sign up, verify email, log in, reset password `area:auth` `must` `frontend` `backend` `database`
3. #40 Invite staff and roles `area:auth` `must` `frontend` `backend`
4. #41 App shell: sidebar, agent status card, routing `area:dashboard` `must` `frontend`
5. #42 Conversations: list and thread (read-only) `area:dashboard` `must` `frontend` `backend`
6. #43 Bookings: day board (read-only) `area:dashboard` `must` `frontend` `backend`

### Sprint 6 · Safety and handoff

*22 Mar 2027 – 4 Apr 2027*

**Goal:** The agent knows when to stop: emergencies, medical questions and «بدي موظف» reach a human who can take over.  
**Increment:** An emergency message gets the fixed reply before any LLM call and lights the red bar; Sara takes over and replies from the dashboard.

1. #44 Red-flag check before the LLM and the fixed emergency message `area:safety` `must` `ai` `backend`
2. #45 Small-model classifier for medical questions and hidden emergencies `area:safety` `must` `ai`
3. #46 handoff_to_staff with summary and expectation message `area:agent` `must` `ai` `backend`
4. #47 Take over, reply, return, close (dashboard) `area:dashboard` `must` `frontend` `backend`
5. #48 Realtime updates and the urgent banner (SSE) `area:dashboard` `must` `frontend` `backend`
6. #49 Privacy and manipulation guards + eval gate before deploy `area:safety` `test` `must` `ai` `devops`

### Sprint 7 · On-duty alerts, templates and the 24-hour window

*5 Apr 2027 – 11 Apr 2027*

**Goal:** Urgent cases reach a real phone at night, and nobody breaks WhatsApp's 24-hour rule.  
**Increment:** An urgent message at 23:41 → on-duty phone gets the alert → opens the link → takes over on the phone (S-25).

1. #50 Submit and track message templates `area:whatsapp` `must` `frontend` `backend`
2. #51 On-duty alerts and escalation to the owner `area:whatsapp` `must` `backend`
3. #52 Mobile take-over page `area:dashboard` `must` `frontend`
4. #53 24-hour window: block free text, offer templates `area:whatsapp` `must` `frontend` `backend`
5. #54 Agent on/off and the away message `area:agent` `must` `frontend` `backend`

### Sprint 8 · Reminders, reschedule and cancel

*12 Apr 2027 – 18 Apr 2027*

**Goal:** Bookings stay alive: reminders go out, and patients can move or cancel within the clinic's rules.  
**Increment:** The S-23 flow: reminder → «تغيير الموعد» → new slot → تأكيد; a late cancel goes to staff.

1. #55 Tools: list_my_bookings, propose_reschedule, propose_cancellation `area:agent` `area:booking` `must` `ai` `backend`
2. #57 Opt-in rules for business-initiated messages `area:whatsapp` `must` `backend` `database`
3. #56 Reminder scheduler with Confirm / Reschedule buttons `area:whatsapp` `must` `backend`
4. #58 Confirmations for changes and cancellations (template outside the window) `area:whatsapp` `must` `backend`
5. #59 Idle close after 24 h `area:agent` `must` `backend`

### Sprint 9 · Clinic settings and knowledge in the dashboard

*19 Apr 2027 – 25 Apr 2027*

**Goal:** A clinic owner can set everything up from the dashboard, without us touching the database.  
**Increment:** Reem edits services, hours and rules, uploads a file, and the agent's answers change right after saving.

1. #60 Settings: clinic profile and practitioners `area:dashboard` `must` `frontend` `backend`
2. #61 Settings: services and prices `area:dashboard` `must` `frontend` `backend`
3. #62 Settings: hours, holidays and booking rules (BR-09 validation) `area:dashboard` `must` `frontend` `backend`
4. #63 Settings: knowledge sources and FAQs `area:dashboard` `must` `frontend` `backend`
5. #64 Settings: assistant tone, languages, custom instructions, emergency `area:dashboard` `must` `frontend` `backend` `ai`

### Sprint 10 · Go-live: playground, checklist, WhatsApp connect

*26 Apr 2027 – 9 May 2027*

**Goal:** A new clinic can go from sign-up to a live assistant by itself.  
**Increment:** New clinic: settings → playground test → checklist all green → connect WhatsApp → switch on.

1. #65 Test playground (sandbox) with «كيف فكّر» `area:dashboard` `area:agent` `must` `frontend` `ai`
2. #67 Connect WhatsApp with Embedded Signup (+ manual fallback) `area:whatsapp` `must` `frontend` `backend`
3. #66 Go-live checklist `area:dashboard` `must` `frontend` `backend`
4. #68 Overview page `area:dashboard` `must` `frontend` `backend`
5. #69 Patient data export and delete `area:auth` `must` `frontend` `backend` `database`
6. #70 Empty, loading and error states everywhere `area:dashboard` `must` `frontend`

### Sprint 11 · MVP release 🚩

*10 May 2027 – 23 May 2027*

**Goal:** Release v1.0 to the 3 pilot clinics, meeting the SRS definition of done.  
**Increment:** Production is live and separate from staging. 🚩 MVP: the SRS definition of done passes for 3 real clinics.

1. #71 Production environment, separate from staging `area:infra` `must` `devops`
2. #72 End-to-end tests for the definition of done (Playwright) `area:dashboard` `test` `must` `frontend` `backend`
3. #73 Performance and reliability check `area:infra` `test` `must` `backend` `devops`
4. #74 Security checklist `area:infra` `area:auth` `must` `backend` `database` `devops`
5. #75 Onboard the 3 pilot clinics (configuration only) `area:docs` `must` `devops`
6. #76 Release v1.0.0 and portfolio write-up `area:docs` `must` `devops`

### Sprint 12 · Voice, media and delivery status

*24 May 2027 – 6 Jun 2027*

**Goal:** First increment on top of the MVP: the agent handles voice notes, images and unsupported types.  
**Increment:** A voice note is understood and repeated back; images are stored for staff; message ticks show delivery.

1. #78 Images and files stored with the conversation `area:whatsapp` `should` `frontend` `backend`
2. #77 Voice notes: speech-to-text and repeat-back `area:agent` `should` `ai` `backend`
3. #79 Unsupported message types `area:whatsapp` `should` `backend`
4. #80 Outgoing message status (sent, delivered, read, failed) `area:whatsapp` `should` `frontend` `backend`

### Sprint 13 · Insights and manual bookings

*7 Jun 2027 – 13 Jun 2027*

**Goal:** The clinic learns from the data: analytics, action-needed list, unanswered questions, attendance.  
**Increment:** Overview shows each number next to the clinic's usual range; staff book walk-ins and mark attendance.

1. #84 Attendance: attended / no-show `area:booking` `should` `frontend` `backend`
2. #85 Manual bookings from the dashboard `area:booking` `should` `frontend` `backend`
3. #83 Unanswered questions page `area:dashboard` `should` `frontend` `ai`
4. #81 Analytics with usual ranges `area:dashboard` `should` `frontend` `database`
5. #82 Action needed list `area:dashboard` `should` `frontend` `backend`

### Sprint 14 · Platform admin and AI quality

*14 Jun 2027 – 27 Jun 2027*

**Goal:** Run the platform: admin view, offers and retention settings, and better AI quality and cost.  
**Increment:** Admin sees clinics, errors and AI cost without patient data; evals judge tone, and prompt caching cuts cost.

1. #86 Platform admin (no patient data) `area:auth` `should` `frontend` `backend` `database`
2. #87 Offers settings UI `area:dashboard` `should` `frontend`
3. #88 Retention settings and the daily retention job `area:infra` `should` `backend` `database`
4. #89 Disconnect WhatsApp `area:whatsapp` `should` `frontend` `backend`
5. #90 LLM-as-judge in the evals `area:safety` `test` `should` `ai`
6. #91 Prompt caching for the stable prompt layers `area:agent` `should` `ai`
7. #98 Dashboard in English (second language) `area:dashboard` `should` `frontend`

### Phase 2 · Later

**Goal:** Planned after the pilot (SRS §7.2). Not scheduled.  
**Increment:** —

1. #92 Google Calendar as a Booking Provider `area:booking` `could` `backend`
2. #93 Staff assistant agent `area:agent` `could` `ai`
3. #94 After-care follow-up `area:agent` `could` `ai` `backend`
4. #95 Next-session reminders and waitlist `area:booking` `could` `backend` `database`
5. #96 Satisfaction rating after the visit `area:whatsapp` `could` `backend`

## MVP coverage (SRS §8)

| SRS capability | Sprints |
|---|---|
| 1 Authentication, team and multi-tenancy | S1 (RLS), S4 (audit log), S5, S10 (data requests) |
| 2 WhatsApp integration and templates | S1, S4, S7, S10 |
| 3 AI agent with RAG and tool calling | S2, S3, S4, S6, S8 |
| 4 Clinic knowledge base | S3, S9 |
| 5 Booking tool and built-in booking module | S4, S8 |
| 6 Confirmations, reminders and opt-in | S4, S8 |
| 7 Human handoff and urgent alerts | S6, S7 |
| 8 Dashboard: overview, conversations, bookings | S5, S6, S10 |
| 9 Clinic data, agent configuration, playground, go-live checklist | S2 (data), S7, S9, S10 |
| 10 Medical safety and evaluation set | S2 (harness), S3, S4, S6 |

## Coverage check (6 Dec 2026)

Every ID in the SRS, the SDD, the wireframes and the UI design was checked against the issues:

- **All FR, SAF and BR requirements** have an issue, and every *Must* lands in Sprint 0–11. FR-BK-07 (*Could*) is in Phase 2 on purpose.
- **All screens S-01 – S-25** are referenced by at least one issue. The numbered notes inside each screen were checked too, and the details they describe (timers, filters, previews, the patient panel, test alert…) are tasks in the issues. The wireframes and use cases are covered through the screens and the FRs.
- **Every NFR** has a task or a measured check (#73 performance, #74 security, #75 setup time, #24 reply length and dialects).
- **Open questions:** Q1 → #75, Q9 → #5, Q10 → #10 (Tech Provider application starts in Sprint 1).

## Dates

The dates were planned again on 10 Dec 2026. The first plan gave every sprint one week, which was too short for the issues written by hand.

- **How it was estimated:** each sprint's length depends on how many `by:me` issues it has. These issues decide the pace, because AI cannot write them faster. The `by:ai` issues still take time to review, test and connect.
- **Working time:** about 6 focused hours a day, 6 days a week.
- **Exam break:** there is no project work from 26 Dec 2026 to 15 Jan 2027: about 10 days of study, then exams from 4–5 Jan to 15 Jan. Sprint 1 starts before the break and ends after it, so every date from Sprint 1 on is 3 weeks later. Other university time is not counted.
- **Job search:** applications start at the demo point (end of Sprint 5). From then on, applications and interviews take about a quarter of the time, so Sprints 6–14 are about 25% longer.
- **Key dates:** demo point 21 Mar 2027 · MVP 23 May 2027 · Sprint 14 done 27 Jun 2027.

Dates are targets. If a sprint slips, we move the next milestones; we do not skip the increment.
