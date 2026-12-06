> **Superseded** by the current SRS PDFs in the parent folder. Kept for history.

# Software Requirements Specification (SRS) — Clinic AI Agent

| | |
|---|---|
| Version | 0.1 (draft) |
| Date | 2026-12-05 |
| Status | For review: priorities and open questions to be decided |

---

## 1. Introduction

### 1.1 Purpose
This document defines what the Clinic AI Agent must do (functional requirements) and how well it must do it (non-functional requirements). Every later artifact (wireframes, diagrams, code) must trace back to a requirement ID here.

### 1.2 Product in one sentence
An AI agent that talks to **patients on WhatsApp** (answers questions, books appointments, follows up after treatment) and assists **doctors and staff through a web dashboard** (schedule, patient summaries, handoffs, clinic knowledge), for dental, cosmetic and dermatology clinics.

### 1.3 Definitions

| Term | Meaning |
|------|---------|
| Agent | An LLM that can reason, decide, and call **tools** to take actions (book, cancel, search) |
| Tool | A function the agent can call, e.g. `check_availability(date, doctor)` |
| RAG | Retrieval-Augmented Generation: search the clinic's knowledge base first, then answer from what was found |
| Knowledge base (KB) | The clinic's own data: services, prices, doctors, hours, policies, FAQs, after-care instructions |
| Handoff | The agent stops and passes the conversation to a human staff member |
| Tenant | One clinic. The system serves several clinics, and each clinic's data is isolated |
| MoSCoW | Priority: **M**ust, **S**hould, **C**ould, **W**on't (this version) |

### 1.4 Initial clinics
1. Dental clinic
2. Cosmetic clinic
3. Dermatology clinic

---

## 2. Problem Statement

**Clinic side**
- Reception spends most of its day answering the same WhatsApp questions: "how much?", "where are you?", "are you open Friday?".
- Messages after working hours go unanswered, and those patients book somewhere else.
- No-shows waste doctor time and nobody follows up.
- The doctor meets the patient knowing nothing beyond a name in the calendar.
- After-care questions ("can I eat after the extraction?") go to the doctor's personal phone.

**Patient side**
- They wait hours for a reply to a simple question.
- Prices are unclear ("it depends, come for a consultation").
- They forget appointments and after-care instructions.
- They don't know whether a symptom after treatment is normal or an emergency.

---

## 3. Stakeholders and Users

| Actor | Channel | Main goal |
|-------|---------|-----------|
| **Patient** (new or returning) | WhatsApp | Fast answers, easy booking, guidance after treatment |
| **Doctor** | Dashboard | Arrive prepared, protect their time, stay in control of what is said medically |
| **Receptionist / staff** | Dashboard | Fewer repetitive messages, take over only when needed |
| **Clinic admin** (owner or manager) | Dashboard | Control the clinic's data and the agent's behavior, see results |
| **System admin** (us) | Dashboard | Onboard clinics, monitor cost and errors |
| WhatsApp Business API | External system | Message delivery |
| LLM provider | External system | Reasoning and generation |

---

## 4. Thinking as the Users

### 4.1 Patient journey

Persona: **Lina, 29**, wants laser hair removal. She works until 6 pm and messages at 11 pm.

| Stage | What Lina does or needs | What the agent must do | Req. |
|-------|------------------------|------------------------|------|
| Discover | "How much is full-body laser? How many sessions?" | Answer from the clinic's price list, with no made-up numbers | FR-K-01, FR-K-03 |
| Hesitate | "Does it hurt? Is it safe for dark skin?" | Answer general FAQ from the KB; for anything personal, recommend a consultation | FR-K-01, NFR-SAF-01 |
| Book | "Thursday evening, a female doctor if possible" | Show real free slots, filtered by her preference, and book | FR-A-01..03 |
| Before visit | Forgets | Reminder 24h before, with a confirm or reschedule option | FR-N-01 |
| Before visit | "Should I shave before?" | Send the service's preparation instructions | FR-N-03 |
| After visit | "My skin is red, is that normal?" | Answer from the after-care instructions; if a red-flag symptom appears, escalate | FR-F-02, NFR-SAF-03 |
| Return | Next session due in 4 weeks | Remind her to book the next session | FR-F-03 |
| Feedback | | Ask for a rating 2 days later | FR-F-04 |

Persona: **Abu Omar, 55**, toothache at 2 am, sends a **voice note**.

