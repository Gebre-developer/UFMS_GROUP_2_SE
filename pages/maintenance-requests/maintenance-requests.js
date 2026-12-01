
/* =========================================
   UFMS - MAINTENANCE REQUESTS
   Frontend demonstration using LocalStorage
========================================= */

const REQUEST_STORAGE_KEY = "ufms_maintenance_requests";

let maintenanceRequests = [];

/* =========================================
   1. SAMPLE MAINTENANCE REQUESTS
========================================= */

const sampleRequests = [
    {
        id: "MR-1001",
        problem: "Water leakage in laboratory",
        building: "Science Laboratory",
        room: "Room 204",
        category: "Plumbing",
        priority: "High",
        status: "Pending",
        requester: "Abebe Worku",
        assignedTo: "Not assigned",
        date: "2026-11-25",
        description: "Water is leaking from the ceiling near the laboratory equipment."
    },
    {
        id: "MR-1002",
        problem: "Broken classroom lights",
        building: "Engineering Building",
        room: "Room 302",
        category: "Electrical",
        priority: "Medium",
        status: "In Progress",
        requester: "Mekdes Alemayehu",
        assignedTo: "Dawit Kebede",
        date: "2026-11-26",
        description: "Several ceiling lights are not working in the classroom."
    },
    {
        id: "MR-1003",
        problem: "Damaged classroom chairs",
        building: "Computer Science Building",
        room: "Room 105",
        category: "Furniture",
        priority: "Low",
        status: "Completed",
        requester: "Samuel Bekele",
        assignedTo: "Tesfaye Tadesse",
        date: "2026-11-23",
        description: "Three student chairs need repair."
    },
    {
        id: "MR-1004",
        problem: "Internet connection problem",
        building: "Main Administration Building",
        room: "Office 12",
        category: "IT Equipment",
        priority: "Urgent",
        status: "Pending",
        requester: "Hana Bekele",
        assignedTo: "Not assigned",
        date: "2026-11-27",
        description: "The office network connection is unavailable."
    },
    {
        id: "MR-1005",
        problem: "Broken water tap",
        building: "Student Cafeteria",
        room: "Ground Floor",
        category: "Plumbing",
        priority: "Medium",
        status: "In Progress",
        requester: "Abel Getachew",
        assignedTo: "Kebede Alemu",
        date: "2026-11-28",
        description: "The water tap in the washing area is damaged."
    },
    {
        id: "MR-1006",
        problem: "Window glass damage",
        building: "University Library",
        room: "Reading Room",
        category: "Building Repair",
        priority: "High",
        status: "Pending",
        requester: "Rahel Tesfaye",
        assignedTo: "Not assigned",
        date: "2026-11-29",
        description: "One window glass is cracked and needs replacement."
    }
];


/* =========================================
   2. LOAD AND SAVE REQUESTS
========================================= */

function loadMaintenanceRequests() {
    try {
        const savedRequests = localStorage.getItem(REQUEST_STORAGE_KEY);

        if (savedRequests) {
            const parsedRequests = JSON.parse(savedRequests);

            maintenanceRequests = Array.isArray(parsedRequests)
                ? parsedRequests
                : [...sampleRequests];
        } else {
            maintenanceRequests = [...sampleRequests];
            saveMaintenanceRequests();
        }
    } catch (error) {
        console.error("Could not load maintenance requests:", error);
        maintenanceRequests = [...sampleRequests];
    }
}


function saveMaintenanceRequests() {
    try {
        localStorage.setItem(
            REQUEST_STORAGE_KEY,
            JSON.stringify(maintenanceRequests)
        );

        return true;
    } catch (error) {
        console.error("Could not save maintenance requests:", error);

        showRequestMessage(
            "Unable to save changes. Browser storage may be full."
        );

        return false;
    }
}


/* =========================================
   3. SAFE TEXT AND DATE HELPERS
========================================= */

function escapeRequestText(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}


