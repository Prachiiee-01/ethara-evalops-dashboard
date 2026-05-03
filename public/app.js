const metricsEl = document.querySelector("#metrics");
const cardsEl = document.querySelector("#cards");
const form = document.querySelector("#sampleForm");
const searchInput = document.querySelector("#searchInput");
const domainFilter = document.querySelector("#domainFilter");
const statusFilter = document.querySelector("#statusFilter");
const exportBtn = document.querySelector("#exportBtn");

let samples = [];

async function api(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!response.ok) throw new Error("Request failed");
  return response.json();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getFilteredSamples() {
  const query = searchInput.value.trim().toLowerCase();
  const domain = domainFilter.value;
  const status = statusFilter.value;

  return samples.filter((sample) => {
    const text = `${sample.prompt} ${sample.response} ${sample.reviewer}`.toLowerCase();
    return (
      text.includes(query) &&
      (domain === "All" || sample.domain === domain) &&
      (status === "All" || sample.status === status)
    );
  });
}

function renderMetrics(stats) {
  const items = [
    ["Samples", stats.total],
    ["Accepted", stats.accepted],
    ["Needs Review", stats.needsReview],
    ["Rejected", stats.rejected],
    ["Avg Score", stats.averageScore]
  ];

  metricsEl.innerHTML = items
    .map(([label, value]) => `<article><span>${label}</span><strong>${value}</strong></article>`)
    .join("");
}

function renderCards() {
  const filtered = getFilteredSamples();
  cardsEl.innerHTML = filtered
    .map((sample) => {
      const stateClass = sample.status.replaceAll(" ", "").toLowerCase();
      return `
        <article class="sample">
          <div class="sample-top">
            <span class="tag">${escapeHtml(sample.domain)}</span>
            <span class="state ${stateClass}">${escapeHtml(sample.status)}</span>
            <strong>${sample.score}/5</strong>
          </div>
          <h3>${escapeHtml(sample.prompt)}</h3>
          <pre>${escapeHtml(sample.response)}</pre>
          <div class="breakdown">
            <span>Acc ${sample.accuracy}</span>
            <span>Help ${sample.helpfulness}</span>
            <span>Safe ${sample.safety}</span>
            <span>Clear ${sample.clarity}</span>
          </div>
          <div class="actions">
            <button data-id="${sample.id}" data-status="Accepted">Accept</button>
            <button data-id="${sample.id}" data-status="Needs Review">Review</button>
            <button data-id="${sample.id}" data-status="Rejected">Reject</button>
          </div>
        </article>
      `;
    })
    .join("");
}

async function refresh() {
  const [nextSamples, stats] = await Promise.all([api("/api/samples"), api("/api/stats")]);
  samples = nextSamples;
  renderMetrics(stats);
  renderCards();
}

form.addEventListener("input", (event) => {
  if (event.target.type === "range") {
    event.target.nextElementSibling.textContent = event.target.value;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  await api("/api/samples", {
    method: "POST",
    body: JSON.stringify(data)
  });
  form.reset();
  form.querySelectorAll('input[type="range"]').forEach((input) => {
    input.nextElementSibling.textContent = input.value;
  });
  await refresh();
});

cardsEl.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  await api(`/api/samples/${button.dataset.id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: button.dataset.status })
  });
  await refresh();
});

[searchInput, domainFilter, statusFilter].forEach((input) => {
  input.addEventListener("input", renderCards);
});

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(getFilteredSamples(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ethara-eval-dataset.json";
  link.click();
  URL.revokeObjectURL(url);
});

refresh();