| Need | Agent must | Req. |
|------|-----------|------|
| Sends voice notes, not text | Understand voice messages | FR-P-04 |
| Possible emergency (swelling, fever) | Do not diagnose. Give the clinic's emergency guidance and number, and flag it urgent for staff | NFR-SAF-03, FR-H-02 |
| Wants the earliest slot | Offer the first available slot or the emergency slot | FR-A-01 |

Persona: **Rana**, dermatology patient, sends a **photo** of a mole.

| Need | Agent must | Req. |
|------|-----------|------|
| "What is this?" | **Never** diagnose from the photo. Attach it to her file for the doctor, and offer a consultation booking | NFR-SAF-01, FR-P-05 |

### 4.2 Doctor journey

Persona: **Dr. Khaled**, dentist, 12 patients a day, hates surprises.

| Moment | What Dr. Khaled needs | Req. |
|--------|----------------------|------|
| Morning | "What's my day?" Schedule plus a one-line summary per patient | FR-D-01, FR-D-02 |
| Before each patient | Short brief: reason for visit, what they asked on WhatsApp, attached photos, last visit | FR-D-02 |
| Between patients | Ask the agent in natural language: "Who cancelled this week?", "When did Ahmad last come?" | FR-D-03 |
| Medical control | Approve the after-care instructions and FAQs the agent uses, so it says only what the doctor agreed to | FR-K-04 |
| Patient asks a medical question | The agent must route to the doctor, not answer | NFR-SAF-01, FR-H-01 |
| Unavailable days | Block holidays and conference days so the agent stops booking them | FR-A-06 |
| After treatment | Choose which after-care protocol a patient gets | FR-F-01 |

Persona: **Maya**, receptionist.

| Need | Req. |
|------|------|
| See all live WhatsApp conversations in one inbox | FR-S-01 |
| Take over a conversation and hand it back to the agent | FR-H-03 |
| Get alerted on urgent or angry conversations | FR-H-02 |
| Book or edit appointments manually (walk-ins, phone calls) | FR-A-05 |

Persona: **Clinic owner**

| Need | Req. |
|------|------|
| Edit services, prices, hours and FAQs without a developer | FR-K-02 |
| Set the agent's tone and rules (e.g. "never give discounts") | FR-C-01 |
| See results: conversations, bookings made by the agent, no-show rate, top questions | FR-C-02 |
| Know what the agent couldn't answer, to improve the KB | FR-K-05 |

---

## 5. Functional Requirements

Each requirement has an ID, a priority (MoSCoW), and the concept it teaches us.

### 5.1 Patient conversation (WhatsApp) — `FR-P`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-P-01 | The system shall receive and reply to patient messages on WhatsApp | Must | Webhooks, integrations |
| FR-P-02 | The agent shall reply in the patient's language (Arabic or English) and keep a polite, clinic-defined tone | Must | Prompting |
| FR-P-03 | The agent shall remember the conversation context and recognize returning patients by phone number | Must | Memory, state |
| FR-P-04 | The agent shall understand voice messages | Should | Speech-to-text |
| FR-P-05 | The agent shall accept images and attach them to the patient record, without analyzing them medically | Should | Multimodal input |
| FR-P-06 | The agent shall collect basic patient info (name, age, reason for visit) when booking for the first time | Must | Structured extraction |

### 5.2 Knowledge and answers (RAG) — `FR-K`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-K-01 | The agent shall answer questions about services, prices, doctors, hours, location and policies **only from the clinic's KB** | Must | RAG |
| FR-K-02 | Clinic admin shall add, edit and delete KB content (text and files such as PDF price lists) from the dashboard | Must | Ingestion, chunking, embeddings |
| FR-K-03 | When the KB has no answer, the agent shall say so and offer a handoff instead of guessing | Must | Grounding |
| FR-K-04 | Medical content (after-care, preparation) shall be marked "doctor-approved" before the agent can use it | Should | Content workflow |
| FR-K-05 | The system shall log unanswered questions and show them to the clinic admin | Should | Feedback loop |
| FR-K-06 | Each clinic's KB shall be isolated; the agent of clinic A never sees clinic B's data | Must | Multi-tenancy, metadata filtering |