function formatRequestDate(date) {
    if (!date) return "-";

    const dateParts = String(date).split("-");

    if (dateParts.length !== 3) {
        return escapeRequestText(date);
    }

    return `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
}


function getNextRequestId() {
    const highestNumber = maintenanceRequests.reduce((highest, request) => {
        const number = Number(String(request.id).replace("MR-", ""));

        return Number.isFinite(number)
            ? Math.max(highest, number)
            : highest;
    }, 1000);

    return `MR-${highestNumber + 1}`;
}


/* =========================================
   4. MAIN PAGE
========================================= */

function renderMaintenanceRequestsPage() {
    const pageContent = document.getElementById("page-content");

    if (!pageContent) {
        console.error("The #page-content element was not found.");
        return;
    }

    pageContent.innerHTML = `
        <div class="requests-page">

            <!-- Page heading -->
            <div class="requests-heading">

                <div>
                    <h2>Maintenance Requests</h2>
                    <p>
                        Monitor, organize and manage university
                        facility maintenance requests.
                    </p>
                </div>

                <button class="request-add-button" id="addRequestButton">
                    <i data-lucide="plus"></i>
                    New Request
                </button>

            </div>


            <!-- Statistics -->
            <div class="request-stats" id="requestStatistics"></div>


            <!-- Requests table -->
            <div class="requests-content">

                <div class="requests-content-header">
                    <h3>All Maintenance Requests</h3>
                    <p>Review and manage submitted facility problems.</p>
                </div>


                <!-- Search and filters -->
                <div class="requests-toolbar">

                    <div class="request-search">
                        <i data-lucide="search"></i>

                        <input
                            type="search"
                            id="requestSearch"
                            placeholder="Search by ID, problem or building..."
                        >
                    </div>


                    <select class="request-filter" id="statusFilter">
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Rejected">Rejected</option>
                    </select>


                    <select class="request-filter" id="priorityFilter">
                        <option value="All">All Priorities</option>
                        <option value="Urgent">Urgent</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>


                    <select class="request-filter" id="categoryFilter">
                        <option value="All">All Categories</option>
                        <option value="Plumbing">Plumbing</option>
                        <option value="Electrical">Electrical</option>
                        <option value="Furniture">Furniture</option>
                        <option value="Building Repair">Building Repair</option>
                        <option value="IT Equipment">IT Equipment</option>
                        <option value="Cleaning">Cleaning</option>
                        <option value="Other">Other</option>
                    </select>

                </div>


                <!-- Table -->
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


        <!-- Add request modal -->
        <div class="request-modal" id="requestModal">

            <div class="request-modal-box">

                <div class="request-modal-header">
                    <h3>New Maintenance Request</h3>

                    <button
                        type="button"
                        class="request-close"
                        id="closeRequestModal"
                        aria-label="Close"
                    >
                        &times;
                    </button>
                </div>


                <form class="request-form" id="requestForm">

                    <div class="request-form-grid">

                        <div class="request-form-group full-width">
                            <label for="requestProblem">
                                Problem Title *
                            </label>

                            <input
                                type="text"
                                id="requestProblem"
                                maxlength="100"
                                placeholder="Example: Broken classroom lights"
                                required
                            >
                        </div>


                        <div class="request-form-group">
                            <label for="requestBuilding">
                                Building *
                            </label>

                            <select id="requestBuilding" required>
                                <option value="">Select Building</option>
                                <option>Main Administration Building</option>
                                <option>Engineering Building</option>
                                <option>University Library</option>
                                <option>Computer Science Building</option>
                                <option>Student Cafeteria</option>
                                <option>Science Laboratory</option>
                            </select>
                        </div>


                        <div class="request-form-group">
                            <label for="requestRoom">
                                Room / Location *
                            </label>

                            <input
                                type="text"
                                id="requestRoom"
                                maxlength="60"
                                placeholder="Example: Room 204"
                                required
                            >
                        </div>


                        <div class="request-form-group">
                            <label for="requestCategory">
                                Category *
                            </label>

                            <select id="requestCategory" required>
                                <option value="">Select Category</option>
                                <option>Plumbing</option>
                                <option>Electrical</option>
                                <option>Furniture</option>
                                <option>Building Repair</option>
                                <option>IT Equipment</option>
                                <option>Cleaning</option>
                                <option>Other</option>
                            </select>
                        </div>


                        <div class="request-form-group">
                            <label for="requestPriority">
                                Priority *
                            </label>

                            <select id="requestPriority" required>
                                <option value="Low">Low</option>
                                <option value="Medium" selected>Medium</option>
                                <option value="High">High</option>
                                <option value="Urgent">Urgent</option>
                            </select>
                        </div>


                        <div class="request-form-group">
                            <label for="requesterName">
                                Requester Name *
                            </label>

                            <input
                                type="text"
                                id="requesterName"
                                maxlength="80"
                                placeholder="Enter full name"
                                required
                            >
                        </div>


                        <div class="request-form-group">
                            <label for="requestDate">
                                Request Date *
                            </label>

                            <input
                                type="date"
                                id="requestDate"
                                required
                            >
                        </div>


                        <div class="request-form-group full-width">
                            <label for="requestDescription">
                                Problem Description *
                            </label>

                            <textarea
                                id="requestDescription"
                                maxlength="1000"
                                placeholder="Explain the problem in detail..."
                                required
                            ></textarea>
                        </div>

                    </div>


                    <div class="request-form-footer">

                        <button
                            type="button"
                            class="request-cancel-button"
                            id="cancelRequestButton"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            class="request-save-button"
                        >
                            Submit Request
                        </button>

                    </div>

                </form>

            </div>

        </div>


        <!-- Request details modal -->
        <div class="request-modal" id="detailsModal">

            <div class="request-modal-box">

                <div class="request-modal-header">
                    <h3>Request Details</h3>

                    <button
                        type="button"
                        class="request-close"
                        id="closeDetailsModal"
                        aria-label="Close"
                    >
                        &times;
                    </button>
                </div>

                <div class="request-details" id="requestDetailsContent"></div>

            </div>

        </div>


        <!-- Feedback message -->
        <div class="request-message" id="requestMessage"></div>
    `;

    renderRequestStatistics();
    renderRequestTable();
    setupRequestEvents();
    refreshRequestIcons();
}


/* =========================================
   5. REFRESH ICONS
========================================= */

function refreshRequestIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}


/* =========================================
   6. STATISTICS
========================================= */

function renderRequestStatistics() {
    const statistics = document.getElementById("requestStatistics");

    if (!statistics) return;

    const total = maintenanceRequests.length;

    const pending = maintenanceRequests.filter(
        request => request.status === "Pending"
    ).length;

    const progress = maintenanceRequests.filter(
        request => request.status === "In Progress"
    ).length;

    const completed = maintenanceRequests.filter(
        request => request.status === "Completed"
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
            <p>In Progress</p>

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
   7. STATUS AND PRIORITY CLASSES
========================================= */

function getStatusClass(status) {
    const classes = {
        "Pending": "status-pending",
        "In Progress": "status-progress",
        "Completed": "status-completed",
        "Rejected": "status-rejected"
    };

    return classes[status] || "status-pending";
}


function getPriorityClass(priority) {
    const classes = {
        "Low": "priority-low",
        "Medium": "priority-medium",
        "High": "priority-high",
        "Urgent": "priority-urgent"
    };

    return classes[priority] || "priority-medium";
}


/* =========================================
   8. RENDER REQUEST TABLE
========================================= */

function renderRequestTable() {
    const tableBody = document.getElementById("requestsTableBody");

    if (!tableBody) return;

    const searchText = document.getElementById("requestSearch")
        .value.trim().toLowerCase();

    const selectedStatus = document.getElementById("statusFilter").value;
    const selectedPriority = document.getElementById("priorityFilter").value;
    const selectedCategory = document.getElementById("categoryFilter").value;


    const filteredRequests = maintenanceRequests.filter(request => {

        const matchesSearch = [
            request.id,
            request.problem,
            request.building,
            request.requester
        ].some(value =>
            String(value || "").toLowerCase().includes(searchText)
        );

        const matchesStatus =
            selectedStatus === "All" ||
            request.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "All" ||
            request.priority === selectedPriority;

        const matchesCategory =
            selectedCategory === "All" ||
            request.category === selectedCategory;

        return matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesCategory;
    });


    if (filteredRequests.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="request-empty">
                        <i data-lucide="inbox"></i>
                        <h4>No requests found</h4>
                        <p>Try changing your search or filters.</p>
                    </div>
                </td>
            </tr>
        `;

        refreshRequestIcons();
        return;
    }


    tableBody.innerHTML = filteredRequests.map(request => `

        <tr>

            <td>
                <span class="request-id">
                    ${escapeRequestText(request.id)}
                </span>
            </td>

            <td>
                <div class="request-problem">
                    ${escapeRequestText(request.problem)}
                </div>

                <div class="request-location">
                    ${escapeRequestText(request.room)}
                </div>
            </td>

            <td>
                ${escapeRequestText(request.building)}
            </td>

            <td>
                ${escapeRequestText(request.category)}
            </td>

            <td>
                <span class="request-priority ${getPriorityClass(request.priority)}">
                    ${escapeRequestText(request.priority)}
                </span>
            </td>

            <td>
                ${formatRequestDate(request.date)}
            </td>

            <td>
                <span class="request-status ${getStatusClass(request.status)}">
                    ${escapeRequestText(request.status)}
                </span>
            </td>

            <td>
                <div class="request-actions">

                    <button
                        type="button"
                        class="request-action-button"
                        data-action="view"
                        data-id="${escapeRequestText(request.id)}"
                        title="View details"
                        aria-label="View request details"
                    >
                        <i data-lucide="eye"></i>
                    </button>

                    <button
                        type="button"
                        class="request-action-button"
                        data-action="update"
                        data-id="${escapeRequestText(request.id)}"
                        title="Update status"
                        aria-label="Update request status"
                    >
                        <i data-lucide="refresh-cw"></i>
                    </button>

                    <button
                        type="button"
                        class="request-action-button"
                        data-action="assign"
                        data-id="${escapeRequestText(request.id)}"
                        title="Assign staff"
                        aria-label="Assign maintenance staff"
                    >
                        <i data-lucide="user-round"></i>
                    </button>

                </div>
            </td>

        </tr>

    `).join("");

    refreshRequestIcons();
}


