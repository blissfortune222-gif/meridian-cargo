# Project memory

## Product intent & audience

- Logistics management web app frontend: public marketing site, customer dashboard, admin dashboard.
- Audience: international cargo/freight forwarding customers (B2B + individuals) and internal admins.
- All data is mock state via React; no backend.

## Brand personality & voice

- Premium international cargo & freight forwarding brand.
- Elegant, editorial, professional — not generic SaaS dashboard styling.
- Headline tone: "Moving Your World, One Shipment at a Time."

## Visual design & UX direction

- Public site palette: deep navy, white, champagne gold accents.
- Large professional cargo photography intended for hero and service cards (port/cargo ship/commercial aircraft). Note: stock-photo service was unavailable; placeholder uses layered gradients and route-line artwork — structured so real photos can drop in later.
- Editorial layout: clean spacing, elegant typography, numbered sections.
- Avoid generic dashboard-style cards on public homepage.
- Customer/admin dashboards use separate layouts with their own sidebars and navigation.
- Admin package views must not show customer-only "Pay Now" action.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind CSS. Lucide React for icons. `@/` alias → `src/`. No extra UI packages (per `.bolt/prompt`).
- React Router v6 nested layout routes: layouts render `<Outlet />`, not `children` prop. This was the root cause of all blank pages — fixed across public, customer, and admin shells.
- Public tracking input passes `?q=` query param to the Tracking page, which reads it for pre-fill.
- All ~20 navigation targets verified to resolve to real rendered routes.

## Open questions & assumptions

- Homepage photography: real cargo/port images pending image service availability; current gradient placeholders are temporary.
- Mock data is sufficient for current scope; no persistence assumed across reloads beyond React state.
- PDF Downloads admin page assumed to be client-side/generated mock.