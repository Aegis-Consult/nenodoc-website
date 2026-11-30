# Connect Nenodoc demo inquiries

- Preserve the existing /demo design and uploaded branding.
- Save validated submissions in a private inquiry list before confirming success; show sending, error, and retry states.
- Notify **info@aegs.consulting** for each new inquiry once a sender domain is verified.
- Restrict the inquiry list to the verified account **yves.kamuronsi@nenodoc.com**; provide sign-in and sign-out, newest-first inquiries, and readable submission details.
- Keep the public Record answer samples unchanged and entirely client-side.

## Technical details

- Use Lovable Cloud for persistent inquiries, with row-level security and no anonymous read access.
- Validate and rate-limit public submissions server-side; prevent duplicate saves on retries.
- Enforce administrator access server-side and through database policies, not browser email checks.
- Use the managed email service with a fixed notification recipient and event-based idempotency.
- Test saved submissions, unauthorized access, authorized inquiry viewing, and notification results without claiming delivery before verification.

## Required setup

Lovable Cloud is connected. A sender domain still needs verification before notification emails can be enabled; saved inquiries can work independently.
