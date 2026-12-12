
/* =========================================
   UFMS - MAINTENANCE STAFF MANAGEMENT
   Connected to PHP API and Neon PostgreSQL
========================================= */

const STAFF_API = `${AUTH_CONFIG.apiBaseUrl}/api/maintenance-staff`;

let maintenanceStaff = [];


/* =========================================
   1. API COMMUNICATION
========================================= */

async function staffApiRequest(method = "GET", data = null) {
    const options = {
        method,
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data !== null) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(STAFF_API, options);

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Staff request failed.");
    }

    return result;
}


/* =========================================
   2. DATA CONVERSION
========================================= */

function normalizeStaffRecord(staff) {
    const assignedTasks = Number(staff.assigned_tasks) || 0;

    const isActive = staff.account_status === "active";
    const isAvailable = staff.availability === "available";

    let displayStatus = "Unavailable";

    if (isActive && isAvailable) {
        displayStatus = assignedTasks > 0
            ? "Assigned"
            : "Available";
    }

    return {
        id: Number(staff.id),
        name: staff.full_name || "",
        email: staff.email || "",
        phone: staff.phone || "",
        department: staff.department || "",
        position: staff.position || "",
        skill: staff.skill || "",
        availability: staff.availability || "available",
        accountStatus: staff.account_status || "",
        assignedTasks,
        status: displayStatus
    };
}


function getStaffDisplayId(id) {
    return `ST-${String(id).padStart(4, "0")}`;
}


function escapeStaffText(value) {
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


function getStaffInitials(name) {
    return String(name || "")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("");
}


function getStaffStatusClass(status) {
    const classes = {
        Available: "staff-available",
        Assigned: "staff-assigned",
        Unavailable: "staff-unavailable"
    };

    return classes[status] || "staff-unavailable";
}


function refreshStaffIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}


/* =========================================
   3. LOAD STAFF FROM NEON
========================================= */

async function loadMaintenanceStaff() {
    const result = await staffApiRequest("GET");

    const staffRecords = result.data?.staff;

    if (!Array.isArray(staffRecords)) {
        throw new Error("The server returned an invalid staff list.");
    }

    maintenanceStaff = staffRecords.map(normalizeStaffRecord);

    renderStaffStatistics();
    renderStaffTable();
}


/* =========================================
   4. MAIN PAGE LAYOUT
========================================= */

