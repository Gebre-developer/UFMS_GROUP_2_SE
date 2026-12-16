
/*
========================================
UFMS - REQUEST DETAILS PAGE
Connected to PHP API and Neon Database
Supports completion photograph uploads
========================================
*/

// =====================================
// 1. API CONFIGURATION
// =====================================

const REQUEST_DETAILS_API = `${AUTH_CONFIG.apiBaseUrl}/api`;

let currentRequest = null;
let currentHistory = [];
let currentAttachments = [];

const MAX_COMPLETION_IMAGES = 5;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];


// =====================================
// 2. API REQUEST HELPER
// =====================================

async function requestDetailsApi(endpoint, options = {}) {

    let response;

    const isFormData = options.body instanceof FormData;

    const headers = {
        "Accept": "application/json",
        ...(options.headers || {})
    };

    // Do not set Content-Type for FormData.
    // The browser automatically adds the multipart boundary.
    if (options.body && !isFormData) {
        headers["Content-Type"] = "application/json";
    }

    try {

        response = await fetch(
            `${REQUEST_DETAILS_API}${endpoint}`,
            {
                credentials: "include",
                ...options,
                headers
            }
        );

    } catch (error) {

        console.error("API connection error:", error);

        throw new Error(
            "Cannot connect to the UFMS server. Please try again."
        );
    }

    let result;

    try {

        const responseText = await response.text();

        result = responseText
            ? JSON.parse(responseText)
            : {};

    } catch (error) {

        console.error("Invalid API response:", error);

        throw new Error(
            "The server returned an invalid response."
        );
    }

    if (!response.ok || result.success === false) {

        throw new Error(
            result.message ||
            `Unable to complete the request. HTTP ${response.status}.`
        );
    }

    return result;
}


// =====================================
// 3. GET REQUEST ID FROM URL
// =====================================

function getRequestIdFromUrl() {

    const params = new URLSearchParams(
        window.location.search
    );

    return params.get("id");
}


// =====================================
// 4. FORMAT BACKEND VALUES
// =====================================

function formatStatus(status) {

    const statuses = {
        pending: "Pending",
        approved: "Approved",
        in_progress: "In Progress",
        completed: "Completed",
        rejected: "Rejected"
    };

    return statuses[String(status || "").toLowerCase()]
        || status
        || "Pending";
}


