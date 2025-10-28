const API_URL = "http://localhost:5000/api";
let monthlyChart, trendChart, decadalChart, variabilityChart;
let allYearsData = [];
let animationInterval;

// Initialize the dashboard
async function init() {
  try {
    await loadYears();
    await loadMonths();
    await loadDecadalData();
    await createYearCheckboxes();
    await createHeatmap();
    await loadVariabilityData();
    document.getElementById("loading").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    // Load default year (2017)
    document.getElementById("year-select").value = "2017";
    document.getElementById("month-select").value = "JAN";
    await loadYearData();
    await loadTrendData();
  } catch (error) {
    showError(
      "Failed to connect to Python backend. Make sure Flask server is running on port 5000."
    );
    console.error(error);
  }
}

function showError(message) {
  const errorDiv = document.getElementById("error-message");
  errorDiv.textContent = message;
  errorDiv.style.display = "block";
  document.getElementById("loading").style.display = "none";
}

function showTab(tabName) {
  // Hide all tab contents
  document.querySelectorAll(".tab-content").forEach((content) => {
    content.classList.remove("active");
  });

  // Remove active class from all tabs
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.remove("active");
  });

  // Show selected tab content
  document.getElementById(tabName + "-tab").classList.add("active");

  // Add active class to clicked tab
  event.target.classList.add("active");
}

async function loadYears() {
  const response = await fetch(`${API_URL}/years`);
  const years = await response.json();
  allYearsData = years;

  const select = document.getElementById("year-select");
  select.innerHTML = years
    .map((year) => `<option value="${year}">${year}</option>`)
    .join("");
}

async function loadMonths() {
  const response = await fetch(`${API_URL}/months`);
  const months = await response.json();

  const select = document.getElementById("month-select");
  select.innerHTML = months
    .map((month) => `<option value="${month}">${month}</option>`)
    .join("");

  // Also populate search month dropdown
  const searchSelect = document.getElementById("search-month");
  searchSelect.innerHTML =
    '<option value="">All months</option>' +
    months
      .map((month) => `<option value="${month}">${month}</option>`)
      .join("");
}

async function createYearCheckboxes() {
  const container = document.getElementById("year-checkboxes");
  container.innerHTML = allYearsData
    .slice(-20)
    .map(
      (year) =>
        `<div class="year-checkbox">
                <input type="checkbox" id="year-${year}" value="${year}">
                <label for="year-${year}">${year}</label>
            </div>`
    )
    .join("");
}

async function createHeatmap() {
  const container = document.getElementById("temperature-heatmap");
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];

  // Get recent 10 years for heatmap
  const recentYears = allYearsData.slice(-10);
  let heatmapData = [];

  for (const year of recentYears) {
    const response = await fetch(`${API_URL}/year/${year}`);
    const data = await response.json();
    heatmapData.push({ year, data: data.monthly_data });
  }

  let html =
    '<div style="display: grid; grid-template-columns: 60px repeat(12, 1fr); gap: 2px; align-items: center;">';

  // Month headers
  html += "<div></div>";
  months.forEach((month) => {
    html += `<div style="text-align: center; font-weight: bold; padding: 5px;">${month}</div>`;
  });

  // Data rows
  heatmapData.forEach(({ year, data }) => {
    html += `<div style="font-weight: bold; padding: 5px;">${year}</div>`;
    data.forEach((monthData, index) => {
      const temp = monthData.temperature;
      const color = getTemperatureColor(temp);
      html += `<div class="heatmap-cell" style="background-color: ${color}" 
                         onclick="jumpToYearMonth(${year}, '${
        monthData.month
      }')" 
                         title="${monthData.month} ${year}: ${temp}°C">
                         ${temp.toFixed(1)}
                       </div>`;
    });
  });

  html += "</div>";
  container.innerHTML = html;
}

function getTemperatureColor(temp) {
  // Color scale from blue (cold) to red (hot)
  const min = 15,
    max = 32;
  const ratio = (temp - min) / (max - min);
  const hue = (1 - ratio) * 240; // Blue to red
  return `hsl(${hue}, 70%, 50%)`;
}

function jumpToYearMonth(year, month) {
  document.getElementById("year-select").value = year;
  document.getElementById("month-select").value = month;
  loadYearData();
  loadTrendData();

  // Switch to overview tab
  document.querySelectorAll(".tab-content").forEach((content) => {
    content.classList.remove("active");
  });
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.remove("active");
  });
  document.getElementById("overview-tab").classList.add("active");
  document.querySelector('.tab[onclick*="overview"]').classList.add("active");
}