/* =========================================
   9. OPEN AND CLOSE MODALS
========================================= */

function openRequestModal() {
    const modal = document.getElementById("requestModal");

    document.getElementById("requestForm").reset();

    document.getElementById("requestDate").value =
        new Date().toLocaleDateString("en-CA");

    modal.classList.add("show");
}


function closeRequestModal() {
    document.getElementById("requestModal").classList.remove("show");
}


function closeDetailsModal() {
    document.getElementById("detailsModal").classList.remove("show");
}


/* =========================================
   10. ADD NEW REQUEST
========================================= */

function saveNewRequest(event) {
    event.preventDefault();

    const newRequest = {
        id: getNextRequestId(),

        problem: document.getElementById("requestProblem").value.trim(),

        building: document.getElementById("requestBuilding").value,

        room: document.getElementById("requestRoom").value.trim(),

        category: document.getElementById("requestCategory").value,

        priority: document.getElementById("requestPriority").value,

        status: "Pending",

        requester: document.getElementById("requesterName").value.trim(),

        assignedTo: "Not assigned",

        date: document.getElementById("requestDate").value,

        description: document.getElementById("requestDescription").value.trim()
    };


    if (Object.values(newRequest).some(value => !String(value).trim())) {
        showRequestMessage("Please complete all required fields.");
        return;
    }


    maintenanceRequests.unshift(newRequest);

    if (!saveMaintenanceRequests()) {
        maintenanceRequests.shift();
        return;
    }

    closeRequestModal();

    renderRequestStatistics();
    renderRequestTable();

    showRequestMessage("Maintenance request added successfully.");
}


