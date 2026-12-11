# ADR-13: Self-host PostgreSQL, Redis and file storage on our VPS for the pilot

- **Status:** Accepted
- **Date:** December 2026
- **Replaces:** the SDD assumption of managed PostgreSQL, managed Redis and S3 storage
- **Related:** ADR-01, ADR-03, ADR-09, ADR-11 · SRS Q9 · #4, #6, #9

## Context

- The pilot is 3 clinics. The load is small: a few hundred WhatsApp messages a day in total.
- The budget is small. The project pays for itself until the pilot shows value.
- We already rent one VPS: **Contabo Cloud VPS 4 (2026)**, 100 GB disk, **€6.60 a month**, monthly contract, region **EU (Germany)**. It was created on 4 December 2026.
- The Contabo plan has **no automatic backup** (it is a paid add-on), and it keeps **one snapshot** at a time.
- The SDD assumed managed services: managed PostgreSQL, managed Redis and S3 storage.

## Options

| Option | Monthly cost | We handle |
|---|---|---|
| A. Managed PostgreSQL + managed Redis + S3, next to the VPS | VPS + each managed service (several times the VPS price) | Almost nothing |
| B. Everything as containers on the VPS | €6.60 (already paid) | Backups, updates, recovery, monitoring |

Fill in the managed prices from the providers' price pages before posting about this decision. The VPS price comes from the Contabo panel.

## Decision

We choose **B**. PostgreSQL 16 with pgvector, Redis 7 and MinIO run as containers on the VPS, with named Docker volumes (`compose.prod.yaml`).

**Files** (knowledge files, patient images, voice notes) go to **MinIO**, an S3-compatible server, not to a plain folder. The code talks to storage only through our `storage` module, using the S3 API. Moving to Amazon S3 or another S3-compatible service later changes only settings (endpoint, bucket, keys), not code. The `minio` service joins `compose.yaml` in the first sprint that stores files.

## Consequences

**Good**
- Low cost: no extra monthly bill during the pilot.
- The same stack runs on a laptop (`compose.yaml`), in CI and on the server (`compose.prod.yaml`).
- Full control over versions and extensions (pgvector).

**Bad, and how we handle it**
- **We own backups.** Contabo gives no automatic backup and one snapshot only, so a snapshot is not a backup plan. Nightly encrypted `pg_dump` and MinIO copies go to storage **outside** this server, and we test a restore (#9).
- **We own updates and security patches.** Automatic OS security updates; a monthly update day for Docker images.
- **One server is a single point of failure.** Uptime check and alerts (#9), and a written restore procedure. Accepted for the pilot.
- **The database and the app share CPU and RAM.** Memory limits in `compose.prod.yaml`.
- **Only the proxy is public.** PostgreSQL, Redis and MinIO publish no ports; the API and dashboard bind to 127.0.0.1 behind the reverse proxy (#6).

## Exit criteria: when we move to managed services

We move PostgreSQL first, then the rest, when **any one** of these is true:
- More than **10** paying clinics.
- More than **2 hours a month** spent on database operations.
- More than **1 outage in a month** caused by the self-hosted database.
- A clinic contract or a law requires certified hosting, hosting in a specific country, or a guaranteed recovery time.

## Data residency (SRS Q9)

**Where the data is.** All patient data (PostgreSQL, Redis, MinIO files) is on the Contabo VPS in Germany (EU), and in our backups. The exact data center city is still to confirm from the Contabo order.

**What leaves the server.**
- Message text is sent to the LLM provider (Anthropic, Claude API) to write replies (ADR-07). Its data-use and retention terms must be checked and recorded before the pilot.
- WhatsApp messages pass through Meta's servers by design.

**Laws.** The pilot clinics may be in Turkey, the Gulf (Saudi Arabia), Syria, Jordan or Lebanon. Health data is "sensitive" data in most of these laws, with stricter rules for sending it abroad:

| Where | Law | What it means for us |
|---|---|---|
| Server in Germany | EU GDPR | Contabo, as our hosting provider, works under GDPR. Good baseline for security and processor terms. |
| Turkey | KVKK (Law No. 6698) | Health data is a special category. Sending it abroad needs a valid transfer basis (for example standard contracts). |
| Saudi Arabia | PDPL | Transfers outside the Kingdom are restricted, and health data is sensitive. **This can require hosting in Saudi Arabia**, which triggers the exit criterion above. |
| Jordan | Personal Data Protection Law (2023) | Rules for sensitive data and transfers abroad. |
| Lebanon | Law No. 81 of 2018 | Covers personal data processing, including health data. |
| Syria | No general data-protection law found | Follow the clinic's own rules and the strictest practice above. |

**What we do.**
- Each clinic gets a short written note: where the data is, what goes to the LLM provider and Meta, and how long we keep it. The clinic confirms before the pilot.
- If a clinic's law needs local hosting (most likely Saudi Arabia), that clinic waits, or we host its data in its country. This is an exit-criterion trigger, not a silent exception.

This is our understanding, **not legal advice**.
