# Record answer interaction follow-up

## Build

- Make the existing Record answer panel accept typed questions and send on Enter or the send control.
- Match typed text against the panel’s allowed samples, show a short “Reading the file…” state, then play the matched question, answer, and sources.
- Show the supplied public-demo message for unmatched text; keep pill switching, local approval, and in-card source excerpts.
- Add English and French versions for every sample and make the panel language control switch the active script.

## Page bindings

- Keep the four existing homepage samples.
- Bind dedicated samples to Correspondence, Agreements, Compliance, Lexicon, Services, and Intelligence exactly as requested.

## Cleanup and validation

- Remove the empty Trust placeholder, any styling box around the logo mark, “RAG” in the green bar, and update the homepage module heading.
- Add panel bottom spacing and verify Home, Modules, and Trust interactions on small and large screens.

## Technical details

- All behavior stays local in React state; no API, model, or persistent storage.
- Preserve the current routes, colors, copy outside the named lines, and uploaded logo artwork.
