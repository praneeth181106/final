const loadDatasetBtn = document.getElementById("loadDatasetBtn");
const refreshBtn = document.getElementById("refreshBtn");
const exportBtn = document.getElementById("exportBtn");
const searchInput = document.getElementById("searchInput");
const riskFilter = document.getElementById("riskFilter");
const tableBody = document.querySelector("#resultsTable tbody");
const statusEl = document.getElementById("status");
const barChart = document.getElementById("barChart");

const sumTotal = document.getElementById("sumTotal");
const sumLow = document.getElementById("sumLow");
const sumMedium = document.getElementById("sumMedium");
const sumHigh = document.getElementById("sumHigh");
const sumSuspicious = document.getElementById("sumSuspicious");

let transactions = [];

function getRiskClass(level) {
    const value = (level || "").toLowerCase();
    if (value === "high") return "high";
    if (value === "medium") return "medium";
    return "low";
}

function drawChart(summary) {
    const ctx = barChart.getContext("2d");
    const values = [summary.low || 0, summary.medium || 0, summary.high || 0];
    const colors = ["#33a35a", "#f0bc35", "#d13737"];
    const labels = ["LOW", "MEDIUM", "HIGH"];
    ctx.clearRect(0, 0, barChart.width, barChart.height);
    const maxValue = Math.max(...values, 1);
    const baseY = 140;
    values.forEach((value, i) => {
        const x = 35 + i * 95;
        const h = (value / maxValue) * 90;
        ctx.fillStyle = colors[i];
        ctx.fillRect(x, baseY - h, 42, h);
        ctx.fillStyle = "#1d3557";
        ctx.font = "12px Segoe UI";
        ctx.fillText(labels[i], x - 4, 160);
        ctx.fillText(String(value), x + 8, baseY - h - 6);
    });
}

function openReport(record) {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.style.display = "flex";
    overlay.innerHTML = `
        <div class="modal">
            <h3>Transaction Report: ${record.transaction_id}</h3>
            <pre>${JSON.stringify(record, null, 2)}</pre>
            <button class="secondary" id="closeModalBtn">Close</button>
        </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener("click", (event) => {
        if (event.target.id === "closeModalBtn" || event.target === overlay) {
            document.body.removeChild(overlay);
        }
    });
}

function applyFilters() {
    const q = searchInput.value.trim().toLowerCase();
    const tier = riskFilter.value;
    return transactions.filter((item) => {
        const matchesTier = tier === "ALL" || item.risk_level === tier;
        const haystack = `${item.transaction_id} ${item.account_id}`.toLowerCase();
        const matchesSearch = !q || haystack.includes(q);
        return matchesTier && matchesSearch;
    });
}

function renderRows(rows) {
    tableBody.innerHTML = "";
    rows.forEach((item) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${item.transaction_id}</td>
            <td>${item.account_id}</td>
            <td>$${Number(item.amount).toFixed(2)}</td>
            <td>${item.location}</td>
            <td>${item.composite_score}</td>
            <td><span class="badge ${getRiskClass(item.risk_level)}">${item.risk_level}</span></td>
            <td>
                <button class="action-btn report-btn" data-action="report" data-id="${item.transaction_id}">View Report</button>
                <button class="action-btn alert-btn" data-action="alert" data-id="${item.transaction_id}">Alert ${item.alert_status}</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderSummary(summary) {
    sumTotal.textContent = summary.total || 0;
    sumLow.textContent = summary.low || 0;
    sumMedium.textContent = summary.medium || 0;
    sumHigh.textContent = summary.high || 0;
    sumSuspicious.textContent = summary.suspicious || 0;
    drawChart(summary);
}

function computeSummary(rows) {
    return rows.reduce(
        (acc, item) => {
            acc.total += 1;
            if (item.risk_level === "LOW") acc.low += 1;
            if (item.risk_level === "MEDIUM") acc.medium += 1;
            if (item.risk_level === "HIGH") acc.high += 1;
            if (item.suspicious) acc.suspicious += 1;
            return acc;
        },
        { total: 0, low: 0, medium: 0, high: 0, suspicious: 0 }
    );
}

async function loadDataset() {
    statusEl.textContent = "Loading dataset and processing transactions...";
    loadDatasetBtn.disabled = true;
    try {
        const response = await fetch("/load-dataset");
        if (!response.ok) throw new Error("Unable to load dataset.");
        const data = await response.json();
        transactions = data.transactions || [];
        renderRows(applyFilters());
        renderSummary(data.summary || computeSummary(transactions));
        statusEl.textContent = `Loaded ${transactions.length} transactions.`;
    } catch (error) {
        statusEl.textContent = error.message;
    } finally {
        loadDatasetBtn.disabled = false;
    }
}

async function refreshDashboard() {
    try {
        const response = await fetch("/dashboard-data");
        if (!response.ok) throw new Error("Unable to refresh dashboard.");
        const data = await response.json();
        transactions = data.transactions || [];
        renderRows(applyFilters());
        renderSummary(data.summary || computeSummary(transactions));
        statusEl.textContent = "Dashboard refreshed.";
    } catch (error) {
        statusEl.textContent = error.message;
    }
}

loadDatasetBtn.addEventListener("click", loadDataset);
refreshBtn.addEventListener("click", refreshDashboard);
exportBtn.addEventListener("click", () => {
    window.open("/export-report", "_blank");
});
searchInput.addEventListener("input", () => {
    const filtered = applyFilters();
    renderRows(filtered);
    renderSummary(computeSummary(filtered));
});
riskFilter.addEventListener("change", () => {
    const filtered = applyFilters();
    renderRows(filtered);
    renderSummary(computeSummary(filtered));
});
tableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const transactionId = button.dataset.id;
    const record = transactions.find((t) => t.transaction_id === transactionId);
    if (!record) return;
    if (button.dataset.action === "report") {
        openReport(record);
    } else {
        statusEl.textContent = `Alert status for ${transactionId}: ${record.alert_status}`;
    }
});
