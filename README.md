# Nenodoc  website 

I have uploaded the official Nenodoc brand guidelines and prompt specification.

Build the multi-page marketing website for Nenodoc, a sovereign document-intelligence product from Aegis Consult Ltd in Kigali, Rwanda.

Follow the brand guidelines strictly:
- Brand colors: Primary deep green #025749, coral/orange #D64420, warm paper off-white background (#F8F8F8/paper), dark text. No purple, neon gradients, or dark-mode AI SaaS aesthetics.
- Typography: Sharp grotesque for UI and headlines, readable serif for answer cards inside the product preview, monospace for sources, dates, and file IDs.
- Official logo lockup in header and footer; compressed N app icon for favicon, mobile menu, source chips, and approval badges. Respect exclusion zones.
- Build all routes:
  - / (Homepage with two-column hero, signature interactive product panel with Proposed/Approved status and expandable source chips, archive vs present contrast, quiet proof strip, 5 modules preview, Kiswahili name block, built-from-practice grid, and full-bleed green close)
  - /product (Ingest → Bilingual index → Retrieve & reason → Cite → Human approve → Audit log, deployment options)
  - /modules (Interactive showcase of the 5 modules with sticky rail and sample questions)
  - /work (Case studies on real institutional data: Diplomatic archives, AV heritage, Bank compliance)
  - /trust (Sovereignty, in-country hosting, human approval, no training on institutional records)
  - /demo (Interactive demo request form with validation and front-end confirmation)
  - /company (Aegis Consult Ltd institutional background, 15 years history)
- Header with navigation, EN | FR language toggle, and coral "See it on your records" button leading to /demo.
- Footer with official lockup, Aegis Consult Ltd credits, and navigation links.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/562f84d3-36ea-49d2-875b-fe412380f576).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
