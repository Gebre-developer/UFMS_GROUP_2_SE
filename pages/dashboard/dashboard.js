
/* ==========================================
   UFMS DASHBOARD
   Loads real data from the PHP backend
   Supports role-based dashboard visibility
========================================== */

const DASHBOARD_API_URL = "https://ufms-pl4j.onrender.com/api/dashboard";

const dashboardContent = document.querySelector("#page-content");

let dashboardData = null;
let maintenanceRequests = [];
let dashboardRole = null;


/* ==========================================
   HELPER FUNCTIONS
========================================== */

function escapeHTML(value) {
    const characters = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    return String(value ?? "").replace(/[&<>"']/g, character => {
        return characters[character];
    });
}

function formatDashboardDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function getRequestId(request) {
    return request.request_code ??
        request.request_number ??
        request.request_id ??
        request.id ??
        "—";
}

// Use the actual database ID when opening request details.
function getRequestDatabaseId(request) {
    return request.id ?? null;
}

function getRequestTitle(request) {
    return request.title ??
        request.problem_title ??
        request.description ??
        request.problem_description ??
        "Maintenance request";
}

function getBuildingName(request) {
    return request.building_name ??
        request.building ??
        "Not specified";
}

function getRequestDate(request) {
    return request.created_at ??
        request.request_date ??
        request.date ??
        null;
}

