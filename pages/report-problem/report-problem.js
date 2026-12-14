
/* ==========================================
   UFMS - REPORT PROBLEM
   Connected to PHP Backend, Neon Database
   and Cloudinary Image Storage
========================================== */

// Shared backend address from auth.js
const REPORT_API_URL = AUTH_CONFIG.apiBaseUrl;

// Store data retrieved from the backend
let reports = [];
let buildings = [];

// Store the temporary photograph preview URL
let problemImagePreviewUrl = null;

// Maximum photograph size: 2 MB
const MAX_PROBLEM_IMAGE_SIZE = 2 * 1024 * 1024;

// Allowed photograph formats
const ALLOWED_PROBLEM_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

// Get the shared page content area
const pageContent = document.querySelector("#page-content");


/* ==========================================
   1. SEND JSON REQUESTS TO THE BACKEND
========================================== */

async function reportApiRequest(endpoint, options = {}) {

    const response = await fetch(
        `${REPORT_API_URL}${endpoint}`,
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

    if (!response.ok) {
        throw new Error(
            result.message || "The request could not be completed."
        );
    }

    return result.data || {};
}


/* ==========================================
   2. UPLOAD PHOTOGRAPH TO CLOUDINARY
========================================== */

async function uploadProblemImage(imageFile) {

    const uploadData = new FormData();

    // PHP expects the uploaded file under the name "image".
    uploadData.append("image", imageFile);

    const response = await fetch(
        `${REPORT_API_URL}/api/maintenance-requests/upload-image`,
        {
            method: "POST",

            credentials: "include",

            // Do not manually set Content-Type here.
            // The browser adds the multipart boundary.
            body: uploadData
        }
    );

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The image server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(
            result.message || "The photograph could not be uploaded."
        );
    }

    const imageUrl = result.data?.image_url;

    if (
        typeof imageUrl !== "string" ||
        imageUrl.trim() === ""
    ) {
        throw new Error(
            "The image was uploaded, but the server did not return its URL."
        );
    }

    return imageUrl;
}


/* ==========================================
   3. VALIDATE SELECTED PHOTOGRAPH
========================================== */

function validateProblemImage(imageFile) {

    if (!imageFile) {
        return "Please select a photograph.";
    }

    if (!ALLOWED_PROBLEM_IMAGE_TYPES.includes(imageFile.type)) {
        return "Only JPG, PNG and WebP photographs are allowed.";
    }

    if (imageFile.size > MAX_PROBLEM_IMAGE_SIZE) {
        return "The photograph must not exceed 2 MB.";
    }

    return null;
}


/* ==========================================
   4. DISPLAY PHOTOGRAPH PREVIEW
========================================== */

function displayProblemImagePreview(imageFile) {

    const previewContainer = document.querySelector(
        "#problemImagePreview"
    );

    if (!previewContainer) return;

    // Remove the previous temporary preview URL.
    if (problemImagePreviewUrl) {
        URL.revokeObjectURL(problemImagePreviewUrl);
        problemImagePreviewUrl = null;
    }

    previewContainer.replaceChildren();

    if (!imageFile) return;

    problemImagePreviewUrl = URL.createObjectURL(imageFile);

    const previewImage = document.createElement("img");

    previewImage.src = problemImagePreviewUrl;

    previewImage.alt = "Selected maintenance problem photograph";

    previewImage.style.maxWidth = "220px";
    previewImage.style.maxHeight = "180px";
    previewImage.style.objectFit = "cover";
    previewImage.style.borderRadius = "8px";
    previewImage.style.marginTop = "10px";

    previewContainer.appendChild(previewImage);
}


/* ==========================================
   5. CLEAR PHOTOGRAPH PREVIEW
========================================== */

function clearProblemImagePreview() {

    const previewContainer = document.querySelector(
        "#problemImagePreview"
    );

    if (problemImagePreviewUrl) {
        URL.revokeObjectURL(problemImagePreviewUrl);
        problemImagePreviewUrl = null;
    }

    if (previewContainer) {
        previewContainer.replaceChildren();
    }
}


/* ==========================================
   6. GET CURRENT USER
========================================== */

function getReportUser() {

    const user = getCurrentUser();

    return {
        name: user?.full_name || "",
        email: user?.email || ""
    };
}


/* ==========================================
   7. LOAD BUILDINGS FROM DATABASE
========================================== */

async function loadReportBuildings() {

    try {

        const data = await reportApiRequest(
            "/api/buildings"
        );

        buildings = Array.isArray(data.buildings)
            ? data.buildings
            : [];

        return buildings;

    } catch (error) {

        console.error("Building loading error:", error);

        buildings = [];

        throw error;
    }
}


