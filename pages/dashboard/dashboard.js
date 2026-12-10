
/* ==========================================
   UFMS DASHBOARD
   Demonstration data and page interactions
========================================== */

const dashboardContent = document.querySelector("#page-content");

// Sample maintenance requests.
// Later, these records will come from the PHP backend.

const sampleRequests = [
    {
        id: "REQ-1001",
        title: "Broken classroom lighting",
        building: "Engineering Building",
        category: "Electrical",
        priority: "High",
        status: "Pending",
        date: "2026-11-30"
    },
    {
        id: "REQ-1002",
        title: "Water leakage in restroom",
        building: "Library Building",
        category: "Plumbing",
        priority: "High",
        status: "In Progress",
        date: "2026-11-29"
    },
    {
        id: "REQ-1003",
        title: "Damaged office door",
        building: "Administration Building",
        category: "Carpentry",
        priority: "Medium",
        status: "Assigned",
        date: "2026-11-28"
    },
    {
        id: "REQ-1004",
        title: "Air conditioner not working",
        building: "Computer Science Building",
        category: "Electrical",
        priority: "Medium",
        status: "Completed",
        date: "2026-11-27"
    },
    {
        id: "REQ-1005",
        title: "Broken classroom window",
        building: "Engineering Building",
        category: "General Repair",
        priority: "Low",
        status: "Completed",
        date: "2026-11-26"
    }
];

// Load saved demonstration requests.
let maintenanceRequests = getStoredData(
    "ufms_dashboard_requests",
    sampleRequests
);

// Save initial demonstration data.
if (!localStorage.getItem("ufms_dashboard_requests")) {
    saveStoredData(
        "ufms_dashboard_requests",
        maintenanceRequests
    );
}

// Dashboard statistics.
const dashboardStats = {
    buildings: 24,
    staff: 15
};


/* ==========================================
   RENDER DASHBOARD
========================================== */