### 5.3 Appointments (tools) — `FR-A`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-A-01 | The agent shall check real availability by service, doctor and date | Must | Tool calling |
| FR-A-02 | The agent shall book an appointment after the patient confirms the details | Must | Tool calling, confirmation step |
| FR-A-03 | The agent shall reschedule and cancel appointments following the clinic's policy | Must | Business rules |
| FR-A-04 | Each service shall have a duration, and booking shall respect it (a 15-min check-up versus a 90-min whitening) | Must | Domain modeling |
| FR-A-05 | Staff shall create, edit and cancel appointments manually from the dashboard | Must | CRUD |
| FR-A-06 | Doctors shall define working hours and block days off | Must | Scheduling |
| FR-A-07 | The system shall prevent double booking, including when two patients book the same slot at the same moment | Must | Concurrency |
| FR-A-08 | Waitlist: when a slot is freed, offer it to waiting patients | Could | Event-driven flows |

### 5.4 Notifications — `FR-N`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-N-01 | Send a reminder 24h before the appointment, with confirm or reschedule | Must | Scheduled jobs |
| FR-N-02 | Mark the appointment "confirmed" or "at risk" based on the patient's reply | Should | State machines |
| FR-N-03 | Send service-specific preparation instructions before the visit | Should | Templates |

### 5.5 After-care and follow-up — `FR-F`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-F-01 | After a visit, send the after-care instructions of the performed service | Should | Workflows |
| FR-F-02 | Answer after-care questions from the approved instructions, and escalate red-flag symptoms | Should | RAG + safety |
| FR-F-03 | Remind patients when their next session or check-up is due (laser sessions, 6-month dental check-up) | Could | Scheduling |
| FR-F-04 | Ask for a satisfaction rating after the visit | Could | — |

### 5.6 Handoff to humans — `FR-H`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-H-01 | The agent shall hand off when: the patient asks for a human, a medical opinion is requested, or the agent can't help | Must | Agent routing |
| FR-H-02 | Urgent cases (emergency keywords, angry patient) shall be flagged and alert staff | Must | Classification |
| FR-H-03 | Staff shall take over a conversation and hand it back; the agent stays silent while a human is in control | Must | Conversation state |
| FR-H-04 | On handoff, staff shall see an auto-generated summary of the conversation | Should | Summarization |

### 5.7 Staff dashboard — `FR-S`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-S-01 | Unified inbox of all WhatsApp conversations, with status (agent, human, urgent, closed) | Must | Real-time UI |
| FR-S-02 | Calendar view per doctor | Must | — |
| FR-S-03 | Patient list with profile: info, appointments, conversation history, attachments | Must | — |
| FR-S-04 | Login with roles: doctor, staff, clinic admin, system admin | Must | Auth, RBAC |

### 5.8 Doctor assistant (agent inside the dashboard) — `FR-D`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-D-01 | Doctor can ask "What's my schedule today or tomorrow?" | Must | Tool calling |
| FR-D-02 | Pre-visit brief for each patient: reason, WhatsApp summary, attachments, last visit | Should | Summarization |
| FR-D-03 | Natural-language questions about the clinic's data ("How many no-shows this month?") | Could | Text-to-query tools |
| FR-D-04 | Doctor can add a short visit note by text or voice after the visit | Could | Speech-to-text |

### 5.9 Clinic configuration and reports — `FR-C`

| ID | Requirement | Priority | Learning |
|----|-------------|----------|----------|
| FR-C-01 | Clinic admin configures: clinic profile, services (name, price or range, duration), doctors, hours, cancellation policy, agent tone and rules | Must | Configuration |
| FR-C-02 | Reports: conversations, bookings made by the agent, handoff rate, no-show rate, top questions | Should | Analytics |
| FR-C-03 | System admin can onboard a new clinic without code changes | Should | Multi-tenancy |

---

## 6. Non-Functional Requirements

### 6.1 Medical safety — `NFR-SAF` (the most important section)

| ID | Requirement |
|----|-------------|
| NFR-SAF-01 | The agent shall **never** diagnose, prescribe medication, or judge a photo medically. It routes these to the doctor |
| NFR-SAF-02 | The agent shall not invent prices, discounts, doctors or availability. Every fact comes from the KB or a tool result |
| NFR-SAF-03 | Red-flag symptoms (heavy bleeding, breathing difficulty, severe swelling, high fever, allergic reaction) shall trigger the clinic's emergency message plus an urgent staff alert |
| NFR-SAF-04 | The agent shall disclose that it is an AI assistant at the start of a new conversation |
| NFR-SAF-05 | The system shall be testable against a fixed set of risky questions before each release (evaluation set) |

### 6.2 Privacy and security — `NFR-SEC`

