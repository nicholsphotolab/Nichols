# Security Posture

Owner: Engineering
Status: active
Last verified: 2026-12-04

| Class | Examples | Handling rule |
| --- | --- | --- |
| Public | Site content, prices, contact details | May be committed |
| Customer contact | Order sheet and quote fields | Keep in the browser; do not add storage or transmission without review |
| Restricted | Licensed fonts, any credentials | Never commit |

Review changes that add network calls, third-party scripts, storage or CI permissions.