/* ==========================================
   8. LOAD REPORTS FROM DATABASE
========================================== */

async function loadReports() {

    try {

        const data = await reportApiRequest(
            "/api/maintenance-requests"
        );

        reports = Array.isArray(data.requests)
            ? data.requests
            : [];

        return reports;

    } catch (error) {

        console.error("Report loading error:", error);

        reports = [];

        throw error;
    }
}


/* ==========================================
   9. CREATE REPORT PAGE
========================================== */

function renderReportPage() {

    if (!pageContent) {

        console.error("The page-content element was not found.");

        return;
    }

    const user = getReportUser();

    const buildingOptions = buildings.map(building => {

        const option = document.createElement("option");

        option.value = String(building.id);

        option.textContent =
            `${building.name} (${building.code})`;

        return option.outerHTML;

    }).join("");


    pageContent.innerHTML = `

        <div class="report-page">

            <div class="report-notice">

                <span>ℹ️</span>

                <div>

                    <strong>Report a University Facility Problem</strong>

                    <p>
                        Use this form to report damaged facilities,
                        maintenance issues or other university problems.
                    </p>

                </div>

            </div>


            <div class="report-layout">

                <section class="report-card">

                    <div class="card-heading">

                        <h3>Problem Information</h3>

                        <p>
                            Complete the information below to submit
                            your maintenance request.
                        </p>

                    </div>


                    <form id="problemForm">

                        <div class="form-row">

                            <div class="form-group">

                                <label for="reporterName">
                                    Reporter Name
                                </label>

                                <input
                                    type="text"
                                    id="reporterName"
                                    class="form-control"
                                    value="${escapeLayoutText(user.name)}"
                                    readonly
                                >

                            </div>


                            <div class="form-group">

                                <label for="reporterEmail">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    id="reporterEmail"
                                    class="form-control"
                                    value="${escapeLayoutText(user.email)}"
                                    readonly
                                >

                            </div>

                        </div>


                        <div class="form-row">

                            <div class="form-group">

                                <label for="building">
                                    Building *
                                </label>

                                <select
                                    id="building"
                                    class="form-control"
                                    required
                                    ${buildings.length === 0 ? "disabled" : ""}
                                >

                                    <option value="">
                                        Select a building
                                    </option>

                                    ${buildingOptions}

                                </select>

                                ${buildings.length === 0 ? `
                                    <small>
                                        No buildings are currently available.
                                        Please try refreshing this page.
                                    </small>
                                ` : ""}

                            </div>


                            <div class="form-group">

                                <label for="location">
                                    Specific Location *
                                </label>

                                <input
                                    type="text"
                                    id="location"
                                    class="form-control"
                                    maxlength="150"
                                    required
                                    placeholder="Example: Room 204, second floor"
                                >

                            </div>

                        </div>


                        <div class="form-row">

                            <div class="form-group">

                                <label for="category">
                                    Problem Category *
                                </label>

                                <select
                                    id="category"
                                    class="form-control"
                                    required
                                >

                                    <option value="">
                                        Select category
                                    </option>

                                    <option value="Electrical">
                                        Electrical
                                    </option>

                                    <option value="Plumbing">
                                        Plumbing
                                    </option>

                                    <option value="Furniture">
                                        Furniture
                                    </option>

                                    <option value="Building Repair">
                                        Building Repair
                                    </option>

                                    <option value="IT Equipment">
                                        IT Equipment
                                    </option>

                                    <option value="Cleaning">
                                        Cleaning
                                    </option>

                                    <option value="Other">
                                        Other
                                    </option>

                                </select>

                            </div>


                            <div class="form-group">

                                <label for="priority">
                                    Priority *
                                </label>

                                <select
                                    id="priority"
                                    class="form-control"
                                    required
                                >

                                    <option value="">
                                        Select priority
                                    </option>

                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Emergency</option>

                                </select>

                            </div>

                        </div>


                        <div class="form-group">

                            <label for="problemTitle">
                                Problem Title *
                            </label>

                            <input
                                type="text"
                                id="problemTitle"
                                class="form-control"
                                maxlength="180"
                                required
                                placeholder="Briefly describe the problem"
                            >

                        </div>


                        <div class="form-group">

                            <label for="description">
                                Detailed Description *
                            </label>

                            <textarea
                                id="description"
                                class="form-control"
                                rows="5"
                                maxlength="5000"
                                required
                                placeholder="Explain what happened and where the problem is..."
                            ></textarea>

                        </div>


                        <div class="form-group">

                            <label for="problemImage">
                                Problem Photograph (Optional)
                            </label>

                            <input
                                type="file"
                                id="problemImage"
                                class="form-control"
                                accept="image/jpeg,image/png,image/webp"
                            >

                            <small>
                                Upload a JPG, PNG or WebP photograph.
                                Maximum file size: 2 MB.
                            </small>

                            <div
                                id="problemImagePreview"
                                class="problem-image-preview"
                            ></div>

                        </div>


                        <div class="form-check">

                            <input
                                type="checkbox"
                                id="confirmReport"
                                required
                            >

                            <label for="confirmReport">
                                I confirm that the information is accurate.
                            </label>

                        </div>


                        <div
                            id="formMessage"
                            class="form-message"
                            role="status"
                            aria-live="polite"
                        ></div>


                        <div class="form-actions">

                            <button
                                type="reset"
                                class="btn btn-secondary"
                            >
                                Clear Form
                            </button>

                            <button
                                type="submit"
                                class="btn btn-primary"
                                id="submitReportButton"
                                ${buildings.length === 0 ? "disabled" : ""}
                            >
                                Submit Report
                            </button>

                        </div>

                    </form>

                </section>


                <aside class="report-side">

                    <div class="side-card">

                        <h3>How It Works</h3>

                        <div class="step-item">

                            <span class="step-number">1</span>

                            <div>
                                <strong>Submit Report</strong>

                                <p>
                                    Describe the problem and its location.
                                </p>
                            </div>

                        </div>


                        <div class="step-item">

                            <span class="step-number">2</span>

                            <div>
                                <strong>Review Request</strong>

                                <p>
                                    The maintenance team reviews the report.
                                </p>
                            </div>

                        </div>


                        <div class="step-item">

                            <span class="step-number">3</span>

                            <div>
                                <strong>Resolve Problem</strong>

                                <p>
                                    The issue is assigned for maintenance.
                                </p>
                            </div>

                        </div>

                    </div>


                    <div class="side-card emergency-card">

                        <h3>⚠️ Emergency Problem?</h3>

                        <p>
                            For dangerous electrical faults, major water
                            leaks or other urgent safety problems,
                            immediately contact the university
                            administration or security office.
                        </p>

                    </div>

                </aside>

            </div>


            <section class="recent-reports">

                <div class="card-heading">

                    <h3>My Recent Reports</h3>

                    <p>
                        View the reports you have submitted.
                    </p>

                </div>


                <div class="table-wrapper">

                    <table>

                        <thead>

                            <tr>
                                <th>Report ID</th>
                                <th>Problem</th>
                                <th>Building</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>

                        </thead>

                        <tbody id="reportsTable"></tbody>

                    </table>

                </div>

            </section>

        </div>

    `;


    setupReportEvents();

    displayReports();
}