function renderMaintenanceStaffPage() {
    const pageContent = document.getElementById("page-content");

    if (!pageContent) {
        console.error("The #page-content element was not found.");
        return;
    }

    pageContent.innerHTML = `

        <div class="staff-page">

            <div class="staff-heading">
                <div>
                    <h2>Maintenance Staff</h2>

                    <p>
                        Manage maintenance workers, their skills,
                        availability and responsibilities.
                    </p>
                </div>

                <button class="staff-add-button" id="addStaffButton">
                    <i data-lucide="user-plus"></i>
                    Add Staff Member
                </button>
            </div>

            <div class="staff-stats" id="staffStatistics"></div>

            <div class="staff-content">

                <div class="staff-content-header">
                    <h3>Staff Directory</h3>
                    <p>View and manage university maintenance employees.</p>
                </div>

                <div class="staff-toolbar">

                    <div class="staff-search">
                        <i data-lucide="search"></i>

                        <input
                            type="search"
                            id="staffSearch"
                            placeholder="Search by name, ID or skill..."
                        >
                    </div>

                    <select class="staff-filter" id="staffStatusFilter">
                        <option value="All">All Statuses</option>
                        <option value="Available">Available</option>
                        <option value="Assigned">Assigned</option>
                        <option value="Unavailable">Unavailable</option>
                    </select>

                    <select class="staff-filter" id="staffPositionFilter">
                        <option value="All">All Positions</option>
                        <option value="Electrician">Electrician</option>
                        <option value="Carpenter">Carpenter</option>
                        <option value="Plumber">Plumber</option>
                        <option value="General Technician">General Technician</option>
                        <option value="IT Technician">IT Technician</option>
                        <option value="Cleaner">Cleaner</option>
                        <option value="Other">Other</option>
                    </select>

                </div>

                <div class="staff-table-wrapper">

                    <table class="staff-table">

                        <thead>
                            <tr>
                                <th>STAFF MEMBER</th>
                                <th>PHONE NUMBER</th>
                                <th>POSITION</th>
                                <th>SKILL</th>
                                <th>ASSIGNED TASKS</th>
                                <th>STATUS</th>
                                <th>ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody id="staffTableBody">
                            <tr>
                                <td colspan="7">Loading staff records...</td>
                            </tr>
                        </tbody>

                    </table>

                </div>

            </div>

        </div>


        <div class="staff-modal" id="staffModal">

            <div class="staff-modal-box">

                <div class="staff-modal-header">

                    <h3 id="staffModalTitle">Add Staff Member</h3>

                    <button
                        type="button"
                        class="staff-close"
                        id="closeStaffModal"
                        aria-label="Close"
                    >
                        &times;
                    </button>

                </div>

                <form class="staff-form" id="staffForm">

                    <input type="hidden" id="staffEditId">

                    <div class="staff-form-grid">

                        <div class="staff-form-group full-width">
                            <label for="staffName">Full Name *</label>

                            <input
                                type="text"
                                id="staffName"
                                maxlength="80"
                                placeholder="Enter staff full name"
                                required
                            >
                        </div>

                        <div class="staff-form-group full-width">
                            <label for="staffEmail">Email Address *</label>

                            <input
                                type="email"
                                id="staffEmail"
                                maxlength="150"
                                placeholder="staff@example.com"
                                required
                            >
                        </div>

                        <div class="staff-form-group full-width">
                            <label for="staffPassword" id="passwordLabel">
                                Initial Password *
                            </label>

                            <input
                                type="password"
                                id="staffPassword"
                                minlength="8"
                                autocomplete="new-password"
                                placeholder="At least 8 characters"
                            >
                        </div>

                        <div class="staff-form-group">
                            <label for="staffPhone">Phone Number</label>

                            <input
                                type="tel"
                                id="staffPhone"
                                maxlength="20"
                                placeholder="0912345678"
                            >
                        </div>

                        <div class="staff-form-group">
                            <label for="staffDepartment">Department</label>

                            <input
                                type="text"
                                id="staffDepartment"
                                maxlength="100"
                                placeholder="Example: Maintenance"
                            >
                        </div>

                        <div class="staff-form-group">
                            <label for="staffPosition">Position *</label>

                            <select id="staffPosition" required>
                                <option value="">Select Position</option>
                                <option>Electrician</option>
                                <option>Carpenter</option>
                                <option>Plumber</option>
                                <option>General Technician</option>
                                <option>IT Technician</option>
                                <option>Cleaner</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div class="staff-form-group">
                            <label for="staffSkill">Main Skill *</label>

                            <input
                                type="text"
                                id="staffSkill"
                                maxlength="100"
                                placeholder="Electrical Repair"
                                required
                            >
                        </div>

                        <div class="staff-form-group">
                            <label for="staffAvailability">Availability *</label>

                            <select id="staffAvailability" required>
                                <option value="available">Available</option>
                                <option value="unavailable">Unavailable</option>
                            </select>
                        </div>

                        <div class="staff-form-group">
                            <label for="staffTasks">Assigned Tasks</label>

                            <input
                                type="number"
                                id="staffTasks"
                                value="0"
                                disabled
                            >
                        </div>

                    </div>

                    <div class="staff-form-footer">

                        <button
                            type="button"
                            class="staff-cancel-button"
                            id="cancelStaffButton"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            class="staff-save-button"
                            id="saveStaffButton"
                        >
                            Save Staff
                        </button>

                    </div>

                </form>

            </div>

        </div>

        <div class="staff-message" id="staffMessage"></div>

    `;

    renderStaffStatistics();
    renderStaffTable();
    setupStaffEvents();
    refreshStaffIcons();
}