| ID | Requirement |
|----|-------------|
| NFR-SEC-01 | Health data is sensitive: encrypted in transit (HTTPS) and at rest |
| NFR-SEC-02 | Strict tenant isolation, in the database and in the vector store |
| NFR-SEC-03 | Role-based access: staff see only their clinic, and doctors see only what their role allows |
| NFR-SEC-04 | Patient consent message on the first conversation; patient can ask for their data to be deleted |
| NFR-SEC-05 | Audit log of every agent action (tool calls, bookings, cancellations) and every staff action |
| NFR-SEC-06 | Send the LLM only the data a task needs (data minimization) |

### 6.3 Performance and availability — `NFR-PERF`

| ID | Requirement |
|----|-------------|
| NFR-PERF-01 | Agent reply on WhatsApp in under 10 seconds for 95% of messages |
| NFR-PERF-02 | 24/7 availability for the patient channel |
| NFR-PERF-03 | If the LLM provider fails, the patient gets a polite fallback message and staff are notified |

### 6.4 Usability and language — `NFR-USE`

| ID | Requirement |
|----|-------------|
| NFR-USE-01 | Understand Arabic (dialects, Arabizi such as "kam se3r") and English |
| NFR-USE-02 | Dashboard supports Arabic (RTL) and English |
| NFR-USE-03 | Short WhatsApp replies; use lists and buttons where WhatsApp supports them |
| NFR-USE-04 | Clinic staff can use the dashboard without training beyond 30 minutes |

### 6.5 Cost, maintainability and scalability — `NFR-OPS`

| ID | Requirement |
|----|-------------|
| NFR-OPS-01 | Track LLM token cost per clinic and per conversation |
| NFR-OPS-02 | Switching the LLM provider or model shall not require rewriting business logic |
| NFR-OPS-03 | Grow from 3 to 50 clinics without architectural change |
| NFR-OPS-04 | Clear module boundaries (channel, agent, tools, knowledge, scheduling, dashboard), so each can be learned and tested alone |

---

## 7. Business Rules

| ID | Rule |
|----|------|
| BR-01 | Bookings only inside the doctor's working hours and not on blocked days |
| BR-02 | Each clinic sets a cancellation window (e.g. no free cancellation within 12h) |
| BR-03 | The agent never offers discounts unless the clinic has defined an active offer in the KB |
| BR-04 | Prices may be exact or a range ("from X to Y, final price after consultation"), as defined by the clinic |
| BR-05 | A booking requires explicit confirmation from the patient before it is saved |
| BR-06 | While a human has taken over a conversation, the agent sends nothing |

---

## 8. Scope

### In scope (version 1)
WhatsApp patient agent · RAG over each clinic's KB · booking, rescheduling and cancelling · reminders · handoff · staff dashboard (inbox, calendar, patients, KB, settings) · basic doctor assistant · 3 clinics.

### Out of scope (version 1)
Online payments · insurance · full electronic medical records (EMR) · voice calls · medical diagnosis of any kind · native mobile app · integration with existing clinic software (to be decided, see open questions).

---

## 9. What Makes Us Different

1. **Built for specialty clinics**, not a generic chatbot: services have durations, sessions, preparation and after-care.
2. **Safety by design**: no diagnosis, grounded answers only, red-flag escalation, doctor-approved medical content.
3. **The relationship continues after the visit**: after-care, next-session reminders and follow-up, which is where clinics lose patients today.
4. **Doctor in control**: the doctor approves what the agent says medically and gets a brief before every patient.
5. **Speaks like the patient**: Arabic dialects, Arabizi and voice notes, on WhatsApp where patients already are.
6. **Learns where it fails**: unanswered questions feed back into the KB.

---

## 10. Constraints and Assumptions

- **WhatsApp Business API** needs a verified Meta Business account and approved message templates for messages sent outside the 24-hour window (reminders, follow-ups). For learning, start with the test number from Meta's developer account.
- The clinics provide their data (services, prices, doctors, hours, policies).
- Assumed: the clinics have no booking system we must integrate with (to confirm).

---

## 11. Open Questions (decide before wireframes)

| # | Question | Affects |
|---|----------|---------|
| Q1 | Do the 3 clinics already use a booking system, or do we build our own? | FR-A, scope |
| Q2 | Which Arabic dialects do the patients speak? Do we need Turkish? | NFR-USE-01 |
| Q3 | Review the MoSCoW priorities: what is the smallest first version (MVP) that is still useful? | Plan |
| Q4 | Does each clinic get its own WhatsApp number? (Assumed yes) | FR-P-01, tenancy |
| Q5 | Exact prices or ranges per clinic? | BR-04 |