/* ==========================================
   10. SUBMIT REPORT TO BACKEND
========================================== */

async function submitProblemReport(event) {

    event.preventDefault();

    const form = document.querySelector("#problemForm");

    const submitButton = document.querySelector(
        "#submitReportButton"
    );

    const imageInput = document.querySelector("#problemImage");

    const selectedImage = imageInput?.files?.[0] || null;

    const buildingId = document.querySelector("#building").value;

    const formData = {

        building_id: Number(buildingId),

        location: document.querySelector("#location").value.trim(),

        category: document.querySelector("#category").value,

        priority: document.querySelector("#priority").value,

        title: document.querySelector("#problemTitle").value.trim(),

        description: document.querySelector("#description").value.trim(),

        image_url: null

    };


    const selectedBuilding = buildings.find(building =>
        String(building.id) === String(buildingId)
    );


    if (!selectedBuilding) {

        showReportMessage(
            "Please select a valid registered building.",
            "error"
        );

        return;
    }


    if (!formData.location || !formData.title || !formData.description) {

        showReportMessage(
            "Please complete all required information.",
            "error"
        );

        return;
    }


    // Validate photograph before starting the upload.
    if (selectedImage) {

        const imageError = validateProblemImage(selectedImage);

        if (imageError) {

            showReportMessage(imageError, "error");

            return;
        }
    }


    try {

        submitButton.disabled = true;

        submitButton.textContent = "Submitting...";

        /*
        ==========================================
        STEP 1: UPLOAD PHOTOGRAPH
        ==========================================
        */

        if (selectedImage) {

            showReportMessage(
                "Uploading photograph...",
                "info"
            );

            formData.image_url = await uploadProblemImage(
                selectedImage
            );
        }


        /*
        ==========================================
        STEP 2: SAVE MAINTENANCE REQUEST
        ==========================================
        */

        showReportMessage(
            "Saving your maintenance request...",
            "info"
        );

        // PHP gets the reporter ID from the authenticated session.
        // The photograph URL is sent together with the report.

        await reportApiRequest(
            "/api/maintenance-requests",
            {
                method: "POST",
                body: JSON.stringify(formData)
            }
        );


        /*
        ==========================================
        STEP 3: REFRESH REPORTS
        ==========================================
        */

        await loadReports();

        displayReports();

        // Clear the form and photograph preview.
        form.reset();

        clearProblemImagePreview();


        showReportMessage(
            "Your maintenance report has been submitted successfully!",
            "success"
        );


    } catch (error) {

        console.error("Report submission error:", error);

        showReportMessage(
            error.message || "Unable to submit your report.",
            "error"
        );

    } finally {

        submitButton.disabled = buildings.length === 0;

        submitButton.textContent = "Submit Report";

    }

}


