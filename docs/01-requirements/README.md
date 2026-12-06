# 01 — Requirements Specification

What goes here:
- Project vision: what the project is and the problem it solves
- Stakeholders and users (patient, clinic staff, clinic admin, ...)
- Functional requirements (what the system does)
- Non-functional requirements (how well it does it: speed, security, privacy, languages, ...)
- Scope: in / out
- What makes this project different

## Files
| File | What it is |
|------|-----------|
| `SRS-v0.4-en.pdf` | Current SRS (v0.4), English |
| `SRS-v0.4-ar.pdf` | Current SRS (v0.4), Arabic |
| `source/` | HTML sources + `build.sh` that renders the PDFs (headless Chrome) |
| `archive/` | Older versions (v0.1 draft, v0.2 and v0.3 PDFs) |

To change the SRS: edit `source/srs-en.html` and `source/srs-ar.html`, then run `source/build.sh`.

## What changed in v0.4
- Booking changes and cancellations go through a summary with a Confirm button, like new bookings.
- Urgent alerts reach the on-duty phones by WhatsApp template, with escalation to the owner (FR-HO-02, 06; NFR-PERF-04).
- Prices come only from the services table (BR-08); clashes with uploaded files are shown to the owner.
- New rules: reminder time must be longer than the cancellation notice (BR-09), who the booking is for (BR-10), attendance marking, the 24-hour WhatsApp window, opt-out from reminders.
- Go-live checklist (FR-CF-12), retention settings (FR-CF-13), patient data requests (FR-AC-05), unsupported message types (FR-WA-10).
- Every screen has empty, loading and error states; the AI is called "the assistant" in the interface (NFR-USE-06).
