# Rey Lands & Properties

A mobile-first marketing experience for a Ghanaian land and property business. The frontend uses React and Vite, Tailwind CSS, GSAP with ScrollTrigger, Three.js and Lenis. It does not connect to live inventory, booking calendars, accounts or payment providers yet.

## Run locally

Run `npm install` then `npm run dev`. Google Fonts load from Google Fonts when a connection is available; system font fallbacks are included. `npm run build` creates a production bundle.

## Current experience

- Golden Hour on Red Earth visual identity, responsive navigation, hero search, contact request and topographic artwork.
- Sample land and home cards with category and location filters, save and share actions, and clear pending-review labels.
- Seven-step buyer checklist and a consultation drawer with time-zone preference, appointment preference and demo payment method selection.
- Lazy Three.js terrain, plot-grid and staged wireframe house scenes with CSS fallback on reduced-motion and lower-power devices.
- Routed Properties, Plans, Services, About, Contact, FAQ, Privacy, Terms, Account, Checkout and admin concept pages.
- Building plan preview and detail, including drawing-set contents and adaptation/approval notice.
- Payment-plan estimate calculator, testimonial placeholders, editorial links and responsive footer.

All listing data, fees, registrations, testimonials, statistics and contact routes need client confirmation. Demo actions are local only and do not create bookings or take payments.

## Files

- `src/main.jsx` — React page structure, interactions and GSAP/Lenis motion
- `src/pages.jsx` — routed catalogue, content, legal and admin concept templates
- `src/scenes/TerrainScene.jsx` — lazy Three.js terrain, parcel and house scenes
- `src/styles.css`, `src/scenes.css`, `src/pages.css` and `src/cart.css` — Tailwind import, design tokens, layouts and scene styling
- `vite.config.js` and `package.json` — Vite and frontend dependencies
- `design-tokens.md` — visual system reference
- `motion-spec.md` — implemented motion and reduced-motion behavior