async function compareSelectedYears() {
  const checkboxes = document.querySelectorAll(
    "#year-checkboxes input:checked"
  );
  const selectedYears = Array.from(checkboxes).map((cb) => parseInt(cb.value));

  if (selectedYears.length < 2) {
    alert("Please select at least 2 years to compare");
    return;
  }

  const response = await fetch(`${API_URL}/compare/years`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ years: selectedYears }),
  });

  const data = await response.json();
  displayComparison(data);
}

function displayComparison(data) {
  const container = document.getElementById("comparison-results");

  // Create comparison chart
  let html =
    '<div class="chart-container"><h4>Year Comparison</h4><div class="chart-wrapper"><canvas id="comparison-chart"></canvas></div></div>';

  // Add statistics table
  html +=
    "<table><thead><tr><th>Year</th><th>Avg Temp</th><th>Max Temp</th><th>Min Temp</th></tr></thead><tbody>";

  data.forEach((year) => {
    html += `<tr>
                <td><strong>${year.year}</strong></td>
                <td>${year.avg_temp}°C</td>
                <td>${year.max_temp}°C</td>
                <td>${year.min_temp}°C</td>
            </tr>`;
  });

  html += "</tbody></table>";
  container.innerHTML = html;

  // Create comparison chart
  const ctx = document.getElementById("comparison-chart").getContext("2d");
  new Chart(ctx, {
    type: "line",
    data: {
      labels: [
        "JAN",
        "FEB",
        "MAR",
        "APR",
        "MAY",
        "JUN",
        "JUL",
        "AUG",
        "SEP",
        "OCT",
        "NOV",
        "DEC",
      ],
      datasets: data.map((year, index) => ({
        label: year.year.toString(),
        data: year.monthly_temps,
        borderColor: `hsl(${index * 60}, 70%, 50%)`,
        backgroundColor: `hsla(${index * 60}, 70%, 50%, 0.1)`,
        fill: false,
        tension: 0.4,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: "top",
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          min: 15,
          max: 32,
        },
      },
    },
  });
}

function clearComparison() {
  document
    .querySelectorAll("#year-checkboxes input")
    .forEach((cb) => (cb.checked = false));
  document.getElementById("comparison-results").innerHTML = "";
}

async function searchTemperatures() {
  const minTemp = document.getElementById("search-min-temp").value;
  const maxTemp = document.getElementById("search-max-temp").value;
  const month = document.getElementById("search-month").value;

  let url = `${API_URL}/search/temperature?`;
  if (minTemp) url += `min=${minTemp}&`;
  if (maxTemp) url += `max=${maxTemp}&`;
  if (month) url += `month=${month}&`;

  const response = await fetch(url);
  const results = await response.json();

  const container = document.getElementById("search-results");
  if (results.length === 0) {
    container.innerHTML = "<p>No results found</p>";
    return;
  }

  container.innerHTML = results
    .map(
      (result) =>
        `<div class="result-item" onclick="jumpToYearMonth(${result.year}, '${
          result.month || "JAN"
        }')">
                <strong>${result.year}</strong> ${result.month || ""}: ${
          result.temperature || result.avg_temperature
        }°C
            </div>`
    )
    .join("");
}

async function loadVariabilityData() {
  const response = await fetch(`${API_URL}/analysis/temperature-range`);
  const data = await response.json();

  const ctx = document.getElementById("variability-chart").getContext("2d");
  variabilityChart = new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Temperature Range by Year",
          data: data.map((d) => ({ x: d.year, y: d.range })),
          backgroundColor: "rgba(102, 126, 234, 0.6)",
          borderColor: "#667eea",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { title: { display: true, text: "Year" } },
        y: { title: { display: true, text: "Temperature Range (°C)" } },
      },
    },
  });
}

async function startTemperatureAnimation() {
  const year = document.getElementById("year-select").value;
  const speed = document.getElementById("animation-speed").value;
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];

  let currentMonth = 0;

  if (animationInterval) clearInterval(animationInterval);

  animationInterval = setInterval(() => {
    document.getElementById("month-select").value = months[currentMonth];
    loadTrendData();

    currentMonth = (currentMonth + 1) % 12;
    if (currentMonth === 0) {
      clearInterval(animationInterval);
    }
  }, parseInt(speed));
}