/* =========================================
   5. STAFF STATISTICS
========================================= */

function renderStaffStatistics() {
    const statistics = document.getElementById("staffStatistics");

    if (!statistics) return;

    const total = maintenanceStaff.length;

    const available = maintenanceStaff.filter(
        staff => staff.status === "Available"
    ).length;

    const assigned = maintenanceStaff.filter(
        staff => staff.status === "Assigned"
    ).length;

    const unavailable = maintenanceStaff.filter(
        staff => staff.status === "Unavailable"
    ).length;

    statistics.innerHTML = `

        <div class="staff-stat-card">
            <div class="staff-stat-icon staff-blue">
                <i data-lucide="users"></i>
            </div>
            <h3>${total}</h3>
            <p>Total Staff</p>
        </div>

        <div class="staff-stat-card">
            <div class="staff-stat-icon staff-green">
                <i data-lucide="user-check"></i>
            </div>
            <h3>${available}</h3>
            <p>Available Staff</p>
        </div>

        <div class="staff-stat-card">
            <div class="staff-stat-icon staff-orange">
                <i data-lucide="wrench"></i>
            </div>
            <h3>${assigned}</h3>
            <p>Assigned Staff</p>
        </div>

        <div class="staff-stat-card">
            <div class="staff-stat-icon staff-purple">
                <i data-lucide="user-x"></i>
            </div>
            <h3>${unavailable}</h3>
            <p>Unavailable Staff</p>
        </div>

    `;

    refreshStaffIcons();
}


/* =========================================
   6. RENDER STAFF TABLE
========================================= */

