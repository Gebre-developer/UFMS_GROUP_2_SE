
/* =========================================
   UFMS - MAINTENANCE REQUESTS
========================================= */

const REQUEST_API = `${AUTH_CONFIG.apiBaseUrl}/api`;

let maintenanceRequests = [];
let requestBuildings = [];
let availableStaff = [];

const currentUser = () => getCurrentUser();

const isAdminUser = () =>
    String(currentUser()?.role || "").toLowerCase() === "admin";

const REQUEST_CATEGORIES = [
    "Plumbing",
    "Electrical",
    "Furniture",
    "Building Repair",
    "IT Equipment",
    "Cleaning",
    "Other"
];

const REQUEST_PRIORITIES = [
    "low",
    "medium",
    "high",
    "urgent"
];

/* =========================================
   HELPER FUNCTIONS
========================================= */

function escapeRequestText(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function displayStatus(status) {
    const labels = {
        pending: "Pending",
        approved: "Approved",
        in_progress: "In Progress",
        completed: "Completed",
        rejected: "Rejected"
    };

    const value = String(status || "").toLowerCase();
    return labels[value] || status || "Unknown";
}

function displayPriority(priority) {
    const value = String(priority || "");
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function formatRequestDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return escapeRequestText(value);
    }

    return date.toLocaleDateString();
}

function showRequestMessage(message) {
    const messageBox = document.getElementById("requestMessage");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.classList.add("show");

    clearTimeout(window.requestMessageTimer);

    window.requestMessageTimer = setTimeout(() => {
        messageBox.classList.remove("show");
    }, 3500);
}

function refreshRequestIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

/* =========================================
   API HELPER
========================================= */

