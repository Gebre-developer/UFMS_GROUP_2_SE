// =====================================
// REQUEST DETAILS PAGE
// =====================================

// Demo request information
const sampleRequest = {
    id: "REQ-1001",
    title: "Broken classroom lighting",
    status: "In Progress",
    priority: "High",

    reporter: "Abebe Worku",
    email: "abebe@example.com",

    building: "Engineering Building",
    location: "Room 204",
    category: "Electrical",

    submitted: "December 1, 2026",

    description:
        "Several lights in the classroom are not working. " +
        "Students are having difficulty seeing the board clearly.",

    staff: "Dawit Mekonnen",
    staffRole: "Electrical Maintenance Technician"
};


// Get request from localStorage if available
function getRequest() {
    const params = new URLSearchParams(window.location.search);
    const requestId = params.get("id");

    const savedRequests = JSON.parse(
        localStorage.getItem("ufmsReports") || "[]"
    );

    const foundRequest = savedRequests.find(
        request => String(request.id) === requestId
    );

    return foundRequest || sampleRequest;
}


// Convert status into a CSS class
function getStatusClass(status) {
    const value = String(status).toLowerCase();

    if (value.includes("complete")) {
        return "status-completed";
    }

    if (value.includes("progress")) {
        return "status-progress";
    }

    return "status-pending";
}


// Display request information
function displayRequest() {
    const request = getRequest();

    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area was not found.");
        return;
    }

    mainContent.insertAdjacentHTML("beforeend", `
        <div class="request-heading">
            <div>
                <h2>${escapeHTML(request.title || "Maintenance Request")}</h2>
                <p class="request-id">
                    Request ID: ${escapeHTML(request.id || "REQ-1001")}
                </p>
            </div>

            <span class="request-status ${getStatusClass(request.status || "Pending")}">
                ${escapeHTML(request.status || "Pending")}
            </span>
        </div>

        <div class="details-container">

            <!-- Left column -->
            <div>

                <section class="details-card">
                    <h3>Request Information</h3>

                    <div class="info-grid">
                        <div class="info-item">
                            <small>Building</small>
                            <strong>${escapeHTML(request.building || "Not provided")}</strong>
                        </div>

                        <div class="info-item">
                            <small>Location</small>
                            <strong>${escapeHTML(request.location || "Not provided")}</strong>
                        </div>

                        <div class="info-item">
                            <small>Category</small>
                            <strong>${escapeHTML(request.category || "Not provided")}</strong>
                        </div>

                        <div class="info-item">
                            <small>Submitted Date</small>
                            <strong>${escapeHTML(request.submitted || "Not provided")}</strong>
                        </div>

                        <div class="info-item">
                            <small>Priority</small>
                            <strong>
                                <span class="request-priority priority-${String(request.priority || "medium").toLowerCase()}">
                                    ${escapeHTML(request.priority || "Medium")}
                                </span>
                            </strong>
                        </div>
                    </div>
                </section>

                <section class="details-card">
                    <h3>Problem Description</h3>
                    <p class="request-description">
                        ${escapeHTML(request.description || "No description provided.")}
                    </p>
                </section>

                <section class="details-card">
                    <h3>Progress History</h3>

                    <div class="timeline">
                        <div class="timeline-item">
                            <span class="timeline-dot"></span>
                            <strong>Request Submitted</strong>
                            <p>The maintenance request was created.</p>
                            <small>${escapeHTML(request.submitted || "Date unavailable")}</small>
                        </div>

                        <div class="timeline-item">
                            <span class="timeline-dot"></span>
                            <strong>Request Under Review</strong>
                            <p>The request was reviewed by the facility team.</p>
                            <small>Awaiting actual activity record</small>
                        </div>

                        <div class="timeline-item">
                            <span class="timeline-dot"></span>
                            <strong>Current Status</strong>
                            <p>${escapeHTML(request.status || "Pending")}</p>
                            <small>Current request status</small>
                        </div>
                    </div>
                </section>

            </div>

            <!-- Right column -->
            <div>

                <section class="details-card">
                    <h3>Reported By</h3>

                    <div class="info-item">
                        <small>Full Name</small>
                        <strong>${escapeHTML(request.reporter || request.name || "Not provided")}</strong>
                    </div>

                    <div class="info-item" style="margin-top: 15px;">
                        <small>Email Address</small>
                        <strong>${escapeHTML(request.email || "Not provided")}</strong>
                    </div>
                </section>

                <section class="details-card">
                    <h3>Assigned Maintenance Staff</h3>

                    <div class="staff-box">
                        <div class="staff-avatar">
                            DM
                        </div>

                        <div class="staff-info">
                            <strong>${escapeHTML(request.staff || "Not assigned")}</strong>
                            <small>${escapeHTML(request.staffRole || "Maintenance Staff")}</small>
                        </div>
                    </div>
                </section>

                <section class="details-card">
                    <h3>Update Request</h3>

                    <div class="form-group">
                        <label for="newStatus">Change Status</label>

                        <select class="form-control" id="newStatus">
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div class="details-actions">
                        <button class="btn btn-primary" id="updateStatus">
                            Update Status
                        </button>
                    </div>

                    <p id="updateMessage" style="margin-top: 12px; font-size: 13px;"></p>
                </section>

            </div>
        </div>
    `);

    document.getElementById("newStatus").value =
        request.status || "Pending";

    document.getElementById("updateStatus").addEventListener(
        "click",
        updateRequestStatus
    );
}


// Update status in localStorage
function updateRequestStatus() {
    const request = getRequest();

    const newStatus = document.getElementById("newStatus").value;
    const requestId = String(request.id || "REQ-1001");

    let savedRequests = JSON.parse(
        localStorage.getItem("ufmsReports") || "[]"
    );

    const index = savedRequests.findIndex(
        item => String(item.id) === requestId
    );

    if (index !== -1) {
        savedRequests[index].status = newStatus;

        localStorage.setItem(
            "ufmsReports",
            JSON.stringify(savedRequests)
        );
    }

    const message = document.getElementById("updateMessage");

    message.textContent = index !== -1
        ? "Request status updated successfully."
        : "This is demo data. Connect the backend to save changes.";

    // Refresh displayed information
    const oldHeading = document.querySelector(".request-heading");
    const oldContainer = document.querySelector(".details-container");

    if (index !== -1) {
        oldHeading.remove();
        oldContainer.remove();
        displayRequest();
    }
}


// Protect displayed text from HTML injection
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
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


// Start page
displayRequest();