function renderStaffTable() {
    const tableBody = document.getElementById("staffTableBody");

    if (!tableBody) return;

    const searchText = document.getElementById("staffSearch")
        .value.trim().toLowerCase();

    const selectedStatus =
        document.getElementById("staffStatusFilter").value;

    const selectedPosition =
        document.getElementById("staffPositionFilter").value;

    const filteredStaff = maintenanceStaff.filter(staff => {

        const searchValues = [
            staff.id,
            getStaffDisplayId(staff.id),
            staff.name,
            staff.email,
            staff.phone,
            staff.position,
            staff.skill
        ];

        const matchesSearch = searchValues.some(value =>
            String(value || "").toLowerCase().includes(searchText)
        );

        const matchesStatus =
            selectedStatus === "All" ||
            staff.status === selectedStatus;

        const matchesPosition =
            selectedPosition === "All" ||
            staff.position === selectedPosition;

        return matchesSearch && matchesStatus && matchesPosition;
    });

    if (filteredStaff.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="staff-empty">
                        <i data-lucide="users"></i>
                        <h4>No staff members found</h4>
                        <p>Try changing your search or filters.</p>
                    </div>
                </td>
            </tr>
        `;

        refreshStaffIcons();
        return;
    }

    tableBody.innerHTML = filteredStaff.map(staff => `

        <tr>

            <td>
                <div class="staff-member">

                    <div class="staff-avatar">
                        ${escapeStaffText(getStaffInitials(staff.name))}
                    </div>

                    <div>
                        <div class="staff-member-name">
                            ${escapeStaffText(staff.name)}
                        </div>

                        <div class="staff-member-id">
                            ${escapeStaffText(getStaffDisplayId(staff.id))}
                        </div>
                    </div>

                </div>
            </td>

            <td>${escapeStaffText(staff.phone || "—")}</td>

            <td>${escapeStaffText(staff.position)}</td>

            <td>${escapeStaffText(staff.skill)}</td>

            <td>${staff.assignedTasks}</td>

            <td>
                <span class="staff-status ${getStaffStatusClass(staff.status)}">
                    ${escapeStaffText(staff.status)}
                </span>
            </td>

            <td>
                <div class="staff-actions">

                    <button
                        type="button"
                        class="staff-action-button"
                        data-action="edit"
                        data-id="${staff.id}"
                        title="Edit staff"
                        aria-label="Edit staff"
                    >
                        <i data-lucide="pencil"></i>
                    </button>

                    <button
                        type="button"
                        class="staff-action-button delete"
                        data-action="delete"
                        data-id="${staff.id}"
                        title="Deactivate staff"
                        aria-label="Deactivate staff"
                    >
                        <i data-lucide="user-x"></i>
                    </button>

                </div>
            </td>

        </tr>

    `).join("");

    refreshStaffIcons();
}


/* =========================================
   7. MODAL MANAGEMENT
========================================= */

function openStaffModal() {
    const form = document.getElementById("staffForm");

    form.reset();

    document.getElementById("staffEditId").value = "";
    document.getElementById("staffTasks").value = 0;

    document.getElementById("staffModalTitle").textContent =
        "Add Staff Member";

    document.getElementById("passwordLabel").textContent =
        "Initial Password *";

    document.getElementById("staffPassword").required = true;

    document.getElementById("staffPassword").placeholder =
        "At least 8 characters";

    document.getElementById("staffModal").classList.add("show");
}


function closeStaffModal() {
    document.getElementById("staffModal").classList.remove("show");
}


/* =========================================
   8. EDIT STAFF
========================================= */

function editStaffMember(staffId) {
    const staff = maintenanceStaff.find(
        item => item.id === Number(staffId)
    );

    if (!staff) return;

    document.getElementById("staffEditId").value = staff.id;
    document.getElementById("staffName").value = staff.name;
    document.getElementById("staffEmail").value = staff.email;
    document.getElementById("staffPhone").value = staff.phone;
    document.getElementById("staffDepartment").value = staff.department;
    document.getElementById("staffPosition").value = staff.position;
    document.getElementById("staffSkill").value = staff.skill;
    document.getElementById("staffAvailability").value =
        staff.availability;

    document.getElementById("staffTasks").value =
        staff.assignedTasks;

    document.getElementById("staffPassword").value = "";
    document.getElementById("staffPassword").required = false;

    document.getElementById("passwordLabel").textContent =
        "New Password (optional)";

    document.getElementById("staffPassword").placeholder =
        "Leave blank to keep the current password";

    document.getElementById("staffModalTitle").textContent =
        "Edit Staff Member";

    document.getElementById("staffModal").classList.add("show");
}


/* =========================================
   9. ADD OR UPDATE STAFF
========================================= */

async function saveStaffMember(event) {
    event.preventDefault();

    const editId = document.getElementById("staffEditId").value;

    const staffData = {
        full_name: document.getElementById("staffName").value.trim(),

        email: document.getElementById("staffEmail").value.trim(),

        password: document.getElementById("staffPassword").value,

        phone: document.getElementById("staffPhone").value.trim(),

        department: document.getElementById("staffDepartment").value.trim(),

        position: document.getElementById("staffPosition").value,

        skill: document.getElementById("staffSkill").value.trim(),

        availability: document.getElementById("staffAvailability").value
    };

    if (
        !staffData.full_name ||
        !staffData.email ||
        !staffData.position ||
        !staffData.skill
    ) {
        showStaffMessage("Please complete all required fields.");
        return;
    }

    if (!editId && staffData.password.length < 8) {
        showStaffMessage("Password must contain at least 8 characters.");
        return;
    }

    if (
        staffData.password &&
        staffData.password.length < 8
    ) {
        showStaffMessage("Password must contain at least 8 characters.");
        return;
    }

    if (
        staffData.phone &&
        !/^[0-9+\-\s()]{7,20}$/.test(staffData.phone)
    ) {
        showStaffMessage("Please enter a valid phone number.");
        return;
    }

    if (editId) {
        staffData.id = Number(editId);
    }

    const saveButton = document.getElementById("saveStaffButton");

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        const method = editId ? "PUT" : "POST";

        const result = await staffApiRequest(method, staffData);

        closeStaffModal();

        await loadMaintenanceStaff();

        showStaffMessage(result.message);

    } catch (error) {
        console.error("Staff save error:", error);
        showStaffMessage(error.message);

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Staff";
    }
}


/* =========================================
   10. DEACTIVATE STAFF
========================================= */

async function deleteStaffMember(staffId) {
    const staff = maintenanceStaff.find(
        item => item.id === Number(staffId)
    );

    if (!staff) return;

    if (staff.assignedTasks > 0) {
        showStaffMessage(
            "Reassign or complete this staff member's active tasks first."
        );
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to deactivate ${staff.name}'s account?`
    );

    if (!confirmed) return;

    try {
        const result = await staffApiRequest("DELETE", {
            id: staff.id
        });

        await loadMaintenanceStaff();

        showStaffMessage(result.message);

    } catch (error) {
        console.error("Staff deactivation error:", error);
        showStaffMessage(error.message);
    }
}


