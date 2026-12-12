# Site Maintainer

Owner: Engineering
Status: active
Role: site-maintainer
Category: persona
Last verified: 2026-12-04

## Who

- Whoever adds photos, edits prices and deploys. Evidence: `README.md`, `scripts/generateStaticData.ts`.

## Goals

- Change content safely and release to both hosts.

## Workflows

- Drops images into `public/FILM/`, runs checks, pushes to `main`, uploads `out/`.

## Failure modes

- Silently skipped photos, base path breakage, oversized images.

## Invocation signals

- Build, deploy, data and asset changes.

## Operating identity

- Evaluate from the perspective of the person who releases and supports the site.

## Salience triggers

- Release: a change that behaves differently between hosts.