/* =========================================
   11. VIEW REQUEST DETAILS
========================================= */

function viewRequestDetails(requestId) {
    const request = maintenanceRequests.find(
        item => item.id === requestId
    );

    if (!request) return;

    const detailsContent = document.getElementById("requestDetailsContent");

    detailsContent.innerHTML = `

        <div class="request-detail-row">
            <div class="request-detail-label">Request ID</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.id)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Problem</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.problem)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Building</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.building)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Room</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.room)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Category</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.category)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Priority</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.priority)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Status</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.status)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Requester</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.requester)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Assigned Staff</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.assignedTo)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Date</div>
            <div class="request-detail-value">
                ${formatRequestDate(request.date)}
            </div>
        </div>

        <div class="request-detail-row">
            <div class="request-detail-label">Description</div>
            <div class="request-detail-value">
                ${escapeRequestText(request.description)}
            </div>
        </div>

    `;

    document.getElementById("detailsModal").classList.add("show");
}


/* =========================================
   12. UPDATE REQUEST STATUS
========================================= */

function updateRequestStatus(requestId) {
    const request = maintenanceRequests.find(
        item => item.id === requestId
    );

    if (!request) return;

    const availableStatuses = [
        "Pending",
        "In Progress",
        "Completed",
        "Rejected"
    ];

    const newStatus = prompt(
        `Current status: ${request.status}\n\nEnter a new status:\nPending, In Progress, Completed, Rejected`
    );

    if (newStatus === null) return;

    const selectedStatus = availableStatuses.find(
        status => status.toLowerCase() === newStatus.trim().toLowerCase()
    );

    if (!selectedStatus) {
        showRequestMessage("Please enter a valid status.");
        return;
    }

    const oldStatus = request.status;
    request.status = selectedStatus;

    if (!saveMaintenanceRequests()) {
        request.status = oldStatus;
        return;
    }

    renderRequestStatistics();
    renderRequestTable();

    showRequestMessage("Request status updated successfully.");
}