function normalizeStatus(status) {
    return String(status ?? "Pending")
        .trim()
        .toLowerCase()
        .replace(/[_-]/g, " ")
        .replace(/\s+/g, " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());
}

function getStatusClass(status) {
    return normalizeStatus(status)
        .toLowerCase()
        .replace(/ /g, "-");
}


/* ==========================================
   LOAD DASHBOARD FROM PHP API
========================================== */

async function loadDashboardData() {
    if (!dashboardContent) {
        console.error("Dashboard content container was not found.");
        return;
    }

    dashboardContent.innerHTML = `
        <div class="dashboard-container">
            <div class="empty-state">
                Loading dashboard data...
            </div>
        </div>
    `;

    try {
        const response = await fetch(DASHBOARD_API_URL, {
            method: "GET",
            credentials: "include",
            headers: {
                "Accept": "application/json"
            }
        });

        const result = await response.json();

        if (!response.ok || result.success !== true) {
            throw new Error(
                result.message || "Unable to load dashboard data."
            );
        }

        if (!result.statistics) {
            throw new Error("Dashboard statistics were not returned.");
        }

        // The backend is the trusted source of the user's role.
        const allowedRoles = [
            "admin",
            "staff",
            "student",
            "faculty"
        ];

        dashboardRole = String(result.role ?? "")
            .trim()
            .toLowerCase();

        if (!allowedRoles.includes(dashboardRole)) {
            throw new Error(
                "Your account role could not be verified. Please log in again."
            );
        }

        dashboardData = result.statistics;

        maintenanceRequests = Array.isArray(result.recent_requests)
            ? result.recent_requests
            : [];

        renderDashboard();

    } catch (error) {
        console.error("Dashboard loading error:", error);

        dashboardContent.innerHTML = `
            <div class="dashboard-container">
                <div class="empty-state">
                    <h3>Unable to load dashboard</h3>
                    <p>${escapeHTML(error.message)}</p>

                    <button type="button"
                            class="welcome-button"
                            id="retryDashboard">
                        Try Again
                    </button>
                </div>
            </div>
        `;

        document.querySelector("#retryDashboard")
            ?.addEventListener("click", loadDashboardData);
    }
}


/* ==========================================
   ROLE-BASED DASHBOARD VISIBILITY
========================================== */

function applyDashboardRole() {
    const isAdmin = dashboardRole === "admin";
    const isStaff = dashboardRole === "staff";

    // Only administrators can see the total staff statistic.
    const staffStatCard = document.querySelector("#staffStatCard");

    if (staffStatCard) {
        staffStatCard.hidden = !isAdmin;
    }

    // Maintenance staff cannot submit new problem reports.
    const reportProblemButton = document.querySelector(
        "#reportProblemButton"
    );

    if (reportProblemButton) {
        reportProblemButton.hidden = isStaff;
    }

    // Only administrators can see administrative quick actions.
    const quickActionsSection = document.querySelector(
        "#quickActionsSection"
    );

    if (quickActionsSection) {
        quickActionsSection.hidden = !isAdmin;
    }

    // Change the request heading according to the user's role.
    const requestsHeading = document.querySelector("#requestsHeading");
    const requestsDescription = document.querySelector(
        "#requestsDescription"
    );

    const viewRequestsLink = document.querySelector("#viewRequestsLink");

    if (requestsHeading && requestsDescription) {
        if (isAdmin) {
            requestsHeading.textContent = "Recent Maintenance Requests";
            requestsDescription.textContent =
                "Latest reported facility problems";

        } else if (isStaff) {
            requestsHeading.textContent = "My Assigned Requests";
            requestsDescription.textContent =
                "Maintenance requests assigned to you";

        } else {
            requestsHeading.textContent = "My Maintenance Requests";
            requestsDescription.textContent =
                "Maintenance problems you have reported";
        }
    }

    // The destination page should also enforce role permissions.
    // Hide the link for non-administrators if their page is restricted.
    if (viewRequestsLink) {
        viewRequestsLink.hidden = false;
    }
}


/* ==========================================
   RENDER DASHBOARD
========================================== */

function renderDashboard() {
    dashboardContent.innerHTML = `

        <div class="dashboard-container">

            <section class="welcome-panel">
                <div class="welcome-content">
                    <h2 id="dashboardWelcome">Welcome back!</h2>

                    <p>
                        Here is an overview of university facilities,
                        maintenance requests and ongoing operations.
                        Keep everything running smoothly.
                    </p>

                    <a href="../report-problem/report-problem.html"
                       class="welcome-button"
                       id="reportProblemButton">
                        <i data-lucide="plus-circle"></i>
                        Report a Problem
                    </a>
                </div>
            </section>


            <section class="dashboard-section">

                <div class="section-heading">
                    <div>
                        <h3>Overview</h3>
                        <p>Current university maintenance statistics</p>
                    </div>

                    <small id="currentDate"></small>
                </div>

                <div class="stats-grid">

                    <div class="stat-card">
                        <div>
                            <div class="stat-label">Total Buildings</div>
                            <div class="stat-number" id="totalBuildings">0</div>
                            <span class="stat-note">
                                Registered university facilities
                            </span>
                        </div>

                        <div class="stat-icon icon-blue">
                            <i data-lucide="building-2"></i>
                        </div>
                    </div>

                    <div class="stat-card" id="staffStatCard">
                        <div>
                            <div class="stat-label">Total Staff</div>
                            <div class="stat-number" id="totalStaff">0</div>
                            <span class="stat-note">
                                Active maintenance staff
                            </span>
                        </div>

                        <div class="stat-icon icon-orange">
                            <i data-lucide="users"></i>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div>
                            <div class="stat-label">Total Requests</div>
                            <div class="stat-number" id="totalRequests">0</div>
                            <span class="stat-note">
                                Maintenance reports visible to you
                            </span>
                        </div>

                        <div class="stat-icon icon-purple">
                            <i data-lucide="clipboard-list"></i>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div>
                            <div class="stat-label">Pending Requests</div>
                            <div class="stat-number" id="pendingRequests">0</div>
                            <span class="stat-note">
                                Awaiting action
                            </span>
                        </div>

                        <div class="stat-icon icon-green">
                            <i data-lucide="clock"></i>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div>
                            <div class="stat-label">Completed Requests</div>
                            <div class="stat-number" id="completedRequests">0</div>
                            <span class="stat-note">
                                Successfully resolved
                            </span>
                        </div>

                        <div class="stat-icon icon-green">
                            <i data-lucide="check-circle"></i>
                        </div>
                    </div>

                </div>
            </section>


            <section class="dashboard-section">

                <div class="section-heading">
                    <div>
                        <h3>Maintenance Analytics</h3>
                        <p>Current maintenance request distribution</p>
                    </div>
                </div>

                <div class="analytics-grid">

                    <div class="analytics-card">
                        <h3>Request Overview</h3>

                        <p class="analytics-subtitle">
                            Requests grouped by current status
                        </p>

                        <div class="chart-area" id="activityChart"></div>

                        <div class="chart-legend">
                            <div class="legend-item">
                                <span class="legend-dot"
                                      style="background:#16a34a"></span>
                                Completed
                            </div>

                            <div class="legend-item">
                                <span class="legend-dot"
                                      style="background:#2563eb"></span>
                                Pending
                            </div>

                            <div class="legend-item">
                                <span class="legend-dot"
                                      style="background:#f59e0b"></span>
                                Other
                            </div>
                        </div>
                    </div>


                    <div class="analytics-card">
                        <h3>Request Status</h3>

                        <p class="analytics-subtitle">
                            Current distribution of requests
                        </p>

                        <div class="status-chart-content">

                            <div class="status-donut" id="statusDonut">
                                <div class="donut-center">
                                    <strong id="chartTotal">0</strong>
                                    <span>Total Requests</span>
                                </div>
                            </div>

                            <div class="status-legend" id="statusLegend"></div>

                        </div>
                    </div>

                </div>
            </section>


            <section class="dashboard-section">

                <div class="section-heading">
                    <div>
                        <h3 id="requestsHeading">
                            Recent Maintenance Requests
                        </h3>

                        <p id="requestsDescription">
                            Latest reported facility problems
                        </p>
                    </div>

                    <a href="../maintenance-requests/maintenance-requests.html"
                       class="text-link"
                       id="viewRequestsLink">
                        View All Requests →
                    </a>
                </div>

                <div class="table-card">

                    <div class="table-toolbar">
                        <h3>Maintenance Records</h3>

                        <div class="table-filters">

                            <input
                                type="search"
                                class="table-search"
                                id="requestSearch"
                                placeholder="Search requests..."
                                aria-label="Search maintenance requests"
                            >

                            <select class="table-filter"
                                    id="statusFilter"
                                    aria-label="Filter by status">

                                <option value="All">All Statuses</option>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Rejected">Rejected</option>

                            </select>

                        </div>
                    </div>

                    <div class="table-responsive">
                        <table class="requests-table">

                            <thead>
                                <tr>
                                    <th>Request ID</th>
                                    <th>Problem</th>
                                    <th>Building</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody id="requestsTableBody"></tbody>

                        </table>
                    </div>
                </div>
            </section>


            <section class="dashboard-section" id="quickActionsSection">

                <div class="section-heading">
                    <div>
                        <h3>Quick Actions</h3>
                        <p>Frequently used system operations</p>
                    </div>
                </div>

                <div class="quick-actions">

                    <a href="../buildings/buildings.html"
                       class="action-card">
                        <div class="action-icon">
                            <i data-lucide="building-2"></i>
                        </div>
                        <div>
                            <strong>Manage Buildings</strong>
                            <small>View university facilities</small>
                        </div>
                    </a>

                    <a href="../assign-tasks/assign-tasks.html"
                       class="action-card">
                        <div class="action-icon">
                            <i data-lucide="clipboard-check"></i>
                        </div>
                        <div>
                            <strong>Assign Tasks</strong>
                            <small>Allocate maintenance work</small>
                        </div>
                    </a>

                    <a href="../maintenance-staff/maintenance-staff.html"
                       class="action-card">
                        <div class="action-icon">
                            <i data-lucide="users"></i>
                        </div>
                        <div>
                            <strong>Manage Staff</strong>
                            <small>View maintenance employees</small>
                        </div>
                    </a>

                </div>
            </section>

        </div>
    `;

    const currentUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    const welcomeHeading = document.querySelector("#dashboardWelcome");

    if (currentUser && welcomeHeading) {
        welcomeHeading.textContent =
            `Welcome back, ${currentUser.full_name || currentUser.name || "User"}!`;
    }

    const currentDate = document.querySelector("#currentDate");

    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }

    applyDashboardRole();

    renderDashboardStatistics();
    renderActivityChart();
    renderStatusChart();
    renderRequestsTable();
    setupDashboardEvents();

    if (window.lucide) {
        window.lucide.createIcons();
    }
}


