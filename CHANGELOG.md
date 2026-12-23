# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- New home page: floating glass navigation with active section, hero, About,
  Expertise, Featured Projects with filters, Services, Development Process,
  Experience with live GitHub activity, project inquiry form and footer.
- Six interactive demos at `/demos/<slug>`: NLQ, Car Plate Detector, Varzin,
  Barzin, Horizon Properties and Ember & Oak.
- In-browser licence plate detection using the repository's two trained models.
- Case studies for the six showcase projects and nine archive projects at
  `/projects/<slug>`.
- Project inquiries are stored and reported to the project owner by email.
- Light and dark themes, reduced-motion support and keyboard focus styles.
- Tests for the rules each demo follows (`src/test/demo-rules.test.ts`).
- `docs/PROJECT_AUDIT.md`.

### Changed
- Complete visual redesign: liquid glass surfaces on deep navy with electric
  blue, violet and orange.
- Rebuilt on TanStack Start; content stays data-driven in `src/data`.
- Display name is now "Melika Bahmanabadi".

### Fixed
- The plate recognition project links to its own repository.
- Old project addresses (`horizon-properties`, `local-sql-agent`,
  `license-plate-recognition`) redirect to the new case studies.

### Technical
- `/resume` and `/resume.pdf` are preserved; the PDF is generated on request
  from the same data.
- Photos are served from the CDN through `.asset.json` pointers.
- `robots.txt` allows all crawlers. A sitemap is added once the site has a
  public address.

## Navy and gold, five languages

- Dark theme moved to a navy and gold palette; new typefaces (Fraunces, Manrope, JetBrains Mono, Vazirmatn).
- The site is available in English, Turkish, German, Arabic and Persian, with right-to-left layout for Arabic and Persian.
- Removed the two floating panels from the hero portrait.
