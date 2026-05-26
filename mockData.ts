@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

@variant dark (&:where(.dark, .dark *));

body {
  font-family: var(--font-sans);
  background-color: #f8fafc;
  color: #1e293b;
}

/* Custom print style for professional quantity surveyor reports */
@media print {
  body {
    background: white !important;
    color: black !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* Global hide for all navigational/alert elements on paper */
  #sidebar-menu, 
  #header-navbar, 
  #gas-setup-panel,
  .no-print,
  button,
  a {
    display: none !important;
  }

  /* Dashboard specific print layout controls */
  #dashboard-container {
    padding: 0 !important;
    margin: 0 !important;
  }

  /* Map the 4 KPI cards side by side in a crisp grid row */
  #kpi-grid {
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    gap: 16px !important;
    margin-bottom: 24px !important;
  }

  /* Map the 2 RAB cost distribution charts and composition circle */
  #dashboard-charts-grid {
    display: grid !important;
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 20px !important;
    margin-bottom: 24px !important;
  }

  #dashboard-charts-grid > div:first-child {
    grid-column: span 2 / span 2 !important;
  }

  #dashboard-charts-grid > div:last-child {
    grid-column: span 1 / span 1 !important;
    max-height: none !important;
  }

  /* Professional card layouts with thin borders, removing shadows and heavy background fills */
  #kpi-grid > div,
  #dashboard-charts-grid > div {
    background: #ffffff !important;
    border: 1px solid #cbd5e1 !important;
    box-shadow: none !important;
    border-radius: 8px !important;
    padding: 16px !important;
    page-break-inside: avoid !important;
    color: #0f172a !important;
  }

  /* Deepen text weights to be instantly readable on white paper print-outs */
  #kpi-grid font, #kpi-grid span, #kpi-grid div,
  #dashboard-charts-grid h3, #dashboard-charts-grid p, #dashboard-charts-grid span {
    color: #0f172a !important;
  }

  /* Hide auxiliary interactive boards so that paper contains only executive stats */
  #vendor-reliability-dashboard-showcase,
  #dashboard-insights-grid,
  #ahsp-workspace, 
  #rab-workspace {
    display: none !important;
  }

  #ahsp-detail-print,
  #rab-detail-print {
    background: white !important;
    border: none !important;
    padding: 0 !important;
    margin: 0 !important;
    box-shadow: none !important;
    display: block !important;
  }

  table {
    border-collapse: collapse !important;
    width: 100% !important;
  }

  th, td {
    border: 1px solid #cbd5e1 !important;
    padding: 8px !important;
  }
}

@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.animate-fade-in-backdrop {
  animation: fadeInBackdrop 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeInBackdrop {
  from { opacity: 0; }
  to { opacity: 1; }
}

.animate-fade-in {
  animation: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
