# 02 — Wireframes

Low-fidelity screens drawn as a sheet set, like architectural drawings. Open `wireframes.html` in a browser, or `wireframes.pdf` (one sheet per page).

- Grayscale only: this phase decides **what** is on each screen and **where**, not how it looks.
- Real content in Arabic (Syrian dialect for chats), right-to-left.
- Every red keynote points to a requirement ID in `docs/01-requirements` (SRS v0.4).
- In the interface the AI is always called «المساعد» / «المساعد الذكي» (NFR-USE-06). The keynotes call it «الوكيل», like the SRS.

| Sheet | Screen | Channel | Rev |
|-------|--------|---------|-----|
| W-00 | Cover, index, legend, product map | — | B |
| W-01 | Booking from the first message | WhatsApp | B |
| W-02 | Reminder, reschedule, cancel (voice note, handoff) | WhatsApp | B |
| W-03 | Safety: photo, emergency, manipulation | WhatsApp | B |
| W-04 | Overview (written as a clinical report) | Dashboard | D |
| W-05 | Conversations and handoff (staff view) | Dashboard | B |
| W-06 | Bookings and attendance | Dashboard | B |
| W-07 | Settings: knowledge, price conflicts, unanswered questions | Dashboard | B |
| W-08 | Assistant playground and go-live checklist | Dashboard | B |
| W-09 | Sign up, verify, log in, reset password, invitation | Public pages | A |
| W-10 | WhatsApp connection and message templates | Dashboard | A |
| W-11 | Clinic profile, practitioners, working hours and leave | Dashboard | A |
| W-12 | Services, prices and offers | Dashboard | A |
| W-13 | Opening hours, holidays, booking rules (BR-09 check) | Dashboard | A |
| W-14 | Assistant style, emergency, on-duty phones, away message | Dashboard | A |
| W-15 | Team, retention, patient data export and delete | Dashboard | A |
| W-16 | Urgent alert on the phone: alert → take over → reply | Mobile | A |
| W-17 | Empty, loading, error, 24-hour window, assistant off, unsupported message | Dashboard · WhatsApp | A |
| W-18 | Platform admin: clinics, errors, AI cost (no patient data) | Admin | A |

## Build

```bash
zsh build-pdf.sh
```

Pages are 1440 × 1240 px; W-04 uses a taller page.
