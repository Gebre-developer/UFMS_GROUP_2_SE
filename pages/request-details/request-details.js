
// =====================================
// UFMS - REQUEST DETAILS PAGE
// Connected to PHP API and Neon Database
// =====================================

const REQUEST_DETAILS_API = `${AUTH_CONFIG.apiBaseUrl}/api`;

let currentRequest = null;
let currentHistory = [];


// =====================================
// 1. API REQUEST HELPER
// =====================================

async function requestDetailsApi(endpoint, options = {}) {
    const response = await fetch(`${REQUEST_DETAILS_API}${endpoint}`, {
        credentials: "include",
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to complete the request.");
    }

    return result;
}


// =====================================
// 2. GET REQUEST ID FROM URL
// =====================================

function getRequestIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id");
}


// =====================================
// 3. FORMAT BACKEND VALUES
// =====================================

function formatStatus(status) {
    const statuses = {
        pending: "Pending",
        approved: "Approved",
        in_progress: "In Progress",
        completed: "Completed",
        rejected: "Rejected"
    };

    return statuses[String(status || "").toLowerCase()] || status || "Pending";
}


function formatPriority(priority) {
    const value = String(priority || "medium").toLowerCase();

    return value.charAt(0).toUpperCase() + value.slice(1);
}


function getStatusClass(status) {
    const value = String(status || "").toLowerCase();

    if (value === "completed") {
        return "status-completed";
    }

    if (value === "rejected") {
        return "status-rejected";
    }

    if (value === "in_progress" || value === "approved") {
        return "status-progress";
    }

    return "status-pending";
}


function formatDate(dateValue) {
    if (!dateValue) {
        return "Not provided";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not provided";
    }

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}