/* ==========================================
   DASHBOARD STATISTICS
========================================== */

function renderDashboardStatistics() {
    const stats = dashboardData;

    document.querySelector("#totalBuildings").textContent =
        Number(stats.total_buildings ?? 0);

    document.querySelector("#totalStaff").textContent =
        Number(stats.total_staff ?? 0);

    document.querySelector("#totalRequests").textContent =
        Number(stats.total_requests ?? 0);

    document.querySelector("#pendingRequests").textContent =
        Number(stats.pending_requests ?? 0);

    document.querySelector("#completedRequests").textContent =
        Number(stats.completed_requests ?? 0);
}


/* ==========================================
   REQUEST OVERVIEW CHART
========================================== */

function getChartValues() {
    const total = Number(dashboardData.total_requests ?? 0);
    const completed = Number(dashboardData.completed_requests ?? 0);
    const pending = Number(dashboardData.pending_requests ?? 0);
    const other = Math.max(0, total - completed - pending);

    return [
        { name: "Completed", value: completed, color: "#16a34a" },
        { name: "Pending", value: pending, color: "#2563eb" },
        { name: "Other", value: other, color: "#f59e0b" }
    ];
}

function renderActivityChart() {
    const chart = document.querySelector("#activityChart");

    if (!chart) return;

    const values = getChartValues();
    const maximum = Math.max(...values.map(item => item.value), 1);

    chart.innerHTML = values.map(item => {
        const height = (item.value / maximum) * 100;

        return `
            <div class="chart-column">
                <div class="chart-bar"
                     style="height:${height}%; background:${item.color}"
                     title="${escapeHTML(item.name)}: ${item.value}">
                </div>

                <span class="chart-month">
                    ${escapeHTML(item.name)}
                </span>
            </div>
        `;
    }).join("");
}


