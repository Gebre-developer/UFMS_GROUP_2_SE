
/* ==========================================
   UFMS - ASSIGN MAINTENANCE TASKS
   Frontend API Integration
========================================== */


/*
==========================================
1. GLOBAL DATA
==========================================
*/

// Store maintenance staff retrieved from the backend.
let maintenanceStaff = [];

// Store requests that have not been assigned.
let availableRequests = [];

// Store requests that already have assigned staff.
let assignedTasks = [];

// Backend base URL.
const ASSIGN_API_URL = AUTH_CONFIG.apiBaseUrl;


/*
==========================================
2. BACKEND API REQUEST
==========================================
*/

async function assignmentApiRequest(endpoint, options = {}) {

    const response = await fetch(
        `${ASSIGN_API_URL}${endpoint}`,
        {
            ...options,

            credentials: "include",

            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        }
    );

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.success !== true) {

        throw new Error(
            result.message || "The request could not be completed."
        );
    }

    return result;
}


/*
==========================================
3. CHECK ADMINISTRATOR ACCESS
==========================================
*/

async function checkAssignmentAccess() {

    let user = getCurrentUser();

    // Verify the session if the user is not already available.
    if (!user) {
        user = await checkAuthSession();
    }

    // Redirect users who are not logged in.
    if (!user) {

        window.location.href = "../login/login.html";

        return false;
    }

    // Only administrators can assign tasks.
    if (user.role !== "admin") {

        alert("Only administrators can access this page.");

        window.location.href = "../dashboard/dashboard.html";

        return false;
    }

    return true;
}


/*
==========================================
4. LOAD DATA FROM PHP BACKEND
==========================================
*/

async function loadAssignmentData() {

    // Request maintenance requests and staff together.
    const [requestResult, staffResult] = await Promise.all([

        assignmentApiRequest("/api/maintenance-requests"),

        assignmentApiRequest("/api/maintenance-staff")

    ]);


    // Extract records from the API response.
    const requests = requestResult.data?.requests || [];

    const staff = staffResult.data?.staff || [];


    // Keep pending requests that have not been assigned.
    availableRequests = requests.filter(request =>

        request.status === "pending" &&
        request.assigned_to == null

    );


    // Keep staff members whose accounts are active
    // and whose maintenance availability is available.
    maintenanceStaff = staff.filter(member =>

        member.availability === "available" &&
        member.account_status === "active"

    );


    // Keep requests that already have assigned staff.
    assignedTasks = requests.filter(request =>

        request.assigned_to != null

    );
}


/*
==========================================
5. RENDER ASSIGNMENT PAGE
==========================================
*/

