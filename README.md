# CampusConnect - Responsive Web Portal

A mobile-first web application for student event management: browse
events, filter/search them, register with validated form input, and
view a live registrations dashboard -- built with plain HTML, CSS, and
JavaScript (no frameworks, no build step).

## Overview

- **Event discovery** — a responsive card grid of upcoming campus events
  with live search and category filtering.
- **Registration form** — client-side validation (name, email format,
  registration-number pattern, event selection) with inline error
  messages and a success state.
- **Live dashboard** — a hand-rolled Canvas bar chart showing
  registrations per event, updating immediately after every successful
  registration.

## Tech Stack

- HTML5 (semantic markup)
- CSS3 (mobile-first, custom properties, responsive breakpoints, flexbox/grid)
- Vanilla JavaScript (ES6+, no libraries or frameworks)
- Canvas API for the registrations chart

No build tools, package manager, or server required -- it's a static site.

## Project Structure

```
responsive-web-portal/
├── index.html
├── css/
│   └── styles.css
└── js/
    ├── events-data.js   # Sample event dataset (stand-in for a backend API)
    └── app.js           # Rendering, filtering, form validation, chart drawing
```

## Running It

Just open `index.html` in a browser -- or serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Key Implementation Details

**Mobile-first CSS** — base styles target small screens; `@media
(min-width: 640px)` and `@media (min-width: 900px)` progressively
enhance the layout (2-column then 3-column event grid, horizontal nav,
larger hero text) rather than the other way around.

**Form validation** — each field has its own validator function
(`validators` object in `app.js`) checked on blur and on submit, with
inline error messages tied to `aria`-friendly markup so screen readers
pick up the error state too.

**Dynamic data handling** — events live in a single in-memory array
(`EVENTS`); the grid, the `<select>` dropdown, and the chart all derive
from -- and re-render from -- that one source of truth whenever a
registration is submitted, rather than being updated independently.

**Data visualization** — the registrations chart is drawn directly on a
`<canvas>` element with the 2D rendering context (no charting library),
recalculating bar heights and rotated axis labels on every redraw.

## Testing Notes

This app was verified end-to-end using a jsdom-based test harness that
loads `index.html` with real script-tag execution (matching actual
browser behavior) and exercises: event grid rendering, search filtering,
category filtering, empty-form validation errors, and a full valid
registration submission updating the chart. All checks passed.