// Format history date and time.
function formatDateTime(dateValue) {
    if (!dateValue) {
        return "Date not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Date not available";
    }

    return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// Safely display values received from the backend.
function escapeDetailsHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


// =====================================
// 4. VALID STATUS TRANSITIONS
// =====================================

function getAvailableStatusOptions(request) {
    const loggedInUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    const role = String(loggedInUser?.role || "").toLowerCase();
    const status = String(request.status || "").toLowerCase();

    const adminTransitions = {
        pending: [
            { value: "rejected", label: "Rejected" }
        ],

        approved: [
            { value: "in_progress", label: "In Progress" },
            { value: "rejected", label: "Rejected" }
        ],

        in_progress: [
            { value: "completed", label: "Completed" },
            { value: "rejected", label: "Rejected" }
        ]
    };

    const staffTransitions = {
        approved: [
            { value: "in_progress", label: "In Progress" }
        ],

        in_progress: [
            { value: "completed", label: "Completed" }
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


// =====================================
// 5. LOAD REQUEST DETAILS AND HISTORY
// =====================================

async function loadRequestDetails() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area was not found.");
        return;
    }

    const requestId = getRequestIdFromUrl();

    if (!requestId) {
        showRequestError("No request ID was provided in the URL.");
        return;
    }

    mainContent.innerHTML = `
        <div class="details-card">
            <p>Loading maintenance request details...</p>
        </div>
    `;

    try {
        /*
         * Get one request and its progress history
         * directly from the backend.
         */
        const result = await requestDetailsApi(
            `/maintenance-requests/details?id=${encodeURIComponent(requestId)}`
        );

        currentRequest = result.data?.request || null;

        currentHistory = Array.isArray(result.data?.history)
            ? result.data.history
            : [];

        if (!currentRequest) {
            showRequestError(
                "The requested maintenance record was not found or you do not have permission to view it."
            );

            return;
        }

        displayRequest(currentRequest);

    } catch (error) {
        console.error("Request details error:", error);

        showRequestError(
            error.message || "Unable to load request details."
        );
    }
}


// =====================================
// 6. DISPLAY ERROR
// =====================================

function showRequestError(message) {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) return;

    mainContent.innerHTML = `
        <section class="details-card">
            <h3>Unable to Load Request</h3>

            <p>${escapeDetailsHTML(message)}</p>
        </section>
    `;
}


// =====================================
// 7. RENDER REAL PROGRESS HISTORY
// =====================================

function renderProgressHistory(history) {
    if (!Array.isArray(history) || history.length === 0) {
        return `
            <p class="history-empty">
                No progress history has been recorded yet.
            </p>
        `;
    }

    return history.map(event => {
        const eventType = String(event.event_type || "").toLowerCase();

        let title = "Request Updated";

        if (eventType === "submitted") {
            title = "Request Submitted";
        } else if (eventType === "assigned") {
            title = "Request Assigned";
        } else if (eventType === "status_changed") {
            title = `Status Changed: ${formatStatus(event.new_status)}`;
        }

        const description = event.description ||
            "No additional information provided.";

        const actor =
            event.actor_name ||
            event.actor_full_name ||
            event.full_name ||
            "System";

        return `
            <div class="timeline-item">

                <span class="timeline-dot"></span>

                <strong>
                    ${escapeDetailsHTML(title)}
                </strong>

                <p>
                    ${escapeDetailsHTML(description)}
                </p>

                <small>
                    ${escapeDetailsHTML(formatDateTime(event.created_at))}
                </small>

                <small class="history-actor">
                    By: ${escapeDetailsHTML(actor)}
                </small>

            </div>
        `;
    }).join("");
}


// =====================================
// 8. DISPLAY REQUEST INFORMATION
// =====================================

function displayRequest(request) {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) return;

    const requestCode = request.request_code || request.id;
    const status = formatStatus(request.status);
    const priority = formatPriority(request.priority);

    const building =
        request.building_name ||
        request.building ||
        "Not provided";

    const reporter =
        request.reporter_name ||
        request.full_name ||
        request.reporter ||
        "Not provided";

    const email =
        request.reporter_email ||
        request.email ||
        "Not provided";

    const staff =
        request.staff_name ||
        request.assigned_staff_name ||
        request.assigned_to_name ||
        "Not assigned";

    const staffRole =
        request.staff_role ||
        request.assigned_staff_role ||
        "Maintenance Staff";

    const submitted = formatDate(request.created_at);

    const loggedInUser = typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;

    const userRole = String(loggedInUser?.role || "").toLowerCase();

    const canUpdateStatus = ["admin", "staff"].includes(userRole);

    const statusOptions = getAvailableStatusOptions(request);

    const optionsHTML = statusOptions.map(option => `
        <option value="${option.value}">
            ${escapeDetailsHTML(option.label)}
        </option>
    `).join("");

    const statusSection = canUpdateStatus ? `
        <section class="details-card">

            <h3>Update Request</h3>

            ${statusOptions.length ? `
                <div class="form-group">

                    <label for="newStatus">
                        Change Status
                    </label>

                    <select class="form-control" id="newStatus">

                        <option value="">
                            Select New Status
                        </option>

                        ${optionsHTML}

                    </select>

                </div>

                <div class="details-actions">

                    <button class="btn btn-primary" id="updateStatus">
                        Update Status
                    </button>

                </div>
            ` : `
                <p>
                    No further status changes are available for this request.
                </p>
            `}

            <p id="updateMessage" class="update-message"></p>

        </section>
    ` : "";

    mainContent.innerHTML = `

        <div class="request-heading">

            <div>

                <h2>
                    ${escapeDetailsHTML(request.title || "Maintenance Request")}
                </h2>

                <p class="request-id">
                    Request ID: ${escapeDetailsHTML(requestCode)}
                </p>

            </div>

            <span class="request-status ${getStatusClass(request.status)}">
                ${escapeDetailsHTML(status)}
            </span>

        </div>


        <div class="details-container">

            <div>

                <!-- REQUEST INFORMATION -->

                <section class="details-card">

                    <h3>Request Information</h3>

                    <div class="info-grid">

                        <div class="info-item">

                            <small>Building</small>

                            <strong>
                                ${escapeDetailsHTML(building)}
                            </strong>

                        </div>


                        <div class="info-item">

                            <small>Location</small>

                            <strong>
                                ${escapeDetailsHTML(request.location || "Not provided")}
                            </strong>

                        </div>


                        <div class="info-item">

                            <small>Category</small>

                            <strong>
                                ${escapeDetailsHTML(request.category || "Not provided")}
                            </strong>

                        </div>


                        <div class="info-item">

                            <small>Submitted Date</small>

                            <strong>
                                ${escapeDetailsHTML(submitted)}
                            </strong>

                        </div>


                        <div class="info-item">

                            <small>Priority</small>

                            <strong>

                                <span class="request-priority priority-${escapeDetailsHTML(
        String(request.priority || "medium").toLowerCase()
    )}">

                                    ${escapeDetailsHTML(priority)}

                                </span>

                            </strong>

                        </div>

                    </div>

                </section>


                <!-- PROBLEM DESCRIPTION -->

                <section class="details-card">

                    <h3>Problem Description</h3>

                    <p class="request-description">
                        ${escapeDetailsHTML(
        request.description || "No description provided."
    )}
                    </p>

                </section>


                <!-- DATABASE PROGRESS HISTORY -->

                <section class="details-card">

                    <h3>Progress History</h3>

                    <div class="timeline">

                        ${renderProgressHistory(currentHistory)}

                    </div>

                </section>

            </div>


            <div>

                <!-- REPORTER INFORMATION -->

                <section class="details-card">

                    <h3>Reported By</h3>

                    <div class="info-item">

                        <small>Full Name</small>

                        <strong>
                            ${escapeDetailsHTML(reporter)}
                        </strong>

                    </div>


                    <div class="info-item reporter-email">

                        <small>Email Address</small>

                        <strong>
                            ${escapeDetailsHTML(email)}
                        </strong>

                    </div>

                </section>


                <!-- ASSIGNED STAFF -->

                <section class="details-card">

                    <h3>Assigned Maintenance Staff</h3>

                    <div class="staff-box">

                        <div class="staff-avatar">

                            ${escapeDetailsHTML(getInitials(staff))}

                        </div>

                        <div class="staff-info">

                            <strong>
                                ${escapeDetailsHTML(staff)}
                            </strong>

                            <small>
                                ${escapeDetailsHTML(staffRole)}
                            </small>

                        </div>

                    </div>

                </section>


                ${statusSection}

            </div>

        </div>
    `;

    const updateButton = document.getElementById("updateStatus");

    if (updateButton) {
        updateButton.addEventListener("click", updateRequestStatus);
    }
}