function renderAssignmentPage() {

    // Use the content area created by layout.js.
    const pageContent = document.querySelector("#page-content");

    if (!pageContent) {

        console.error("The page-content element was not found.");

        return;
    }


    pageContent.innerHTML = `

        <div class="assign-container">


            <!-- PAGE INTRODUCTION -->

            <div class="assign-page-header">

                <div>

                    <h2>Assign Maintenance Tasks</h2>

                    <p>
                        Assign maintenance requests to available
                        maintenance staff and monitor their progress.
                    </p>

                </div>

                <button
                    type="button"
                    id="refreshAssignments"
                    class="btn btn-secondary"
                >
                    <i data-lucide="refresh-cw"></i>
                    Refresh
                </button>

            </div>


            <!-- MESSAGE AREA -->

            <div id="assignmentMessage"></div>


            <!-- TASK STATISTICS -->

            <section class="task-stats">

                <div class="task-stat-card">

                    <div class="task-stat-icon">
                        <i data-lucide="clipboard-list"></i>
                    </div>

                    <div>
                        <p>Assigned Tasks</p>
                        <h3>${assignedTasks.length}</h3>
                    </div>

                </div>


                <div class="task-stat-card">

                    <div class="task-stat-icon">
                        <i data-lucide="clock"></i>
                    </div>

                    <div>
                        <p>Pending Requests</p>
                        <h3>${availableRequests.length}</h3>
                    </div>

                </div>


                <div class="task-stat-card">

                    <div class="task-stat-icon">
                        <i data-lucide="users"></i>
                    </div>

                    <div>
                        <p>Available Staff</p>
                        <h3>${maintenanceStaff.length}</h3>
                    </div>

                </div>

            </section>


            <!-- ASSIGNMENT FORM -->

            <section class="assign-card">

                <div class="assign-card-header">

                    <div>
                        <h3>Assign New Task</h3>

                        <p>
                            Select a maintenance request and
                            the staff member responsible for it.
                        </p>
                    </div>

                </div>


                <form id="assignmentForm" class="assign-form">

                    <div class="form-group">

                        <label for="requestSelect">
                            Maintenance Request
                        </label>

                        <select
                            id="requestSelect"
                            class="form-control"
                            required
                        >

                            <option value="">
                                Select a pending request
                            </option>

                            ${availableRequests.map(request => `

                                <option value="${escapeHTML(request.id)}">

                                    ${escapeHTML(request.request_code)}
                                    - ${escapeHTML(request.title)}

                                </option>

                            `).join("")}

                        </select>

                        ${availableRequests.length === 0
            ? `<small>No pending unassigned requests available.</small>`
            : ""
        }

                    </div>


                    <div class="form-group">

                        <label for="staffSelect">
                            Maintenance Staff
                        </label>

                        <select
                            id="staffSelect"
                            class="form-control"
                            required
                        >

                            <option value="">
                                Select available staff
                            </option>

                            ${maintenanceStaff.map(staff => `

                                <option value="${escapeHTML(staff.id)}">

                                    ${escapeHTML(staff.full_name)}
                                    - ${escapeHTML(
            staff.position ||
            staff.department ||
            "Maintenance"
        )}

                                </option>

                            `).join("")}

                        </select>

                        ${maintenanceStaff.length === 0
            ? `<small>No active available staff members found.</small>`
            : ""
        }

                    </div>


                    <div class="assign-form-actions">

                        <button
                            type="submit"
                            id="assignButton"
                            class="btn btn-primary"
                            ${availableRequests.length === 0 ||
            maintenanceStaff.length === 0
            ? "disabled"
            : ""
        }
                        >
                            <i data-lucide="user-check"></i>
                            Assign Task
                        </button>

                    </div>

                </form>

            </section>


            <!-- ASSIGNED TASKS -->

            <section class="assign-card">

                <div class="assign-card-header">

                    <div>
                        <h3>Assigned Maintenance Tasks</h3>

                        <p>
                            View and search maintenance tasks
                            that have already been assigned.
                        </p>
                    </div>

                </div>


                <!-- SEARCH AND FILTER -->

                <div class="task-toolbar">

                    <input
                        type="search"
                        id="taskSearch"
                        placeholder="Search by request, title or staff..."
                        aria-label="Search assigned tasks"
                    >


                    <select
                        id="taskFilter"
                        aria-label="Filter tasks by status"
                    >

                        <option value="all">All Statuses</option>

                        <option value="approved">Approved</option>

                        <option value="in_progress">In Progress</option>

                        <option value="completed">Completed</option>

                        <option value="rejected">Rejected</option>

                    </select>

                </div>


                <!-- TASK TABLE -->

                <div class="task-table-wrapper">

                    <table class="task-table">

                        <thead>

                            <tr>

                                <th>Request</th>

                                <th>Assigned Staff</th>

                                <th>Priority</th>

                                <th>Status</th>

                            </tr>

                        </thead>


                        <tbody id="taskTableBody">

                            ${renderAssignedTasks()}

                        </tbody>

                    </table>

                </div>

            </section>

        </div>

    `;


    // Attach event listeners after creating the page.
    attachAssignmentEvents();


    // Render Lucide icons if the library is available.
    if (window.lucide) {
        window.lucide.createIcons();
    }
}


/*
==========================================
6. DISPLAY ASSIGNED TASKS
==========================================
*/

