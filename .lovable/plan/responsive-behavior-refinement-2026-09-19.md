# Responsive behavior refinement

## Scope

Adjust only responsive layout and interaction behavior. Preserve all copy, routes, colors, typography, and official logo assets.

## Changes

- Cap standard page content at 1200px and the homepage hero pair at 1280px; keep type sizes fixed on wide screens so extra width becomes margin.
- Keep the large homepage hero in two columns, constrain the DemoPanel to 560–640px, cap the H1 near 64px, keep proof items on one row, and enable hover styling only from `lg` upward.
- On small screens, show the official lockup and demo CTA in the header, with navigation and language controls in a sheet.
- Reorder the homepage flow to H1, CTA, then DemoPanel early in the page; keep panel pills horizontally scrollable.
- Present source details as a mobile bottom sheet while retaining inline source details on larger screens.
- Keep the modules navigation as sticky horizontal chips on small screens and preserve the desktop rail.
- Make the demo form one column on small screens and enforce 44px minimum tap targets for controls.

## Validation

- Check Home at mobile and large desktop sizes, including header, hero, proof strip, panel pills, source sheet, and approval controls.
- Check `/modules` at the Compliance section on mobile and desktop, including sticky chips and source behavior.
- Check `/demo` on mobile and desktop, including one-column layout, validation, and confirmation.
- Confirm TypeScript/build checks complete without errors.