function formatPriority(priority) {

    const value = String(
        priority || "medium"
    ).toLowerCase();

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

    if (
        value === "in_progress" ||
        value === "approved"
    ) {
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


// =====================================
// 5. ESCAPE HTML VALUES
// =====================================

function escapeDetailsHTML(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        character => {

            const characters = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return characters[character];
        }
    );
}


// =====================================
// 6. USER AND ROLE HELPERS
// =====================================

function getLoggedInUser() {

    return typeof getCurrentUser === "function"
        ? getCurrentUser()
        : null;
}


function getUserRole() {

    const user = getLoggedInUser();

    return String(
        user?.role || ""
    ).toLowerCase();
}


function getLoggedInUserId() {

    if (typeof getCurrentUserId === "function") {
        return getCurrentUserId();
    }

    const user = getLoggedInUser();

    const id = Number(
        user?.id ??
        user?.user_id ??
        user?.userId ??
        0
    );

    return Number.isInteger(id) && id > 0
        ? id
        : null;
}


// =====================================
// 7. VALID STATUS TRANSITIONS
// =====================================

function getAvailableStatusOptions(request) {

    const role = getUserRole();

    const status = String(
        request.status || ""
    ).toLowerCase();

    const adminTransitions = {

        pending: [
            {
                value: "rejected",
                label: "Rejected"
            }
        ],

        approved: [
            {
                value: "in_progress",
                label: "In Progress"
            },
            {
                value: "rejected",
                label: "Rejected"
            }
        ],

        in_progress: [
            {
                value: "rejected",
                label: "Rejected"
            }
        ]
    };

    const staffTransitions = {

        approved: [
            {
                value: "in_progress",
                label: "In Progress"
            }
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
// 8. CHECK STAFF ASSIGNMENT
// =====================================

function isAssignedStaff(request) {

    if (getUserRole() !== "staff") {
        return false;
    }

    const userId = getLoggedInUserId();

    const assignedStaffId = Number(
        request.assigned_to ??
        request.assigned_staff_id ??
        request.staff_id ??
        0
    );

    return (
        userId !== null &&
        assignedStaffId > 0 &&
        Number(userId) === assignedStaffId
    );
}


// =====================================
// 9. LOAD REQUEST DETAILS AND HISTORY
// =====================================

async function loadRequestDetails() {

    const mainContent = document.querySelector(
        ".main-content"
    );

    if (!mainContent) {

        console.error(
            "Main content area was not found."
        );

        return;
    }

    const requestId = getRequestIdFromUrl();

    if (!requestId) {

        showRequestError(
            "No request ID was provided in the URL."
        );

        return;
    }

    mainContent.innerHTML = `
        <div class="details-card">
            <p>Loading maintenance request details...</p>
        </div>
    `;

    try {

        const result = await requestDetailsApi(
            `/maintenance-requests/details?id=${encodeURIComponent(requestId)}`
        );

        currentRequest = result.data?.request || null;

        currentHistory = Array.isArray(
            result.data?.history
        )
            ? result.data.history
            : [];

        currentAttachments = Array.isArray(
            result.data?.attachments
        )
            ? result.data.attachments
            : [];

        if (!currentRequest) {

            showRequestError(
                "The requested maintenance record was not found or you do not have permission to view it."
            );

            return;
        }

        displayRequest(currentRequest);

    } catch (error) {

        console.error(
            "Request details error:",
            error
        );

        showRequestError(
            error.message ||
            "Unable to load request details."
        );
    }
}


// =====================================
// 10. DISPLAY ERROR
// =====================================

function showRequestError(message) {

    const mainContent = document.querySelector(
        ".main-content"
    );

    if (!mainContent) return;

    mainContent.innerHTML = `
        <section class="details-card">

            <h3>Unable to Load Request</h3>

            <p>
                ${escapeDetailsHTML(message)}
            </p>

        </section>
    `;
}


// =====================================
// 11. RENDER PROGRESS HISTORY
// =====================================

function renderProgressHistory(history) {

    if (
        !Array.isArray(history) ||
        history.length === 0
    ) {

        return `
            <p class="history-empty">
                No progress history has been recorded yet.
            </p>
        `;
    }

    return history.map(event => {

        const eventType = String(
            event.event_type || ""
        ).toLowerCase();

        let title = "Request Updated";

        if (eventType === "submitted") {

            title = "Request Submitted";

        } else if (eventType === "assigned") {

            title = "Request Assigned";

        } else if (eventType === "status_changed") {

            title = `Status Changed: ${formatStatus(event.new_status)}`;

        } else if (eventType === "progress_update") {

            title = "Progress Update";

        } else if (eventType === "completion_report") {

            title = "Final Completion Report";
        }

        const description = event.description ||
            "No additional information provided.";

        const actor =
            event.actor_name ||
            event.actor_full_name ||
            event.full_name ||
            "System";

        const actorRole = event.actor_role
            ? ` (${event.actor_role})`
            : "";

        return `
            <div class="timeline-item">

                <span class="timeline-dot"></span>

                <strong>
                    ${escapeDetailsHTML(title)}
                </strong>

                <p class="history-description">
                    ${escapeDetailsHTML(description)}
                </p>

                <small>
                    ${escapeDetailsHTML(
            formatDateTime(event.created_at)
        )}
                </small>

                <small class="history-actor">
                    By: ${escapeDetailsHTML(actor)}
                    ${escapeDetailsHTML(actorRole)}
                </small>

            </div>
        `;

    }).join("");
}


// =====================================
// 12. STAFF PROGRESS UPDATE FORM
// =====================================

function renderProgressForm(request) {

    const status = String(
        request.status || ""
    ).toLowerCase();

    if (
        getUserRole() !== "staff" ||
        !isAssignedStaff(request) ||
        status !== "in_progress"
    ) {
        return "";
    }

    return `
        <section class="details-card">

            <h3>Post Progress Update</h3>

            <p>
                Describe the maintenance work completed so far.
            </p>

            <form id="progressUpdateForm">

                <div class="form-group">

                    <label for="progressDescription">
                        Progress Description
                    </label>

                    <textarea
                        id="progressDescription"
                        class="form-control"
                        rows="5"
                        maxlength="3000"
                        placeholder="Describe the work completed, current condition, or remaining work..."
                        required
                    ></textarea>

                </div>

                <div class="details-actions">

                    <button
                        type="submit"
                        class="btn btn-primary"
                        id="submitProgress"
                    >
                        Submit Progress Update
                    </button>

                </div>

                <p
                    id="progressMessage"
                    class="update-message"
                    aria-live="polite"
                ></p>

            </form>

        </section>
    `;
}


// =====================================
// 13. STAFF FINAL COMPLETION REPORT
// =====================================

function renderCompletionForm(request) {

    const status = String(
        request.status || ""
    ).toLowerCase();

    if (
        getUserRole() !== "staff" ||
        !isAssignedStaff(request) ||
        status !== "in_progress"
    ) {
        return "";
    }

    return `
        <section class="details-card">

            <h3>Submit Final Completion Report</h3>

            <p>
                Describe the final work performed and confirm that the maintenance task is complete.
            </p>

            <form id="completionReportForm">

                <div class="form-group">

                    <label for="completionReport">
                        Final Completion Report
                    </label>

                    <textarea
                        id="completionReport"
                        class="form-control"
                        rows="5"
                        maxlength="5000"
                        placeholder="Explain the repair performed and the final condition of the facility..."
                        required
                    ></textarea>

                </div>

                <div class="form-group completion-upload-group">

                    <label for="completionImages">
                        Completion Photographs
                    </label>

                    <input
                        type="file"
                        id="completionImages"
                        class="form-control"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                    >

                    <small>
                        Upload up to 5 JPG, PNG, or WebP images.
                        Each image must be 2 MB or smaller.
                    </small>

                    <p
                        id="completionImageMessage"
                        class="update-message"
                        aria-live="polite"
                    ></p>

                    <div
                        id="completionImagePreview"
                        class="completion-image-preview"
                    ></div>

                </div>

                <div class="details-actions">

                    <button
                        type="submit"
                        class="btn btn-primary"
                        id="submitCompletion"
                    >
                        Submit Final Report
                    </button>

                </div>

                <p
                    id="completionMessage"
                    class="update-message"
                    aria-live="polite"
                ></p>

            </form>

        </section>
    `;
}


// =====================================
// 14. GET STAFF INITIALS
// =====================================

function getInitials(name) {

    if (
        !name ||
        name === "Not assigned"
    ) {
        return "NA";
    }

    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part =>
            part.charAt(0).toUpperCase()
        )
        .join("");
}


// =====================================
// 15. VALIDATE IMAGE URL
// =====================================

function isValidImageUrl(imageUrl) {

    if (!imageUrl || typeof imageUrl !== "string") {
        return false;
    }

    try {

        const url = new URL(imageUrl);

        return (
            url.protocol === "https:" &&
            url.hostname === "res.cloudinary.com" &&
            /^\/[^/]+\/image\/upload\//.test(url.pathname)
        );

    } catch (error) {

        return false;
    }
}


// =====================================
// 16. RENDER COMPLETION PHOTOGRAPHS
// =====================================

function renderCompletionPhotos(attachments) {

    const completionPhotos = attachments.filter(
        attachment =>
            attachment.attachment_type === "completion" &&
            isValidImageUrl(attachment.image_url)
    );

    if (completionPhotos.length === 0) {

        return `
            <section class="details-card">

                <h3>Completion Photographs</h3>

                <p class="no-request-image">
                    No completion photographs have been uploaded.
                </p>

            </section>
        `;
    }

    const photosHTML = completionPhotos.map(
        (attachment, index) => {

            const imageUrl = escapeDetailsHTML(
                attachment.image_url
            );

            return `
                <a
                    href="${imageUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open completion photograph ${index + 1}"
                >

                    <img
                        src="${imageUrl}"
                        alt="Maintenance completion photograph ${index + 1}"
                        class="request-photo"
                        loading="lazy"
                    >

                </a>
            `;
        }
    ).join("");

    return `
        <section class="details-card">

            <h3>Completion Photographs</h3>

            <p>
                Photographs uploaded by maintenance staff after completing the work.
            </p>

            <div class="completion-photo-gallery">
                ${photosHTML}
            </div>

        </section>
    `;
}


// =====================================
// 17. DISPLAY REQUEST INFORMATION
// =====================================

function displayRequest(request) {

    const mainContent = document.querySelector(
        ".main-content"
    );

    if (!mainContent) return;

    const requestCode =
        request.request_code || request.id;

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

    const submitted = formatDate(
        request.created_at
    );

    // Original problem photograph.
    const imageUrl = request.image_url;

    const imageSection = isValidImageUrl(imageUrl)

        ? `

            <section class="details-card">

                <h3>Attached Photograph</h3>

                <p>
                    Photograph submitted with this maintenance request.
                </p>

                <div class="request-image-container">

                    <a
                        href="${escapeDetailsHTML(imageUrl)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open attached photograph in a new tab"
                    >

                        <img
                            src="${escapeDetailsHTML(imageUrl)}"
                            alt="Photograph attached to maintenance request ${escapeDetailsHTML(requestCode)}"
                            class="request-photo"
                            loading="lazy"
                        >

                    </a>

                    <small>
                        Click the photograph to view it in full size.
                    </small>

                </div>

            </section>

        `

        : `

            <section class="details-card">

                <h3>Attached Photograph</h3>

                <p class="no-request-image">
                    No photograph was attached to this maintenance request.
                </p>

            </section>

        `;

    const completionPhotosSection =
        renderCompletionPhotos(currentAttachments);

    const userRole = getUserRole();

    const canUpdateStatus = [
        "admin",
        "staff"
    ].includes(userRole);

    const statusOptions = getAvailableStatusOptions(
        request
    );

    const optionsHTML = statusOptions.map(option => `

        <option value="${escapeDetailsHTML(option.value)}">
            ${escapeDetailsHTML(option.label)}
        </option>

    `).join("");

    // Status update section.
    const statusSection = canUpdateStatus ? `

        <section class="details-card">

            <h3>Update Request</h3>

            ${statusOptions.length ? `

                <div class="form-group">

                    <label for="newStatus">
                        Change Status
                    </label>

                    <select
                        class="form-control"
                        id="newStatus"
                    >

                        <option value="">
                            Select New Status
                        </option>

                        ${optionsHTML}

                    </select>

                </div>

                <div class="details-actions">

                    <button
                        type="button"
                        class="btn btn-primary"
                        id="updateStatus"
                    >
                        Update Status
                    </button>

                </div>

            ` : `

                <p>
                    No further ordinary status changes are available for this request.
                </p>

            `}

            <p
                id="updateMessage"
                class="update-message"
                aria-live="polite"
            ></p>

        </section>

    ` : "";

    // Staff forms.
    const progressForm = renderProgressForm(request);

    const completionForm = renderCompletionForm(request);

    // Main page content.
    mainContent.innerHTML = `

        <div class="request-heading">

            <div>

                <h2>
                    ${escapeDetailsHTML(
        request.title || "Maintenance Request"
    )}
                </h2>

                <p class="request-id">
                    Request ID:
                    ${escapeDetailsHTML(requestCode)}
                </p>

            </div>

            <span class="request-status ${getStatusClass(request.status)}">
                ${escapeDetailsHTML(status)}
            </span>

        </div>

        <div class="details-container">

            <div>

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
                                ${escapeDetailsHTML(
        request.location || "Not provided"
    )}
                            </strong>

                        </div>

                        <div class="info-item">

                            <small>Category</small>

                            <strong>
                                ${escapeDetailsHTML(
        request.category || "Not provided"
    )}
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
        String(
            request.priority || "medium"
        ).toLowerCase()
    )}">
                                    ${escapeDetailsHTML(priority)}
                                </span>

                            </strong>

                        </div>

                    </div>

                </section>

                <section class="details-card">

                    <h3>Problem Description</h3>

                    <p class="request-description">
                        ${escapeDetailsHTML(
        request.description ||
        "No description provided."
    )}
                    </p>

                </section>

                ${imageSection}

                ${completionPhotosSection}

                <section class="details-card">

                    <h3>Progress History</h3>

                    <div class="timeline">
                        ${renderProgressHistory(currentHistory)}
                    </div>

                </section>

            </div>

            <div>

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

                ${progressForm}

                ${completionForm}

            </div>

        </div>

    `;

    // Connect buttons and forms.
    const updateButton = document.getElementById(
        "updateStatus"
    );

    if (updateButton) {

        updateButton.addEventListener(
            "click",
            updateRequestStatus
        );
    }

    const progressFormElement = document.getElementById(
        "progressUpdateForm"
    );

    if (progressFormElement) {

        progressFormElement.addEventListener(
            "submit",
            submitProgressUpdate
        );
    }

    const completionFormElement = document.getElementById(
        "completionReportForm"
    );

    if (completionFormElement) {

        completionFormElement.addEventListener(
            "submit",
            submitCompletionReport
        );
    }

    // Connect completion image selection.
    const completionImagesInput = document.getElementById(
        "completionImages"
    );

    if (completionImagesInput) {

        completionImagesInput.addEventListener(
            "change",
            validateCompletionImages
        );
    }
}


// =====================================
// 18. VALIDATE COMPLETION IMAGE FILES
// =====================================

function validateCompletionImages() {

    const imageInput = document.getElementById(
        "completionImages"
    );

    const message = document.getElementById(
        "completionImageMessage"
    );

    const preview = document.getElementById(
        "completionImagePreview"
    );

    if (!imageInput || !message || !preview) {
        return false;
    }

    const files = Array.from(imageInput.files);

    message.textContent = "";
    preview.innerHTML = "";

    if (files.length > MAX_COMPLETION_IMAGES) {

        message.textContent =
            `You can upload a maximum of ${MAX_COMPLETION_IMAGES} photographs.`;

        imageInput.value = "";

        return false;
    }

    for (const file of files) {

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {

            message.textContent =
                "Only JPG, PNG, and WebP images are allowed.";

            imageInput.value = "";

            return false;
        }

        if (file.size > MAX_IMAGE_SIZE) {

            message.textContent =
                `${file.name} exceeds the 2 MB file size limit.`;

            imageInput.value = "";

            return false;
        }
    }

    // Show selected file names.
    if (files.length > 0) {

        preview.innerHTML = `
            <p><strong>Selected photographs:</strong></p>
            <ul>
                ${files.map(file => `
                    <li>
                        ${escapeDetailsHTML(file.name)}
                    </li>
                `).join("")}
            </ul>
        `;
    }

    return true;
}


// =====================================
// 19. UPDATE REQUEST STATUS
// =====================================

async function updateRequestStatus() {

    if (!currentRequest) return;

    const statusSelect = document.getElementById(
        "newStatus"
    );

    const updateButton = document.getElementById(
        "updateStatus"
    );

    const message = document.getElementById(
        "updateMessage"
    );

    if (
        !statusSelect ||
        !updateButton ||
        !message
    ) {
        return;
    }

    const newStatus = statusSelect.value;

    if (!newStatus) {

        message.textContent =
            "Please select a new status.";

        return;
    }

    const allowedOptions = getAvailableStatusOptions(
        currentRequest
    );

    const isAllowed = allowedOptions.some(
        option => option.value === newStatus
    );

    if (!isAllowed) {

        message.textContent =
            "This status change is not allowed.";

        return;
    }

    updateButton.disabled = true;
    updateButton.textContent = "Updating...";
    message.textContent = "";

    try {

        await requestDetailsApi(
            "/maintenance-requests/status",
            {
                method: "PUT",

                body: JSON.stringify({

                    request_id: Number(currentRequest.id),

                    status: newStatus

                })
            }
        );

        await loadRequestDetails();

    } catch (error) {

        console.error(
            "Status update error:",
            error
        );

        message.textContent =
            error.message ||
            "Unable to update request status.";

        updateButton.disabled = false;
        updateButton.textContent = "Update Status";
    }
}


// =====================================
// 20. SUBMIT PROGRESS UPDATE
// =====================================

async function submitProgressUpdate(event) {

    event.preventDefault();

    if (!currentRequest) return;

    const descriptionInput = document.getElementById(
        "progressDescription"
    );

    const submitButton = document.getElementById(
        "submitProgress"
    );

    const message = document.getElementById(
        "progressMessage"
    );

    if (
        !descriptionInput ||
        !submitButton ||
        !message
    ) {
        return;
    }

    const description = descriptionInput.value.trim();

    if (!description) {

        message.textContent =
            "Please enter a progress description.";

        return;
    }

    if (description.length > 3000) {

        message.textContent =
            "Progress description cannot exceed 3000 characters.";

        return;
    }

    if (!isAssignedStaff(currentRequest)) {

        message.textContent =
            "Only the assigned maintenance staff can post progress.";

        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
    message.textContent = "";

    try {

        await requestDetailsApi(
            "/maintenance-requests/progress",
            {
                method: "POST",

                body: JSON.stringify({

                    request_id: Number(currentRequest.id),

                    description: description

                })
            }
        );

        await loadRequestDetails();

    } catch (error) {

        console.error(
            "Progress update error:",
            error
        );

        const currentMessage = document.getElementById(
            "progressMessage"
        );

        if (currentMessage) {

            currentMessage.textContent =
                error.message ||
                "Unable to submit progress update.";
        }

        const currentButton = document.getElementById(
            "submitProgress"
        );

        if (currentButton) {

            currentButton.disabled = false;

            currentButton.textContent =
                "Submit Progress Update";
        }
    }
}


// =====================================
// 21. SUBMIT FINAL COMPLETION REPORT
// =====================================

async function submitCompletionReport(event) {

    event.preventDefault();

    if (!currentRequest) return;

    const reportInput = document.getElementById(
        "completionReport"
    );

    const imageInput = document.getElementById(
        "completionImages"
    );

    const submitButton = document.getElementById(
        "submitCompletion"
    );

    const message = document.getElementById(
        "completionMessage"
    );

    if (
        !reportInput ||
        !imageInput ||
        !submitButton ||
        !message
    ) {
        return;
    }

    const report = reportInput.value.trim();

    const files = Array.from(imageInput.files);

    if (!report) {

        message.textContent =
            "Please enter the final completion report.";

        return;
    }

    if (report.length > 5000) {

        message.textContent =
            "The completion report cannot exceed 5000 characters.";

        return;
    }

    if (!isAssignedStaff(currentRequest)) {

        message.textContent =
            "Only the assigned maintenance staff can complete this request.";

        return;
    }

    // Validate images again before sending.
    if (!validateCompletionImages()) {

        message.textContent =
            "Please correct the selected photographs before submitting.";

        return;
    }

    const confirmed = window.confirm(

        "Are you sure the maintenance work is complete? " +
        "Submitting this report will mark the request as completed."

    );

    if (!confirmed) return;

    submitButton.disabled = true;
    submitButton.textContent = "Uploading and Submitting...";
    message.textContent = "";

    try {

        // FormData sends text fields and image files together.
        const formData = new FormData();

        formData.append(
            "request_id",
            String(currentRequest.id)
        );

        formData.append(
            "report",
            report
        );

        // PHP receives these files as $_FILES['completion_images'].
        files.forEach(file => {

            formData.append(
                "completion_images[]",
                file
            );

        });

        await requestDetailsApi(
            "/maintenance-requests/complete",
            {
                method: "POST",
                body: formData
            }
        );

        // Reload details, history, and completion photographs.
        await loadRequestDetails();

    } catch (error) {

        console.error(
            "Completion report error:",
            error
        );

        const currentMessage = document.getElementById(
            "completionMessage"
        );

        if (currentMessage) {

            currentMessage.textContent =
                error.message ||
                "Unable to submit the completion report.";
        }

        const currentButton = document.getElementById(
            "submitCompletion"
        );

        if (currentButton) {

            currentButton.disabled = false;

            currentButton.textContent =
                "Submit Final Report";
        }
    }
}


// =====================================
// 22. START REQUEST DETAILS PAGE
// =====================================

loadRequestDetails();