function renderAssignedTasks() {

    if (assignedTasks.length === 0) {

        return `

            <tr>

                <td colspan="4" class="task-empty">

                    <i data-lucide="clipboard-x"></i>

                    <p>No assigned maintenance tasks found.</p>

                </td>

            </tr>

        `;
    }


    return assignedTasks.map(task => `

        <tr>

            <td>

                <strong>
                    ${escapeHTML(task.request_code)}
                </strong>

                <br>

                <span>
                    ${escapeHTML(task.title)}
                </span>

            </td>


            <td>

                ${escapeHTML(
        task.assigned_staff_name || "Staff not found"
    )}

            </td>


            <td>

                <span class="task-priority ${getPriorityClass(task.priority)}">

                    ${escapeHTML(task.priority)}

                </span>

            </td>


            <td>

                <span class="task-status ${getTaskStatusClass(task.status)}">

                    ${escapeHTML(formatTaskStatus(task.status))}

                </span>

            </td>

        </tr>

    `).join("");
}


/*
==========================================
7. ATTACH EVENT LISTENERS
==========================================
*/

function attachAssignmentEvents() {

    const assignmentForm =
        document.getElementById("assignmentForm");

    const refreshButton =
        document.getElementById("refreshAssignments");

    const searchInput =
        document.getElementById("taskSearch");

    const filterSelect =
        document.getElementById("taskFilter");


    if (assignmentForm) {

        assignmentForm.addEventListener(
            "submit",
            handleAssignment
        );

    }


    if (refreshButton) {

        refreshButton.addEventListener(
            "click",
            refreshAssignmentData
        );

    }


    if (searchInput) {

        searchInput.addEventListener(
            "input",
            displayTasks
        );

    }


    if (filterSelect) {

        filterSelect.addEventListener(
            "change",
            displayTasks
        );

    }

}


/*
==========================================
8. ASSIGN TASK TO STAFF
==========================================
*/

async function handleAssignment(event) {

    event.preventDefault();


    const requestSelect =
        document.getElementById("requestSelect");

    const staffSelect =
        document.getElementById("staffSelect");

    const assignButton =
        document.getElementById("assignButton");


    const requestId = Number(requestSelect.value);

    const staffId = Number(staffSelect.value);


    // Validate selections.
    if (!requestId || !staffId) {

        showAssignmentMessage(
            "Please select a maintenance request and a staff member.",
            "error"
        );

        return;
    }


    assignButton.disabled = true;

    assignButton.textContent = "Assigning...";


    try {

        // Send assignment details to the PHP API.
        const result = await assignmentApiRequest(
            "/api/maintenance-requests/assign",
            {
                method: "PUT",

                body: JSON.stringify({

                    request_id: requestId,

                    staff_id: staffId

                })
            }
        );


        // Reload the latest database information.
        await loadAssignmentData();


        // Update the displayed page.
        renderAssignmentPage();


        // Show successful assignment message.
        showAssignmentMessage(
            result.message || "Task assigned successfully.",
            "success"
        );


    } catch (error) {

        console.error("Assignment error:", error);

        showAssignmentMessage(
            error.message || "Unable to assign the maintenance task.",
            "error"
        );


        // Restore the assignment button.
        assignButton.disabled = false;

        assignButton.textContent = "Assign Task";

    }

}


/*
==========================================
9. REFRESH ASSIGNMENT INFORMATION
==========================================
*/

async function refreshAssignmentData() {

    const refreshButton =
        document.getElementById("refreshAssignments");


    if (refreshButton) {

        refreshButton.disabled = true;

        refreshButton.textContent = "Refreshing...";

    }


    try {

        // Get the latest data from the backend.
        await loadAssignmentData();


        // Re-render the page.
        renderAssignmentPage();


        showAssignmentMessage(
            "Assignment information updated successfully.",
            "success"
        );


    } catch (error) {

        console.error("Refresh error:", error);

        showAssignmentMessage(
            error.message || "Unable to refresh assignment information.",
            "error"
        );


        if (refreshButton) {

            refreshButton.disabled = false;

            refreshButton.textContent = "Refresh";

        }

    }

}


/*
==========================================
10. SEARCH AND FILTER TASKS
==========================================
*/