async function requestApi(endpoint, options = {}) {
    const response = await fetch(`${REQUEST_API}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            ...(options.headers || {}),
            "Content-Type": "application/json"
        }
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.success === false) {
        throw new Error(
            result.message || `Request failed (${response.status}).`
        );
    }

    return result;
}

/* =========================================
   LOAD DATA
========================================= */

async function loadMaintenanceRequests() {
    const result = await requestApi("/maintenance-requests");

    maintenanceRequests = result.data?.requests || [];

    renderRequestStatistics();
    renderRequestTable();
}

async function loadRequestBuildings() {
    if (!isAdminUser()) return;

    const result = await requestApi("/buildings");

    requestBuildings = result.data?.buildings || [];

    const buildingSelect = document.getElementById("requestBuilding");

    if (!buildingSelect) return;

    const operationalBuildings = requestBuildings.filter(building =>
        String(building.status || "").toLowerCase() === "operational"
    );

    if (!operationalBuildings.length) {
        buildingSelect.innerHTML =
            '<option value="">No operational buildings available</option>';
        return;
    }

    buildingSelect.innerHTML = `
        <option value="">Select Building</option>
        ${operationalBuildings.map(building => `
            <option value="${Number(building.id)}">
                ${escapeRequestText(building.name)}
            </option>
        `).join("")}
    `;
}

async function loadAvailableStaff() {
    const result = await requestApi("/maintenance-staff");

    const staff = result.data?.staff || [];

    availableStaff = staff.filter(member =>
        String(member.availability || "").toLowerCase() === "available" &&
        String(member.account_status || "").toLowerCase() === "active"
    );
}

/* =========================================
   STATUS PERMISSIONS
========================================= */

function getAvailableStatusOptions(request) {
    const role = String(currentUser()?.role || "").toLowerCase();
    const status = String(request.status || "").toLowerCase();

    const adminTransitions = {
        pending: [
            ["rejected", "Rejected"]
        ],
        approved: [
            ["in_progress", "In Progress"],
            ["rejected", "Rejected"]
        ],
        in_progress: [
            ["completed", "Completed"],
            ["rejected", "Rejected"]
        ]
    };

    const staffTransitions = {
        approved: [
            ["in_progress", "In Progress"]
        ],
        in_progress: [
            ["completed", "Completed"]
        ]
    };

    if (role === "admin") {
        return adminTransitions[status] || [];
    }

    if (role === "staff") {
        return staffTransitions[status] || [];
    }

    return [];
}

function getStatusClass(status) {
    return ({
        pending: "status-pending",
        approved: "status-progress",
        in_progress: "status-progress",
        completed: "status-completed",
        rejected: "status-rejected"
    })[String(status || "").toLowerCase()] || "status-pending";
}

function getPriorityClass(priority) {
    return ({
        low: "priority-low",
        medium: "priority-medium",
        high: "priority-high",
        urgent: "priority-urgent"
    })[String(priority || "").toLowerCase()] || "priority-medium";
}

/* =========================================
   PAGE HTML
========================================= */

function renderMaintenanceRequestsPage() {
    const pageContent = document.getElementById("page-content");

    if (!pageContent) {
        console.error("#page-content was not found.");
        return;
    }

    const admin = isAdminUser();

    pageContent.innerHTML = `
        <div class="requests-page">

            <div class="requests-heading">
                <div>
                    <h2>Maintenance Requests</h2>
                    <p>Monitor and manage university facility maintenance requests.</p>
                </div>

                ${admin ? `
                    <button type="button"
                        class="request-add-button"
                        id="addRequestButton">
                        <i data-lucide="plus"></i>
                        New Request
                    </button>
                ` : ""}
            </div>

            <div class="request-stats" id="requestStatistics"></div>

            <div class="requests-content">
                <div class="requests-content-header">
                    <h3>Maintenance Requests</h3>
                    <p>Requests retrieved from the university database.</p>
                </div>

                <div class="requests-toolbar">
                    <div class="request-search">
                        <i data-lucide="search"></i>
                        <input type="search"
                            id="requestSearch"
                            placeholder="Search by ID, problem or building...">
                    </div>

                    <select class="request-filter" id="statusFilter">
                        <option value="All">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="rejected">Rejected</option>
                    </select>

                    <select class="request-filter" id="priorityFilter">
                        <option value="All">All Priorities</option>
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>

                    <select class="request-filter" id="categoryFilter">
                        <option value="All">All Categories</option>
                        ${REQUEST_CATEGORIES.map(category => `
                            <option value="${escapeRequestText(category)}">
                                ${escapeRequestText(category)}
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="requests-table-wrapper">
                    <table class="requests-table">
                        <thead>
                            <tr>
                                <th>REQUEST ID</th>
                                <th>PROBLEM</th>
                                <th>BUILDING</th>
                                <th>CATEGORY</th>
                                <th>PRIORITY</th>
                                <th>DATE</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody id="requestsTableBody"></tbody>
                    </table>
                </div>
            </div>
        </div>

        ${admin ? `
            <div class="request-modal" id="requestModal">
                <div class="request-modal-box">
                    <div class="request-modal-header">
                        <h3>New Maintenance Request</h3>
                        <button type="button"
                            class="request-close"
                            id="closeRequestModal"
                            aria-label="Close">&times;</button>
                    </div>

                    <form class="request-form" id="requestForm">
                        <div class="request-form-grid">

                            <div class="request-form-group full-width">
                                <label for="requestProblem">Problem Title *</label>
                                <input type="text"
                                    id="requestProblem"
                                    maxlength="180"
                                    required
                                    placeholder="Example: Broken classroom lights">
                            </div>

                            <div class="request-form-group">
                                <label for="requestBuilding">Building *</label>
                                <select id="requestBuilding" required>
                                    <option value="">Loading buildings...</option>
                                </select>
                            </div>

                            <div class="request-form-group">
                                <label for="requestRoom">Room / Location *</label>
                                <input type="text"
                                    id="requestRoom"
                                    maxlength="150"
                                    required
                                    placeholder="Example: Room 204">
                            </div>

                            <div class="request-form-group">
                                <label for="requestCategory">Category *</label>
                                <select id="requestCategory" required>
                                    <option value="">Select Category</option>
                                    ${REQUEST_CATEGORIES.map(category => `
                                        <option value="${escapeRequestText(category)}">
                                            ${escapeRequestText(category)}
                                        </option>
                                    `).join("")}
                                </select>
                            </div>

                            <div class="request-form-group">
                                <label for="requestPriority">Priority *</label>
                                <select id="requestPriority" required>
                                    <option value="low">Low</option>
                                    <option value="medium" selected>Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>

                            <div class="request-form-group full-width">
                                <label for="requestDescription">Problem Description *</label>
                                <textarea id="requestDescription"
                                    maxlength="5000"
                                    required
                                    placeholder="Explain the problem in detail..."></textarea>
                            </div>
                        </div>

                        <div class="request-form-footer">
                            <button type="button"
                                class="request-cancel-button"
                                id="cancelRequestButton">Cancel</button>

                            <button type="submit"
                                class="request-save-button"
                                id="submitRequestButton">Submit Request</button>
                        </div>
                    </form>
                </div>
            </div>
        ` : ""}

        <div class="request-modal" id="detailsModal">
            <div class="request-modal-box">
                <div class="request-modal-header">
                    <h3>Request Details</h3>
                    <button type="button"
                        class="request-close"
                        id="closeDetailsModal"
                        aria-label="Close">&times;</button>
                </div>

                <div class="request-details" id="requestDetailsContent"></div>
            </div>
        </div>

        <div class="request-message" id="requestMessage"></div>
    `;

    setupRequestEvents();
    refreshRequestIcons();
}

/* =========================================
   STATISTICS
========================================= */

function renderRequestStatistics() {
    const statistics = document.getElementById("requestStatistics");

    if (!statistics) return;

    const total = maintenanceRequests.length;

    const pending = maintenanceRequests.filter(request =>
        String(request.status).toLowerCase() === "pending"
    ).length;

    const progress = maintenanceRequests.filter(request =>
        ["approved", "in_progress"].includes(
            String(request.status).toLowerCase()
        )
    ).length;

    const completed = maintenanceRequests.filter(request =>
        String(request.status).toLowerCase() === "completed"
    ).length;

    statistics.innerHTML = `
        <div class="request-stat-card">
            <div class="request-stat-top">
                <div class="request-stat-icon stat-blue">
                    <i data-lucide="clipboard-list"></i>
                </div>
            </div>
            <h3>${total}</h3>
            <p>Total Requests</p>
        </div>

        <div class="request-stat-card">
            <div class="request-stat-top">
                <div class="request-stat-icon stat-orange">
                    <i data-lucide="clock"></i>
                </div>
            </div>
            <h3>${pending}</h3>
            <p>Pending Requests</p>
        </div>

        <div class="request-stat-card">
            <div class="request-stat-top">
                <div class="request-stat-icon stat-purple">
                    <i data-lucide="wrench"></i>
                </div>
            </div>
            <h3>${progress}</h3>
            <p>Active Requests</p>
        </div>

        <div class="request-stat-card">
            <div class="request-stat-top">
                <div class="request-stat-icon stat-green">
                    <i data-lucide="check-circle"></i>
                </div>
            </div>
            <h3>${completed}</h3>
            <p>Completed Requests</p>
        </div>
    `;

    refreshRequestIcons();
}

/* =========================================
   RENDER REQUEST TABLE
========================================= */

function renderRequestTable() {
    const tableBody = document.getElementById("requestsTableBody");

    if (!tableBody) return;

    const searchText =
        document.getElementById("requestSearch")?.value.trim().toLowerCase() || "";

    const selectedStatus =
        document.getElementById("statusFilter")?.value || "All";

    const selectedPriority =
        document.getElementById("priorityFilter")?.value || "All";

    const selectedCategory =
        document.getElementById("categoryFilter")?.value || "All";

    const filteredRequests = maintenanceRequests.filter(request => {
        const requestCode = request.request_code || request.id;

        const matchesSearch = [
            requestCode,
            request.title,
            request.building_name,
            request.location,
            request.reporter_name
        ].some(value =>
            String(value || "").toLowerCase().includes(searchText)
        );

        return matchesSearch &&
            (selectedStatus === "All" ||
                String(request.status).toLowerCase() === selectedStatus) &&
            (selectedPriority === "All" ||
                String(request.priority).toLowerCase() === selectedPriority) &&
            (selectedCategory === "All" ||
                String(request.category).toLowerCase() === selectedCategory.toLowerCase());
    });

    if (!filteredRequests.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="request-empty">
                        <i data-lucide="inbox"></i>
                        <h4>No requests found</h4>
                        <p>There are no requests matching your search.</p>
                    </div>
                </td>
            </tr>
        `;

        refreshRequestIcons();
        return;
    }

    const role = String(currentUser()?.role || "").toLowerCase();

    tableBody.innerHTML = filteredRequests.map(request => {
        const requestCode = request.request_code || `REQ-${request.id}`;

        const canAssign = role === "admin" &&
            String(request.status).toLowerCase() === "pending" &&
            !request.assigned_to;

        const canUpdate = getAvailableStatusOptions(request).length > 0;

        return `
            <tr>
                <td>
                    <span class="request-id">
                        ${escapeRequestText(requestCode)}
                    </span>
                </td>

                <td>
                    <div class="request-problem">
                        ${escapeRequestText(request.title)}
                    </div>
                    <div class="request-location">
                        ${escapeRequestText(request.location)}
                    </div>
                </td>

                <td>${escapeRequestText(request.building_name || "-")}</td>
                <td>${escapeRequestText(request.category)}</td>

                <td>
                    <span class="request-priority ${getPriorityClass(request.priority)}">
                        ${escapeRequestText(displayPriority(request.priority))}
                    </span>
                </td>

                <td>${formatRequestDate(request.created_at)}</td>

                <td>
                    <span class="request-status ${getStatusClass(request.status)}">
                        ${escapeRequestText(displayStatus(request.status))}
                    </span>
                </td>

                <td>
                    <div class="request-actions">
                        <button type="button"
                            class="request-action-button"
                            data-action="view"
                            data-id="${Number(request.id)}"
                            title="View details">
                            <i data-lucide="eye"></i>
                        </button>

                        ${canUpdate ? `
                            <button type="button"
                                class="request-action-button"
                                data-action="update"
                                data-id="${Number(request.id)}"
                                title="Update status">
                                <i data-lucide="refresh-cw"></i>
                            </button>
                        ` : ""}

                        ${canAssign ? `
                            <button type="button"
                                class="request-action-button"
                                data-action="assign"
                                data-id="${Number(request.id)}"
                                title="Assign staff">
                                <i data-lucide="user-round"></i>
                            </button>
                        ` : ""}
                    </div>
                </td>
            </tr>
        `;
    }).join("");

    refreshRequestIcons();
}

/* =========================================
   MODALS
========================================= */

function openRequestModal() {
    if (!isAdminUser()) {
        showRequestMessage("Only administrators can create requests here.");
        return;
    }

    const form = document.getElementById("requestForm");
    const modal = document.getElementById("requestModal");

    if (!form || !modal) return;

    form.reset();
    modal.classList.add("show");
}

function closeRequestModal() {
    document.getElementById("requestModal")?.classList.remove("show");
}

function closeDetailsModal() {
    document.getElementById("detailsModal")?.classList.remove("show");
}

/* =========================================
   VALIDATE NEW REQUEST
========================================= */

function validateNewRequest(data) {
    if (!Number.isSafeInteger(data.building_id) || data.building_id <= 0) {
        return "Please select a valid building.";
    }

    if (!data.location) {
        return "Please enter the room or location.";
    }

    if (data.location.length > 150) {
        return "Room or location cannot exceed 150 characters.";
    }

    if (!REQUEST_CATEGORIES.includes(data.category)) {
        return "Please select a valid maintenance category.";
    }

    if (!REQUEST_PRIORITIES.includes(data.priority)) {
        return "Please select a valid priority.";
    }

    if (!data.title) {
        return "Please enter a problem title.";
    }

    if (data.title.length > 180) {
        return "Problem title cannot exceed 180 characters.";
    }

    if (!data.description) {
        return "Please describe the problem.";
    }

    if (data.description.length > 5000) {
        return "Description cannot exceed 5000 characters.";
    }

    return null;
}

/* =========================================
   CREATE REQUEST
========================================= */

async function saveNewRequest(event) {
    event.preventDefault();

    if (!isAdminUser()) {
        showRequestMessage("Only administrators can create requests here.");
        return;
    }

    const submitButton = document.getElementById("submitRequestButton");

    if (!submitButton || submitButton.disabled) return;

    const requestData = {
        building_id: Number(
            document.getElementById("requestBuilding").value
        ),
        location: document.getElementById("requestRoom").value.trim(),
        category: document.getElementById("requestCategory").value,
        priority: document.getElementById("requestPriority").value,
        title: document.getElementById("requestProblem").value.trim(),
        description: document.getElementById("requestDescription").value.trim()
    };

    const validationError = validateNewRequest(requestData);

    if (validationError) {
        showRequestMessage(validationError);
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        await requestApi("/maintenance-requests", {
            method: "POST",
            body: JSON.stringify(requestData)
        });

        closeRequestModal();
        document.getElementById("requestForm")?.reset();

        await loadMaintenanceRequests();

        showRequestMessage("Maintenance request saved successfully.");

    } catch (error) {
        console.error("Saving maintenance request failed:", error);
        showRequestMessage(error.message);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Request";
    }
}

/* =========================================
   VIEW REQUEST DETAILS
========================================= */

function viewRequestDetails(requestId) {
    const request = maintenanceRequests.find(item =>
        Number(item.id) === Number(requestId)
    );

    if (!request) {
        showRequestMessage("Request details could not be found.");
        return;
    }

    const details = [
        ["Request ID", request.request_code || `REQ-${request.id}`],
        ["Problem", request.title],
        ["Building", request.building_name],
        ["Room / Location", request.location],
        ["Category", request.category],
        ["Priority", displayPriority(request.priority)],
        ["Status", displayStatus(request.status)],
        ["Requester", request.reporter_name],
        ["Assigned Staff", request.assigned_staff_name || "Not assigned"],
        ["Date", formatRequestDate(request.created_at)],
        ["Description", request.description]
    ];

    const detailsContent = document.getElementById("requestDetailsContent");
    const detailsModal = document.getElementById("detailsModal");

    if (!detailsContent || !detailsModal) return;

    detailsContent.innerHTML = details.map(([label, value]) => `
        <div class="request-detail-row">
            <div class="request-detail-label">
                ${escapeRequestText(label)}
            </div>
            <div class="request-detail-value">
                ${escapeRequestText(value || "-")}
            </div>
        </div>
    `).join("");

    detailsModal.classList.add("show");
}

/* =========================================
   UPDATE REQUEST STATUS
========================================= */

async function updateRequestStatus(requestId) {
    const request = maintenanceRequests.find(item =>
        Number(item.id) === Number(requestId)
    );

    if (!request) return;

    const options = getAvailableStatusOptions(request);

    if (!options.length) {
        showRequestMessage("There are no available status changes.");
        return;
    }

    const choice = prompt(
        `Current status: ${displayStatus(request.status)}\n\n` +
        "Enter one of these statuses:\n" +
        options.map(item => item[1]).join(", ")
    );

    if (choice === null) return;

    const selected = options.find(item =>
        item[1].toLowerCase() === choice.trim().toLowerCase()
    );

    if (!selected) {
        showRequestMessage("Please choose one of the available status changes.");
        return;
    }

    try {
        await requestApi("/maintenance-requests/status", {
            method: "PUT",
            body: JSON.stringify({
                request_id: Number(request.id),
                status: selected[0]
            })
        });

        await loadMaintenanceRequests();

        showRequestMessage("Request status updated successfully.");

    } catch (error) {
        console.error("Updating request status failed:", error);
        showRequestMessage(error.message);
    }
}

/* =========================================
   ASSIGN MAINTENANCE STAFF
========================================= */

async function assignMaintenanceStaff(requestId) {
    if (!isAdminUser()) {
        showRequestMessage("Only administrators can assign staff.");
        return;
    }

    const request = maintenanceRequests.find(item =>
        Number(item.id) === Number(requestId)
    );

    if (!request) return;

    try {
        await loadAvailableStaff();

        if (!availableStaff.length) {
            showRequestMessage("There are no available maintenance staff.");
            return;
        }

        const staffOptions = availableStaff.map(member =>
            `${member.id}: ${member.full_name}`
        );

        const selectedStaff = prompt(
            "Enter the staff ID to assign:\n\n" + staffOptions.join("\n")
        );

        if (selectedStaff === null) return;

        const staffId = Number(selectedStaff.trim());

        const staffMember = availableStaff.find(member =>
            Number(member.id) === staffId
        );

        if (!staffMember) {
            showRequestMessage("Please enter a valid staff ID from the list.");
            return;
        }

        await requestApi("/maintenance-requests/assign", {
            method: "PUT",
            body: JSON.stringify({
                request_id: Number(request.id),
                staff_id: staffId
            })
        });

        await loadMaintenanceRequests();

        showRequestMessage(`Request assigned to ${staffMember.full_name}.`);

    } catch (error) {
        console.error("Assigning maintenance staff failed:", error);
        showRequestMessage(error.message);
    }
}

/* =========================================
   EVENT LISTENERS
========================================= */

function setupRequestEvents() {
    document.getElementById("addRequestButton")
        ?.addEventListener("click", openRequestModal);

    document.getElementById("closeRequestModal")
        ?.addEventListener("click", closeRequestModal);

    document.getElementById("cancelRequestButton")
        ?.addEventListener("click", closeRequestModal);

    document.getElementById("closeDetailsModal")
        ?.addEventListener("click", closeDetailsModal);

    document.getElementById("requestForm")
        ?.addEventListener("submit", saveNewRequest);

    document.getElementById("requestSearch")
        ?.addEventListener("input", renderRequestTable);

    document.getElementById("statusFilter")
        ?.addEventListener("change", renderRequestTable);

    document.getElementById("priorityFilter")
        ?.addEventListener("change", renderRequestTable);

    document.getElementById("categoryFilter")
        ?.addEventListener("change", renderRequestTable);

    document.getElementById("requestsTableBody")
        ?.addEventListener("click", event => {
            const button = event.target.closest("[data-action]");

            if (!button) return;

            const action = button.dataset.action;
            const requestId = Number(button.dataset.id);

            if (!Number.isSafeInteger(requestId) || requestId <= 0) {
                return;
            }

            if (action === "view") {
                viewRequestDetails(requestId);
            } else if (action === "update") {
                updateRequestStatus(requestId);
            } else if (action === "assign") {
                assignMaintenanceStaff(requestId);
            }
        });

    document.querySelectorAll(".request-modal").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                modal.classList.remove("show");
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            document.querySelectorAll(".request-modal.show")
                .forEach(modal => modal.classList.remove("show"));
        }
    });
}

/* =========================================
   INITIALIZE PAGE
========================================= */

async function initializeMaintenanceRequestsPage() {
    renderMaintenanceRequestsPage();

    const tasks = [
        loadMaintenanceRequests()
    ];

    if (isAdminUser()) {
        tasks.push(loadRequestBuildings());
    }

    const results = await Promise.allSettled(tasks);

    results.forEach(result => {
        if (result.status === "rejected") {
            console.error(
                "Maintenance page loading error:",
                result.reason
            );

            showRequestMessage(
                result.reason?.message ||
                "Some maintenance page data could not be loaded."
            );
        }
    });
}

initializeMaintenanceRequestsPage();