/* =========================================
   11. FEEDBACK MESSAGE
========================================= */

function showStaffMessage(message) {
    const messageBox = document.getElementById("staffMessage");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.classList.add("show");

    if (window.staffMessageTimer) {
        clearTimeout(window.staffMessageTimer);
    }

    window.staffMessageTimer = setTimeout(() => {
        messageBox.classList.remove("show");
    }, 3500);
}


/* =========================================
   12. PAGE EVENTS
========================================= */

function setupStaffEvents() {
    document.getElementById("addStaffButton")
        .addEventListener("click", openStaffModal);

    document.getElementById("closeStaffModal")
        .addEventListener("click", closeStaffModal);

    document.getElementById("cancelStaffButton")
        .addEventListener("click", closeStaffModal);

    document.getElementById("staffForm")
        .addEventListener("submit", saveStaffMember);

    document.getElementById("staffSearch")
        .addEventListener("input", renderStaffTable);

    document.getElementById("staffStatusFilter")
        .addEventListener("change", renderStaffTable);

    document.getElementById("staffPositionFilter")
        .addEventListener("change", renderStaffTable);

    document.getElementById("staffTableBody")
        .addEventListener("click", event => {

            const actionButton = event.target.closest("[data-action]");

            if (!actionButton) return;

            const action = actionButton.dataset.action;
            const staffId = actionButton.dataset.id;

            if (action === "edit") {
                editStaffMember(staffId);
            }

            if (action === "delete") {
                deleteStaffMember(staffId);
            }
        });

    document.getElementById("staffModal")
        .addEventListener("click", event => {

            if (event.target.id === "staffModal") {
                closeStaffModal();
            }
        });

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            document.getElementById("staffModal")?.classList.contains("show")
        ) {
            closeStaffModal();
        }
    });
}


/* =========================================
   13. INITIALIZE PAGE
========================================= */

async function initializeMaintenanceStaffPage() {
    renderMaintenanceStaffPage();

    try {
        await loadMaintenanceStaff();

    } catch (error) {
        console.error("Staff page initialization failed:", error);

        const tableBody = document.getElementById("staffTableBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="staff-empty">
                            <h4>Unable to load staff records</h4>
                            <p>${escapeStaffText(error.message)}</p>
                            <button
                                type="button"
                                class="staff-add-button"
                                id="retryStaffButton"
                            >
                                Try Again
                            </button>
                        </div>
                    </td>
                </tr>
            `;

            document.getElementById("retryStaffButton")
                .addEventListener("click", initializeMaintenanceStaffPage);
        }
    }
}


/* The page loader loads this script after the HTML is ready. */
initializeMaintenanceStaffPage();