function displayTasks() {

    const tableBody =
        document.getElementById("taskTableBody");

    if (!tableBody) return;


    const searchInput =
        document.getElementById("taskSearch");

    const filterSelect =
        document.getElementById("taskFilter");


    const searchText =
        searchInput.value.toLowerCase().trim();

    const selectedStatus =
        filterSelect.value;


    const filteredTasks = assignedTasks.filter(task => {

        const requestCode =
            String(task.request_code || "").toLowerCase();

        const requestTitle =
            String(task.title || "").toLowerCase();

        const staffName =
            String(task.assigned_staff_name || "").toLowerCase();


        const matchesSearch =

            requestCode.includes(searchText) ||

            requestTitle.includes(searchText) ||

            staffName.includes(searchText);


        const matchesStatus =

            selectedStatus === "all" ||

            task.status === selectedStatus;


        return matchesSearch && matchesStatus;

    });


    if (filteredTasks.length === 0) {

        tableBody.innerHTML = `

            <tr>

                <td colspan="4" class="task-empty">

                    No matching maintenance tasks found.

                </td>

            </tr>

        `;

        return;
    }


    tableBody.innerHTML = filteredTasks.map(task => `

        <tr>

            <td>

                <strong>
                    ${escapeHTML(task.request_code)}
                </strong>

                <br>

                ${escapeHTML(task.title)}

            </td>


            <td>

                ${escapeHTML(
        task.assigned_staff_name || "Staff not found"
    )}

            </td>


            <td>

                <span class="task-priority ${getPriorityClass(task.priority)}">

                    ${escapeHTML(task.priority)}

                </span>

            </td>


            <td>

                <span class="task-status ${getTaskStatusClass(task.status)}">

                    ${escapeHTML(formatTaskStatus(task.status))}

                </span>

            </td>

        </tr>

    `).join("");

}


/*
==========================================
11. FORMAT TASK STATUS
==========================================
*/

function formatTaskStatus(status) {

    const statusNames = {

        pending: "Pending",

        approved: "Approved",

        in_progress: "In Progress",

        completed: "Completed",

        rejected: "Rejected"

    };


    return statusNames[status] || status;

}


/*
==========================================
12. GET STATUS CSS CLASS
==========================================
*/

function getTaskStatusClass(status) {

    const statusClasses = {

        pending: "pending",

        approved: "assigned",

        in_progress: "progress",

        completed: "completed",

        rejected: "rejected"

    };


    return statusClasses[status] || "";

}


/*
==========================================
13. GET PRIORITY CSS CLASS
==========================================
*/

function getPriorityClass(priority) {

    const allowedPriorities = [

        "low",

        "medium",

        "high",

        "urgent"

    ];


    const value = String(priority || "").toLowerCase();


    return allowedPriorities.includes(value)
        ? value
        : "medium";

}


/*
==========================================
14. DISPLAY MESSAGES
==========================================
*/

function showAssignmentMessage(message, type = "success") {

    const messageBox =
        document.getElementById("assignmentMessage");


    if (!messageBox) {

        alert(message);

        return;
    }


    messageBox.innerHTML = "";


    const messageElement =
        document.createElement("div");


    messageElement.className =
        `task-message ${type}`;


    messageElement.textContent = message;


    messageBox.appendChild(messageElement);

}


/*
==========================================
15. ESCAPE HTML DATA
==========================================
*/

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#039;"

        };


        return entities[character];

    });

}


/*
==========================================
16. INITIALIZE ASSIGN TASKS PAGE
==========================================
*/

async function initializeAssignTasks() {

    try {

        // Step 1: Verify administrator access.
        const allowed = await checkAssignmentAccess();

        if (!allowed) return;


        // Step 2: Retrieve information from the backend.
        await loadAssignmentData();


        // Step 3: Display the assignment page.
        renderAssignmentPage();


    } catch (error) {

        console.error(
            "Assign Tasks initialization error:",
            error
        );


        const pageContent =
            document.querySelector("#page-content");


        if (pageContent) {

            pageContent.innerHTML = `

                <div class="task-message error">

                    <h3>Unable to Load Assign Tasks</h3>

                    <p>
                        ${escapeHTML(error.message)}
                    </p>

                    <button
                        type="button"
                        onclick="initializeAssignTasks()"
                    >
                        Try Again
                    </button>

                </div>

            `;

        }

    }

}


/*
==========================================
17. START PAGE
==========================================
*/

// page-loader.js creates the shared layout first.
// This script is dynamically loaded afterward,
// so we initialize directly instead of using
// the DOMContentLoaded event.

initializeAssignTasks();