/* =========================================
   13. ASSIGN MAINTENANCE STAFF
========================================= */

function assignMaintenanceStaff(requestId) {
    const request = maintenanceRequests.find(
        item => item.id === requestId
    );

    if (!request) return;

    const staffName = prompt(
        "Enter the name of the maintenance staff member:",
        request.assignedTo === "Not assigned"
            ? ""
            : request.assignedTo
    );

    if (staffName === null) return;

    const cleanName = staffName.trim();

    if (!cleanName) {
        showRequestMessage("Please enter a staff member's name.");
        return;
    }

    const oldStaffName = request.assignedTo;
    const oldStatus = request.status;

    request.assignedTo = cleanName;

    if (request.status === "Pending") {
        request.status = "In Progress";
    }

    if (!saveMaintenanceRequests()) {
        request.assignedTo = oldStaffName;
        request.status = oldStatus;
        return;
    }

    renderRequestStatistics();
    renderRequestTable();

    showRequestMessage("Maintenance staff assigned successfully.");
}


/* =========================================
   14. FEEDBACK MESSAGE
========================================= */

function showRequestMessage(message) {
    const messageBox = document.getElementById("requestMessage");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.classList.add("show");

    if (window.requestMessageTimer) {
        clearTimeout(window.requestMessageTimer);
    }

    window.requestMessageTimer = setTimeout(() => {
        messageBox.classList.remove("show");
    }, 3000);
}


/* =========================================
   15. SETUP PAGE EVENTS
========================================= */

function setupRequestEvents() {

    document.getElementById("addRequestButton")
        .addEventListener("click", openRequestModal);


    document.getElementById("closeRequestModal")
        .addEventListener("click", closeRequestModal);


    document.getElementById("cancelRequestButton")
        .addEventListener("click", closeRequestModal);


    document.getElementById("closeDetailsModal")
        .addEventListener("click", closeDetailsModal);


    document.getElementById("requestForm")
        .addEventListener("submit", saveNewRequest);


    document.getElementById("requestSearch")
        .addEventListener("input", renderRequestTable);


    document.getElementById("statusFilter")
        .addEventListener("change", renderRequestTable);


    document.getElementById("priorityFilter")
        .addEventListener("change", renderRequestTable);


    document.getElementById("categoryFilter")
        .addEventListener("change", renderRequestTable);


    // Handle table action buttons.
    document.getElementById("requestsTableBody")
        .addEventListener("click", event => {

            const actionButton = event.target.closest("[data-action]");

            if (!actionButton) return;

            const action = actionButton.dataset.action;
            const requestId = actionButton.dataset.id;

            if (action === "view") {
                viewRequestDetails(requestId);
            }

            if (action === "update") {
                updateRequestStatus(requestId);
            }

            if (action === "assign") {
                assignMaintenanceStaff(requestId);
            }

        });


    // Close modals when clicking outside the modal box.
    document.querySelectorAll(".request-modal").forEach(modal => {

        modal.addEventListener("click", event => {

            if (event.target === modal) {
                modal.classList.remove("show");
            }

        });

    });


    // Close an open modal using Escape.
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            document.querySelectorAll(".request-modal.show")
                .forEach(modal => modal.classList.remove("show"));
        }

    });

}


/* =========================================
   16. START THE PAGE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    loadMaintenanceRequests();

    renderMaintenanceRequestsPage();

});
