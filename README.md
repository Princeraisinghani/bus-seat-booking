# Interactive Bus Seat Booking Grid (Angular 21)

A client-side 40-seat interactive bus booking grid built with Angular 21, standalone components, zoneless change detection, Signals, and built-in control flow (`@if` / `@for`).

## Getting Started

```bash
npm install
npm start
```

Open `http://localhost:4200` in your browser.

## Features Implemented

- **5×8 Seat Grid (40 Seats):** Pre-seeded with 11 seats booked by `OTHER` (`3, 7, 8, 12, 15, 19, 22, 26, 30, 31, 34`).
- **Three Visual States with Non-Color Cues:**
  - Available: `○`, solid green border
  - Selected by me: `✓`, solid blue fill
  - Booked by others: `✕`, dashed grey border + strikethrough number
- **Live Occupancy Header & Zone Chip:**
  - `GREEN`: `≤ 60%`
  - `YELLOW`: `> 60%` to `≤ 90%`
  - `RED`: `> 90%`
- **Full-Bus Rule (`> 99.5%`):** Attempting to book the 40th seat is blocked and shows a dismissible banner: `"This bus is full. Please book a seat on an alternative bus."` Cancelling any of your seats automatically clears the banner.
- **Stretch Goal:** Summary panel listing all `ME` seats with per-seat Cancel and Clear All actions, synced from a single Signal store.

## Design Decisions & Trade-offs

- **Boundary inclusivity (60% & 90%):** Upper bounds are inclusive in the lower-risk zone (`24/40 = 60%` → `GREEN`, `25/40 = 62.5%` → `YELLOW`, `36/40 = 90%` → `YELLOW`, `37/40 = 92.5%` → `RED`).
- **Double-click guard:** `toggleSeat` maintains a `lockedSeats` `Set<number>` with a 250ms release window so a rapid double-click on a free seat results in a single booking instead of immediately booking and cancelling.
- **Single source of truth:** `SEAT_VISUAL_MAP` drives both the seat grid buttons (CSS class, symbol, label) and the legend (`LEGEND_ITEMS`), eliminating duplication.
- **Accessibility:** Seats occupied by others use `aria-disabled="true"` rather than the native `disabled` attribute so clicking them can still trigger the `"Seat unavailable."` toast.
- **Trade-offs:** State is strictly client-side and in-memory with no persistence or backend concurrency control. In production, this would use optimistic locking or a WebSocket/polling sync against a seat-reservation API so two concurrent users cannot claim the same seat.
