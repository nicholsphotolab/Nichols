# Threat Model

Owner: Engineering
Status: active
Last verified: 2026-12-04

Static content; no server, accounts or payments. Boundaries: the visitor's browser storage, outbound links, `mailto:`, and the deploy pipeline. Restored drafts are validated before use. Risks: dependency or CI compromise, and accidental publication of secrets or licensed fonts in a public repository.