// =====================================
// 9. GET STAFF INITIALS
// =====================================

function getInitials(name) {
    if (!name || name === "Not assigned") {
        return "NA";
    }

    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("");
}


// =====================================
// 10. UPDATE REQUEST STATUS
// =====================================

async function updateRequestStatus() {
    if (!currentRequest) return;

    const statusSelect = document.getElementById("newStatus");
    const updateButton = document.getElementById("updateStatus");
    const message = document.getElementById("updateMessage");

    if (!statusSelect || !updateButton || !message) return;

    const newStatus = statusSelect.value;

    if (!newStatus) {
        message.textContent = "Please select a new status.";
        return;
    }

    const allowedOptions = getAvailableStatusOptions(currentRequest);

    const isAllowed = allowedOptions.some(option =>
        option.value === newStatus
    );

    if (!isAllowed) {
        message.textContent = "This status change is not allowed.";
        return;
    }

    updateButton.disabled = true;
    updateButton.textContent = "Updating...";
    message.textContent = "";

    try {
        await requestDetailsApi("/maintenance-requests/status", {
            method: "PUT",

            body: JSON.stringify({
                request_id: Number(currentRequest.id),
                status: newStatus
            })
        });

        /*
         * Reload the request and its history.
         * The new event will appear in the timeline.
         */
        await loadRequestDetails();

        const successMessage = document.getElementById("updateMessage");

        if (successMessage) {
            successMessage.textContent =
                "Request status updated successfully.";
        }

    } catch (error) {
        console.error("Status update error:", error);

        const errorMessage = document.getElementById("updateMessage");

        if (errorMessage) {
            errorMessage.textContent =
                error.message || "Unable to update request status.";
        }

        updateButton.disabled = false;
        updateButton.textContent = "Update Status";
    }
}


// =====================================
// 11. START PAGE
// =====================================

loadRequestDetails();