function renderDashboard() {

    dashboardContent.innerHTML = `

        <div class="dashboard-container">

            <!-- Welcome section -->

            <section class="welcome-panel">

                <div class="welcome-content">

                    <h2 id="dashboardWelcome">
                        Welcome back!
                    </h2>

                    <p>
                        Here is an overview of university facilities,
                        maintenance requests and ongoing operations.
                        Keep everything running smoothly.
                    </p>

                    <a href="../report-problem/report-problem.html"
                       class="welcome-button">

                        <i data-lucide="plus-circle"></i>
                        Report a Problem

                    </a>

                </div>

            </section>


            <!-- Statistics -->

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
                            <div class="stat-label">
                                Total Buildings
                            </div>

                            <div class="stat-number">
                                ${dashboardStats.buildings}
                            </div>

                            <span class="stat-note">
                                Registered university facilities
                            </span>
                        </div>

                        <div class="stat-icon icon-blue">
                            <i data-lucide="building-2"></i>
                        </div>

                    </div>


                    <div class="stat-card">

                        <div>
                            <div class="stat-label">
                                Total Requests
                            </div>

                            <div class="stat-number" id="totalRequests">
                                0
                            </div>

                            <span class="stat-note">
                                All maintenance reports
                            </span>
                        </div>

                        <div class="stat-icon icon-orange">
                            <i data-lucide="clipboard-list"></i>
                        </div>

                    </div>


                    <div class="stat-card">

                        <div>
                            <div class="stat-label">
                                Pending Requests
                            </div>

                            <div class="stat-number" id="pendingRequests">
                                0
                            </div>

                            <span class="stat-note">
                                Awaiting action
                            </span>
                        </div>

                        <div class="stat-icon icon-purple">
                            <i data-lucide="clock"></i>
                        </div>

                    </div>


                    <div class="stat-card">

                        <div>
                            <div class="stat-label">
                                Completed Requests
                            </div>

                            <div class="stat-number" id="completedRequests">
                                0
                            </div>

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


            <!-- Analytics -->

            <section class="dashboard-section">

                <div class="section-heading">

                    <div>
                        <h3>Maintenance Analytics</h3>
                        <p>Understand maintenance activities</p>
                    </div>

                </div>

                <div class="analytics-grid">

                    <div class="analytics-card">

                        <h3>Maintenance Activity</h3>

                        <p class="analytics-subtitle">
                            Sample monthly maintenance activity
                        </p>

                        <div class="chart-area" id="activityChart"></div>

                        <div class="chart-legend">

                            <div class="legend-item">
                                <span class="legend-dot"
                                      style="background:#2563eb"></span>
                                Completed
                            </div>

                            <div class="legend-item">
                                <span class="legend-dot"
                                      style="background:#93c5fd"></span>
                                Pending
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

                            <div class="status-legend" id="statusLegend">
                            </div>

                        </div>

                    </div>

                </div>

            </section>


            <!-- Recent requests -->

            <section class="dashboard-section">

                <div class="section-heading">

                    <div>
                        <h3>Recent Maintenance Requests</h3>
                        <p>Latest reported facility problems</p>
                    </div>

                    <a href="../maintenance-requests/maintenance-requests.html"
                       class="text-link">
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
                                <option value="Assigned">Assigned</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>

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


            <!-- Quick actions -->

            <section class="dashboard-section">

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


    // Display logged-in user's name.
    const currentUser = getCurrentUser();

    const welcomeHeading = document.querySelector(
        "#dashboardWelcome"
    );

    if (currentUser && welcomeHeading) {
        welcomeHeading.textContent =
            `Welcome back, ${currentUser.name || "User"}!`;
    }


    // Display current date.
    document.querySelector("#currentDate").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });


    updateDashboardStatistics();

    renderActivityChart();

    renderStatusChart();

    renderRequestsTable();

    setupDashboardEvents();


    // Display Lucide icons.
    if (window.lucide) {
        lucide.createIcons();
    }
}


/* ==========================================
   DASHBOARD STATISTICS
========================================== */

function updateDashboardStatistics() {

    const total = maintenanceRequests.length;

    const pending = maintenanceRequests.filter(
        request => request.status === "Pending"
    ).length;

    const completed = maintenanceRequests.filter(
        request => request.status === "Completed"
    ).length;

    document.querySelector("#totalRequests").textContent = total;

    document.querySelector("#pendingRequests").textContent = pending;

    document.querySelector("#completedRequests").textContent = completed;
}


/* ==========================================
   MONTHLY ACTIVITY CHART
========================================== */

function renderActivityChart() {

    const chart = document.querySelector("#activityChart");

    const monthlyData = [
        { month: "Jul", completed: 45, pending: 20 },
        { month: "Aug", completed: 60, pending: 25 },
        { month: "Sep", completed: 55, pending: 30 },
        { month: "Oct", completed: 75, pending: 35 },
        { month: "Nov", completed: 85, pending: 25 },
        { month: "Dec", completed: 65, pending: 20 }
    ];

    chart.innerHTML = monthlyData.map(item => {

        return `
            <div class="chart-column">

                <div class="chart-bar completed"
                     style="height:${item.completed}%"
                     title="Completed: ${item.completed}">
                </div>

                <div class="chart-bar pending"
                     style="height:${item.pending}%"
                     title="Pending: ${item.pending}">
                </div>

                <span class="chart-month">${item.month}</span>

            </div>
        `;

    }).join("");
}


/* ==========================================
   REQUEST STATUS CHART
========================================== */

function renderStatusChart() {

    const total = maintenanceRequests.length;

    const statuses = [
        { name: "Completed", color: "#16a34a" },
        { name: "In Progress", color: "#2563eb" },
        { name: "Pending / Assigned", color: "#f59e0b" }
    ];

    const completed = maintenanceRequests.filter(
        request => request.status === "Completed"
    ).length;

    const inProgress = maintenanceRequests.filter(
        request => request.status === "In Progress"
    ).length;

    const remaining = total - completed - inProgress;

    const values = [completed, inProgress, remaining];

    document.querySelector("#chartTotal").textContent = total;

    let currentPercentage = 0;

    const segments = values.map((value, index) => {

        const percentage = total > 0
            ? (value / total) * 100
            : 0;

        const start = currentPercentage;

        currentPercentage += percentage;

        return `${statuses[index].color} ${start}% ${currentPercentage}%`;

    });

    document.querySelector("#statusDonut").style.background =
        total > 0
            ? `conic-gradient(${segments.join(", ")})`
            : "#e2e8f0";

    document.querySelector("#statusLegend").innerHTML =
        statuses.map((status, index) => {

            return `
                <div class="status-legend-item">

                    <span class="status-name">

                        <span class="legend-dot"
                              style="background:${status.color}">
                        </span>

                        ${status.name}

                    </span>

                    <strong>${values[index]}</strong>

                </div>
            `;

        }).join("");
}


/* ==========================================
   MAINTENANCE REQUEST TABLE
========================================== */

function renderRequestsTable() {

    const tableBody = document.querySelector("#requestsTableBody");

    const searchInput = document.querySelector("#requestSearch").value
        .trim()
        .toLowerCase();

    const selectedStatus = document.querySelector("#statusFilter").value;

    const filteredRequests = maintenanceRequests.filter(request => {

        const matchesSearch = [
            request.id,
            request.title,
            request.building,
            request.category
        ].some(value =>
            String(value).toLowerCase().includes(searchInput)
        );

        const matchesStatus =
            selectedStatus === "All" ||
            request.status === selectedStatus;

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

        const statusClass = request.status
            .toLowerCase()
            .replaceAll(" ", "-");

        const priorityClass = request.priority.toLowerCase();

        return `
            <tr>

                <td>
                    <span class="request-id">${request.id}</span>
                </td>

                <td>
                    <span class="request-title">${request.title}</span>
                </td>

                <td>${request.building}</td>

                <td>
                    <span class="priority-${priorityClass}">
                        ${request.priority}
                    </span>
                </td>

                <td>
                    <span class="table-status status-${statusClass}">
                        ${request.status}
                    </span>
                </td>

                <td>${formatDate(request.date)}</td>

                <td>
                    <a href="../request-details/request-details.html?id=${encodeURIComponent(request.id)}"
                       class="view-request">
                        View
                    </a>
                </td>

            </tr>
        `;

    }).join("");
}


/* ==========================================
   DASHBOARD EVENTS
========================================== */

function setupDashboardEvents() {

    const searchInput = document.querySelector("#requestSearch");

    const statusFilter = document.querySelector("#statusFilter");

    searchInput.addEventListener("input", renderRequestsTable);

    statusFilter.addEventListener("change", renderRequestsTable);
}


/* ==========================================
   START DASHBOARD
========================================== */

renderDashboard();