/* ==========================================
   REQUEST STATUS DONUT CHART
========================================== */

function renderStatusChart() {
    const values = getChartValues();

    const total = values.reduce(
        (sum, item) => sum + item.value,
        0
    );

    const chartTotal = document.querySelector("#chartTotal");
    const statusDonut = document.querySelector("#statusDonut");
    const statusLegend = document.querySelector("#statusLegend");

    if (!chartTotal || !statusDonut || !statusLegend) return;

    chartTotal.textContent = total;

    let currentPercentage = 0;

    const segments = values.map(item => {
        const percentage = total > 0
            ? (item.value / total) * 100
            : 0;

        const start = currentPercentage;
        currentPercentage += percentage;

        return `${item.color} ${start}% ${currentPercentage}%`;
    });

    statusDonut.style.background = total > 0
        ? `conic-gradient(${segments.join(", ")})`
        : "#e2e8f0";

    statusLegend.innerHTML = values.map(item => `
        <div class="status-legend-item">
            <span class="status-name">
                <span class="legend-dot"
                      style="background:${item.color}"></span>

                ${escapeHTML(item.name)}
            </span>

            <strong>${item.value}</strong>
        </div>
    `).join("");
}


/* ==========================================
   RECENT MAINTENANCE REQUESTS TABLE
========================================== */

function renderRequestsTable() {
    const tableBody = document.querySelector("#requestsTableBody");
    const searchElement = document.querySelector("#requestSearch");
    const statusElement = document.querySelector("#statusFilter");

    if (!tableBody || !searchElement || !statusElement) return;

    const searchInput = searchElement.value.trim().toLowerCase();
    const selectedStatus = statusElement.value;

    const filteredRequests = maintenanceRequests.filter(request => {
        const searchValues = [
            getRequestId(request),
            getRequestTitle(request),
            getBuildingName(request),
            request.category ?? ""
        ];

        const matchesSearch = searchValues.some(value =>
            String(value).toLowerCase().includes(searchInput)
        );

        const matchesStatus = selectedStatus === "All" ||
            normalizeStatus(request.status) === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    if (filteredRequests.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    No maintenance requests found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = filteredRequests.slice(0, 10).map(request => {
        const id = getRequestId(request);
        const databaseId = getRequestDatabaseId(request);

        const status = normalizeStatus(request.status);
        const priority = String(request.priority ?? "Normal");

        const statusClass = getStatusClass(status);
        const priorityClass = priority.toLowerCase();

        const detailsLink = databaseId !== null
            ? `../request-details/request-details.html?id=${encodeURIComponent(databaseId)}`
            : "#";

        return `
            <tr>
                <td>
                    <span class="request-id">
                        ${escapeHTML(id)}
                    </span>
                </td>

                <td>
                    <span class="request-title">
                        ${escapeHTML(getRequestTitle(request))}
                    </span>
                </td>

                <td>
                    ${escapeHTML(getBuildingName(request))}
                </td>

                <td>
                    <span class="priority-${escapeHTML(priorityClass)}">
                        ${escapeHTML(priority)}
                    </span>
                </td>

                <td>
                    <span class="table-status status-${escapeHTML(statusClass)}">
                        ${escapeHTML(status)}
                    </span>
                </td>

                <td>
                    ${formatDashboardDate(getRequestDate(request))}
                </td>

                <td>
                    ${databaseId !== null
                ? `
                                <a href="${detailsLink}"
                                   class="view-request">
                                    View
                                </a>
                            `
                : `<span>Unavailable</span>`
            }
                </td>
            </tr>
        `;
    }).join("");
}


/* ==========================================
   DASHBOARD EVENTS
========================================== */

function setupDashboardEvents() {
    document.querySelector("#requestSearch")
        ?.addEventListener("input", renderRequestsTable);

    document.querySelector("#statusFilter")
        ?.addEventListener("change", renderRequestsTable);
}


/* ==========================================
   START DASHBOARD
========================================== */

loadDashboardData();