async function loadYearData() {
  const year = document.getElementById("year-select").value;

  // Load year data
  const yearResponse = await fetch(`${API_URL}/year/${year}`);
  const yearData = await yearResponse.json();

  // Load statistics
  const statsResponse = await fetch(`${API_URL}/statistics/${year}`);
  const stats = await statsResponse.json();

  // Update stats cards
  document.getElementById(
    "avg-temp"
  ).textContent = `${stats.avg_temperature}°C`;
  document.getElementById(
    "max-temp"
  ).textContent = `${stats.max_temperature}°C`;
  document.getElementById(
    "min-temp"
  ).textContent = `${stats.min_temperature}°C`;
  document.getElementById("hottest-month").textContent = stats.hottest_month;
  document.getElementById("coldest-month").textContent = stats.coldest_month;
  document.getElementById("stat-year").textContent = year;

  const changeValue = stats.temp_change_since_1901;
  const changeText =
    changeValue >= 0 ? `+${changeValue}°C` : `${changeValue}°C`;
  document.getElementById("temp-change").textContent = changeText;
  document.getElementById("temp-change").style.color =
    changeValue >= 0 ? "#ff4444" : "#44ff44";

  // Update monthly chart
  updateMonthlyChart(yearData.monthly_data);

  // Update insights
  updateInsights(stats);
}

async function loadTrendData() {
  const month = document.getElementById("month-select").value;

  const response = await fetch(`${API_URL}/month/${month}/trend`);
  const data = await response.json();

  updateTrendChart(data.trend, month);
}

async function loadDecadalData() {
  const response = await fetch(`${API_URL}/decadal-averages`);
  const data = await response.json();

  updateDecadalChart(data);
}

function updateMonthlyChart(data) {
  const ctx = document.getElementById("monthly-chart").getContext("2d");

  if (monthlyChart) {
    monthlyChart.destroy();
  }

  monthlyChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: data.map((d) => d.month),
      datasets: [
        {
          label: "Temperature (°C)",
          data: data.map((d) => d.temperature),
          borderColor: "#667eea",
          backgroundColor: "rgba(102, 126, 234, 0.1)",
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          min: 15,
          max: 32,
        },
      },
    },
  });
}

function updateTrendChart(data, month) {
  const ctx = document.getElementById("trend-chart").getContext("2d");

  if (trendChart) {
    trendChart.destroy();
  }

  trendChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: data.map((d) => d.year),
      datasets: [
        {
          label: `${month} Temperature (°C)`,
          data: data.map((d) => d.temperature),
          borderColor: "#f59e0b",
          backgroundColor: "rgba(245, 158, 11, 0.1)",
          fill: true,
          tension: 0.1,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          min: 15,
          max: 32,
        },
      },
    },
  });
}

function updateDecadalChart(data) {
  const ctx = document.getElementById("decadal-chart").getContext("2d");

  if (decadalChart) {
    decadalChart.destroy();
  }

  decadalChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: data.map((d) => d.decade),
      datasets: [
        {
          label: "Average Temperature (°C)",
          data: data.map((d) => d.avg_temp),
          backgroundColor: "rgba(118, 75, 162, 0.7)",
          borderColor: "#764ba2",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          min: 23,
          max: 26,
        },
      },
    },
  });
}

function updateInsights(stats) {
  const insights = [
    `The average temperature has changed by <strong>${
      stats.temp_change_since_1901 >= 0 ? "+" : ""
    }${stats.temp_change_since_1901}°C</strong> from 1901 to ${stats.year}`,
    `Peak temperature occurs in <strong>${stats.hottest_month}</strong> with ${stats.max_temperature}°C`,
    `Coldest period is in <strong>${stats.coldest_month}</strong> with ${stats.min_temperature}°C`,
    `Temperature range in ${stats.year}: <strong>${stats.temperature_range}°C</strong>`,
    `Recent decades show a warming trend, particularly visible in the decadal averages`,
  ];

  const list = document.getElementById("insights-list");
  list.innerHTML = insights.map((insight) => `<li>• ${insight}</li>`).join("");
}

// Event listeners
document.getElementById("year-select").addEventListener("change", loadYearData);
document
  .getElementById("month-select")
  .addEventListener("change", loadTrendData);

// Initialize on page load
document.addEventListener("DOMContentLoaded", init);
