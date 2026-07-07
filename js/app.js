/**
 * app.js
 * Core application logic for CampusConnect:
 *  - renders the event grid dynamically from EVENTS
 *  - live search + category filtering
 *  - registration form with client-side validation
 *  - a hand-rolled Canvas bar chart showing registrations per event
 *
 * No external libraries -- everything here is vanilla DOM + Canvas API,
 * so the whole thing runs as a static site.
 */

(function () {
  "use strict";

  const eventGrid = document.getElementById("eventGrid");
  const eventSearch = document.getElementById("eventSearch");
  const categoryFilter = document.getElementById("categoryFilter");
  const eventSelect = document.getElementById("eventSelect");
  const form = document.getElementById("registrationForm");
  const formSuccess = document.getElementById("formSuccess");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const canvas = document.getElementById("registrationChart");
  const chartLegend = document.getElementById("chartLegend");

  const CHART_COLORS = ["#2b6cb0", "#dd6b20", "#2f855a", "#805ad5", "#c53030", "#319795"];

  // ---------------- Mobile nav ----------------
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // ---------------- Rendering events ----------------
  function seatsLabel(evt) {
    const remaining = evt.capacity - evt.registrations;
    return remaining <= 10
      ? `<span class="seats low">${remaining} seats left</span>`
      : `<span class="seats">${remaining} seats left</span>`;
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function renderEvents(events) {
    eventGrid.innerHTML = events
      .map(
        (evt) => `
        <article class="event-card">
          <span class="badge">${evt.category}</span>
          <h3>${evt.name}</h3>
          <p class="event-meta">${formatDate(evt.date)} &middot; ${evt.venue}</p>
          ${seatsLabel(evt)}
        </article>`
      )
      .join("");
  }

  function populateEventSelect(events) {
    eventSelect.innerHTML =
      '<option value="">-- Choose an event --</option>' +
      events.map((evt) => `<option value="${evt.id}">${evt.name}</option>`).join("");
  }

  function applyFilters() {
    const term = eventSearch.value.trim().toLowerCase();
    const category = categoryFilter.value;

    const filtered = EVENTS.filter((evt) => {
      const matchesTerm = evt.name.toLowerCase().includes(term);
      const matchesCategory = category === "all" || evt.category === category;
      return matchesTerm && matchesCategory;
    });

    renderEvents(filtered);
  }

  eventSearch.addEventListener("input", applyFilters);
  categoryFilter.addEventListener("change", applyFilters);

  // ---------------- Form validation ----------------
  const validators = {
    fullName: (value) => (value.trim().length >= 2 ? "" : "Please enter your full name."),
    email: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Please enter a valid email address.",
    regNumber: (value) =>
      /^[A-Za-z0-9]{6,12}$/.test(value)
        ? ""
        : "Registration number must be 6-12 alphanumeric characters.",
    eventSelect: (value) => (value ? "" : "Please select an event."),
  };

  function validateField(field) {
    const value = field.value;
    const message = validators[field.id] ? validators[field.id](value) : "";
    const errorEl = document.getElementById(field.id + "Error");

    if (message) {
      field.classList.add("invalid");
      if (errorEl) errorEl.textContent = message;
    } else {
      field.classList.remove("invalid");
      if (errorEl) errorEl.textContent = "";
    }
    return message === "";
  }

  ["fullName", "email", "regNumber", "eventSelect"].forEach((id) => {
    const field = document.getElementById(id);
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.classList.contains("invalid")) validateField(field);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formSuccess.hidden = true;

    const fields = ["fullName", "email", "regNumber", "eventSelect"].map((id) =>
      document.getElementById(id)
    );
    const allValid = fields.map(validateField).every(Boolean);

    if (!allValid) return;

    const chosenId = document.getElementById("eventSelect").value;
    const evt = EVENTS.find((e) => e.id === chosenId);
    if (evt && evt.registrations < evt.capacity) {
      evt.registrations += 1;
    }

    formSuccess.hidden = false;
    form.reset();
    applyFilters();
    drawChart();
  });

  // ---------------- Canvas bar chart ----------------
  function drawChart() {
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const padding = { top: 20, right: 20, bottom: 60, left: 40 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;

    const maxRegs = Math.max(1, ...EVENTS.map((e) => e.registrations));
    const barWidth = plotWidth / EVENTS.length / 1.6;
    const gap = plotWidth / EVENTS.length;

    // Axis
    ctx.strokeStyle = "#cbd5e0";
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + plotHeight);
    ctx.lineTo(padding.left + plotWidth, padding.top + plotHeight);
    ctx.stroke();

    EVENTS.forEach((evt, i) => {
      const barHeight = (evt.registrations / maxRegs) * plotHeight;
      const x = padding.left + i * gap + (gap - barWidth) / 2;
      const y = padding.top + plotHeight - barHeight;

      ctx.fillStyle = CHART_COLORS[i % CHART_COLORS.length];
      ctx.fillRect(x, y, barWidth, barHeight);

      // Value label above bar
      ctx.fillStyle = "#1a202c";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(evt.registrations), x + barWidth / 2, y - 6);

      // Rotated event label below axis
      ctx.save();
      ctx.translate(x + barWidth / 2, padding.top + plotHeight + 14);
      ctx.rotate(-Math.PI / 6);
      ctx.textAlign = "right";
      ctx.fillText(evt.name.length > 14 ? evt.name.slice(0, 14) + "..." : evt.name, 0, 0);
      ctx.restore();
    });
  }

  function renderLegend() {
    chartLegend.innerHTML = EVENTS.map(
      (evt, i) => `
      <li>
        <span class="legend-swatch" style="background:${CHART_COLORS[i % CHART_COLORS.length]}"></span>
        ${evt.name}
      </li>`
    ).join("");
  }

  // ---------------- Init ----------------
  function init() {
    renderEvents(EVENTS);
    populateEventSelect(EVENTS);
    renderLegend();
    drawChart();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
