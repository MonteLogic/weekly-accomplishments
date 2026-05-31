import { createSignal, createEffect, For, onMount } from "solid-js";
import "./app.css";

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"] as const;
type Quarter = typeof QUARTERS[number];

// Q1: Jan, Feb, Mar
// Q2: Apr, May, Jun
// Q3: Jul, Aug, Sep
// Q4: Oct, Nov, Dec
// 13 weeks each

export default function App() {
  const [activeQuarter, setActiveQuarter] = createSignal<Quarter>("Q2");
  const [accomplishments, setAccomplishments] = createSignal<Record<string, string>>({});

  onMount(() => {
    const saved = localStorage.getItem("weekly-accomplishments");
    if (saved) {
      try {
        setAccomplishments(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved accomplishments", e);
      }
    }
  });

  createEffect(() => {
    // Only save if it has keys to avoid overwriting with empty initially
    const current = accomplishments();
    if (Object.keys(current).length > 0) {
      localStorage.setItem("weekly-accomplishments", JSON.stringify(current));
    }
  });

  const handleInput = (quarter: Quarter, week: number, value: string) => {
    const key = `${quarter}-W${week}`;
    setAccomplishments(prev => ({ ...prev, [key]: value }));
  };

  const getWeeks = (quarter: Quarter) => {
    return Array.from({ length: 13 }, (_, i) => i + 1);
  };

  const exportPDF = async () => {
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById("pdf-export-container");
      if (!element) return;
      
      const opt = {
        margin:       0.5,
        filename:     `${activeQuarter()}_Accomplishments.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
      };
      
      html2pdf().set(opt).from(element).save();
    } catch (e) {
      console.error("Error generating PDF:", e);
      alert("Failed to export PDF. Please ensure you have internet access for html2pdf.js or check console.");
    }
  };

  return (
    <main>
      <header class="header">
        <div>
          <h1 class="title">Weekly Accomplishments</h1>
          <p class="subtitle">Track your progress and wins throughout the year</p>
        </div>
      </header>

      <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
        <div id="pdf-export-container" class="pdf-export-container">
          <h2 class="pdf-title">{activeQuarter()} Accomplishments</h2>
          <div class="pdf-grid">
            <For each={getWeeks(activeQuarter())}>
              {(week) => (
                <div class="pdf-week">
                  <span class="pdf-week-title">Week {week}</span>
                  <div class="pdf-week-line">
                    {accomplishments()[`${activeQuarter()}-W${week}`] || ""}
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>

      <div class="tabs">
        <For each={QUARTERS}>
          {(q) => (
            <button
              type="button"
              class={`tab-btn ${activeQuarter() === q ? "active" : ""}`}
              onClick={() => setActiveQuarter(q)}
            >
              {q}
            </button>
          )}
        </For>
      </div>

      <div class="quarter-container" id="quarter-export-view">
        <div class="quarter-header">
          <h2 class="quarter-title">{activeQuarter()} Accomplishments</h2>
          <button type="button" class="btn-export" onClick={exportPDF} data-html2canvas-ignore>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export to PDF
          </button>
        </div>

        <div class="weeks-grid">
          <For each={getWeeks(activeQuarter())}>
            {(week) => (
              <div class="week-card">
                <div class="week-title">
                  <span>Week {week}</span>
                </div>
                <textarea
                  class="week-input"
                  placeholder="What did you accomplish this week?"
                  value={accomplishments()[`${activeQuarter()}-W${week}`] || ""}
                  onInput={(e) => handleInput(activeQuarter(), week, e.target.value)}
                />
              </div>
            )}
          </For>
        </div>
      </div>
    </main>
  );
}