/* ==========================================
   11. DISPLAY REPORTS FROM DATABASE
========================================== */

function displayReports() {

    const reportsTable = document.querySelector("#reportsTable");

    if (!reportsTable) return;

    reportsTable.replaceChildren();


    if (reports.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.className = "empty-message";

        cell.textContent = "No reports submitted yet.";

        row.appendChild(cell);

        reportsTable.appendChild(row);

        return;
    }


    reports.forEach(report => {

        const row = document.createElement("tr");

        const priorityLabels = {
            low: "Low",
            medium: "Medium",
            high: "High",
            urgent: "Emergency"
        };

        const statusLabels = {
            pending: "Pending",
            approved: "Approved",
            in_progress: "In Progress",
            completed: "Completed",
            rejected: "Rejected"
        };

        const priority = priorityLabels[report.priority]
            || report.priority
            || "";

        const status = statusLabels[report.status]
            || report.status
            || "";

        const date = report.created_at
            ? new Date(report.created_at).toLocaleDateString()
            : "";


        const values = [

            report.request_code || "",

            report.title || "",

            report.building_name || "",

            priority,

            status,

            date

        ];


        values.forEach((value, index) => {

            const cell = document.createElement("td");

            cell.textContent = value;


            if (index === 3) {

                if (report.priority === "high") {
                    cell.className = "priority-high";
                }

                else if (report.priority === "urgent") {
                    cell.className = "priority-emergency";
                }

                else if (report.priority === "low") {
                    cell.className = "priority-low";
                }

            }


            if (index === 4) {

                const statusElement = document.createElement("span");

                statusElement.className =
                    "status status-" + (report.status || "pending");

                statusElement.textContent = value;

                cell.replaceChildren(statusElement);

            }


            row.appendChild(cell);

        });


        reportsTable.appendChild(row);

    });

}


/* ==========================================
   12. FORM MESSAGES
========================================== */

function showReportMessage(message, type) {

    const formMessage = document.querySelector("#formMessage");

    if (!formMessage) return;

    formMessage.textContent = message;

    formMessage.className = "form-message " + type;

}


/* ==========================================
   13. FORM EVENTS
========================================== */

function setupReportEvents() {

    const problemForm = document.querySelector("#problemForm");

    const imageInput = document.querySelector("#problemImage");

    if (!problemForm) return;


    // Submit maintenance request.
    problemForm.addEventListener(
        "submit",
        submitProblemReport
    );


    // Show photograph preview when a file is selected.
    imageInput?.addEventListener("change", function () {

        const selectedImage = this.files?.[0] || null;

        if (!selectedImage) {

            clearProblemImagePreview();

            return;
        }

        const imageError = validateProblemImage(selectedImage);

        if (imageError) {

            this.value = "";

            clearProblemImagePreview();

            showReportMessage(imageError, "error");

            return;
        }

        displayProblemImagePreview(selectedImage);

        showReportMessage("", "");

    });


    // Clear photograph preview when the user resets the form.
    problemForm.addEventListener("reset", function () {

        clearProblemImagePreview();

        showReportMessage("", "");

    });

}


/* ==========================================
   14. START REPORT PAGE
========================================== */

async function initializeReportPage() {

    if (!pageContent) {

        console.error("The page-content element was not found.");

        return;
    }

    // Show the page structure first.
    renderReportPage();

    try {

        // Load buildings and reports from the backend.
        await Promise.all([
            loadReportBuildings(),
            loadReports()
        ]);

        // Rebuild the form with database buildings.
        renderReportPage();

    } catch (error) {

        console.error("Could not initialize report page:", error);

        showReportMessage(
            "Could not load buildings or reports. Please refresh the page and try again.",
            "error"
        );

        displayReports();

    }

}

initializeReportPage();
