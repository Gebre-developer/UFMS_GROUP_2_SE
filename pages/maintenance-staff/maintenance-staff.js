
/* =========================================
   UFMS - MAINTENANCE STAFF MANAGEMENT
   Frontend demonstration using LocalStorage
========================================= */

const STAFF_STORAGE_KEY = "ufms_maintenance_staff";

let maintenanceStaff = [];


/* =========================================
   1. SAMPLE STAFF DATA
========================================= */

const sampleStaff = [
    {
        id: "ST-1001",
        name: "Dawit Kebede",
        phone: "0912345678",
        position: "Electrician",
        skill: "Electrical Repair",
        status: "Available",
        assignedTasks: 0
    },
    {
        id: "ST-1002",
        name: "Tesfaye Tadesse",
        phone: "0923456789",
        position: "Carpenter",
        skill: "Furniture Repair",
        status: "Assigned",
        assignedTasks: 3
    },
    {
        id: "ST-1003",
        name: "Kebede Alemu",
        phone: "0934567890",
        position: "Plumber",
        skill: "Water and Pipe Repair",
        status: "Assigned",
        assignedTasks: 2
    },
    {
        id: "ST-1004",
        name: "Abebe Girma",
        phone: "0945678901",
        position: "General Technician",
        skill: "Building Maintenance",
        status: "Available",
        assignedTasks: 0
    },
    {
        id: "ST-1005",
        name: "Mulugeta Bekele",
        phone: "0956789012",
        position: "IT Technician",
        skill: "Computer and Network Repair",
        status: "Unavailable",
        assignedTasks: 0
    },
    {
        id: "ST-1006",
        name: "Solomon Getachew",
        phone: "0967890123",
        position: "Cleaner",
        skill: "Cleaning Services",
        status: "Available",
        assignedTasks: 0
    }
];


/* =========================================
   2. LOAD AND SAVE STAFF
========================================= */

function loadMaintenanceStaff() {
    try {
        const savedStaff = localStorage.getItem(STAFF_STORAGE_KEY);

        if (savedStaff) {
            const parsedStaff = JSON.parse(savedStaff);

            maintenanceStaff = Array.isArray(parsedStaff)
                ? parsedStaff
                : [...sampleStaff];
        } else {
            maintenanceStaff = [...sampleStaff];
            saveMaintenanceStaff();
        }

    } catch (error) {
        console.error("Could not load staff records:", error);
        maintenanceStaff = [...sampleStaff];
    }
}


function saveMaintenanceStaff() {
    try {
        localStorage.setItem(
            STAFF_STORAGE_KEY,
            JSON.stringify(maintenanceStaff)
        );

        return true;

    } catch (error) {
        console.error("Could not save staff records:", error);

        showStaffMessage(
            "Unable to save changes. Browser storage may be full."
        );

        return false;
    }
}


/* =========================================
   3. HELPER FUNCTIONS
========================================= */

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


function getNextStaffId() {
    const highestNumber = maintenanceStaff.reduce((highest, staff) => {
        const number = Number(String(staff.id).replace("ST-", ""));

        return Number.isFinite(number)
            ? Math.max(highest, number)
            : highest;
    }, 1000);

    return `ST-${highestNumber + 1}`;
}


function getStaffStatusClass(status) {
    const classes = {
        "Available": "staff-available",
        "Assigned": "staff-assigned",
        "Unavailable": "staff-unavailable"
    };

    return classes[status] || "staff-available";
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

            <!-- Page heading -->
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


            <!-- Statistics -->
            <div class="staff-stats" id="staffStatistics"></div>


            <!-- Staff management section -->
            <div class="staff-content">

                <div class="staff-content-header">
                    <h3>Staff Directory</h3>
                    <p>View and manage university maintenance employees.</p>
                </div>


                <!-- Search and filters -->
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


                <!-- Staff table -->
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

                        <tbody id="staffTableBody"></tbody>

                    </table>

                </div>

            </div>

        </div>


        <!-- Add and edit staff modal -->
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


                        <div class="staff-form-group">
                            <label for="staffPhone">Phone Number *</label>

                            <input
                                type="tel"
                                id="staffPhone"
                                maxlength="20"
                                placeholder="Example: 0912345678"
                                required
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


                        <div class="staff-form-group full-width">
                            <label for="staffSkill">Main Skill *</label>

                            <input
                                type="text"
                                id="staffSkill"
                                maxlength="100"
                                placeholder="Example: Electrical Repair"
                                required
                            >
                        </div>


                        <div class="staff-form-group">
                            <label for="staffStatus">Availability *</label>

                            <select id="staffStatus" required>
                                <option value="Available">Available</option>
                                <option value="Assigned">Assigned</option>
                                <option value="Unavailable">Unavailable</option>
                            </select>
                        </div>


                        <div class="staff-form-group">
                            <label for="staffTasks">Assigned Tasks</label>

                            <input
                                type="number"
                                id="staffTasks"
                                min="0"
                                max="999"
                                value="0"
                                required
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
                        >
                            Save Staff
                        </button>

                    </div>

                </form>

            </div>

        </div>


        <!-- Feedback message -->
        <div class="staff-message" id="staffMessage"></div>

    `;


    renderStaffStatistics();
    renderStaffTable();
    setupStaffEvents();
    refreshStaffIcons();
}


/* =========================================
   5. ICONS
========================================= */

function refreshStaffIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}


/* =========================================
   6. STAFF STATISTICS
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
   7. RENDER STAFF TABLE
========================================= */

function renderStaffTable() {

    const tableBody = document.getElementById("staffTableBody");

    if (!tableBody) return;

    const searchText = document.getElementById("staffSearch")
        .value.trim().toLowerCase();

    const selectedStatus = document.getElementById("staffStatusFilter").value;

    const selectedPosition = document.getElementById("staffPositionFilter").value;


    const filteredStaff = maintenanceStaff.filter(staff => {

        const matchesSearch = [
            staff.id,
            staff.name,
            staff.phone,
            staff.position,
            staff.skill
        ].some(value =>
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
                            ${escapeStaffText(staff.id)}
                        </div>
                    </div>

                </div>
            </td>


            <td>
                ${escapeStaffText(staff.phone)}
            </td>


            <td>
                ${escapeStaffText(staff.position)}
            </td>


            <td>
                ${escapeStaffText(staff.skill)}
            </td>


            <td>
                ${Number(staff.assignedTasks) || 0}
            </td>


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
                        data-id="${escapeStaffText(staff.id)}"
                        title="Edit staff"
                        aria-label="Edit staff"
                    >
                        <i data-lucide="pencil"></i>
                    </button>


                    <button
                        type="button"
                        class="staff-action-button delete"
                        data-action="delete"
                        data-id="${escapeStaffText(staff.id)}"
                        title="Delete staff"
                        aria-label="Delete staff"
                    >
                        <i data-lucide="trash-2"></i>
                    </button>

                </div>
            </td>

        </tr>

    `).join("");

    refreshStaffIcons();
}


/* =========================================
   8. OPEN AND CLOSE STAFF MODAL
========================================= */

function openStaffModal() {

    document.getElementById("staffForm").reset();

    document.getElementById("staffEditId").value = "";

    document.getElementById("staffTasks").value = 0;

    document.getElementById("staffModalTitle").textContent =
        "Add Staff Member";

    document.getElementById("staffModal").classList.add("show");
}


function closeStaffModal() {
    document.getElementById("staffModal").classList.remove("show");
}


/* =========================================
   9. ADD OR EDIT STAFF
========================================= */

function saveStaffMember(event) {

    event.preventDefault();

    const editId = document.getElementById("staffEditId").value;

    const staffData = {

        name: document.getElementById("staffName").value.trim(),

        phone: document.getElementById("staffPhone").value.trim(),

        position: document.getElementById("staffPosition").value,

        skill: document.getElementById("staffSkill").value.trim(),

        status: document.getElementById("staffStatus").value,

        assignedTasks: Number(document.getElementById("staffTasks").value)

    };


    if (
        !staffData.name ||
        !staffData.phone ||
        !staffData.position ||
        !staffData.skill
    ) {
        showStaffMessage("Please complete all required fields.");
        return;
    }


    if (
        !/^[0-9+\-\s()]{7,20}$/.test(staffData.phone)
    ) {
        showStaffMessage("Please enter a valid phone number.");
        return;
    }


    if (
        !Number.isInteger(staffData.assignedTasks) ||
        staffData.assignedTasks < 0 ||
        staffData.assignedTasks > 999
    ) {
        showStaffMessage("Please enter a valid number of assigned tasks.");
        return;
    }


    if (editId) {

        const staffIndex = maintenanceStaff.findIndex(
            staff => staff.id === editId
        );

        if (staffIndex === -1) return;

        const oldStaff = maintenanceStaff[staffIndex];

        maintenanceStaff[staffIndex] = {
            ...oldStaff,
            ...staffData
        };

        if (!saveMaintenanceStaff()) {
            maintenanceStaff[staffIndex] = oldStaff;
            return;
        }

        showStaffMessage("Staff information updated successfully.");

    } else {

        const newStaff = {
            id: getNextStaffId(),
            ...staffData
        };

        maintenanceStaff.unshift(newStaff);

        if (!saveMaintenanceStaff()) {
            maintenanceStaff.shift();
            return;
        }

        showStaffMessage("New staff member added successfully.");
    }


    closeStaffModal();

    renderStaffStatistics();
    renderStaffTable();
}


/* =========================================
   10. EDIT STAFF
========================================= */

function editStaffMember(staffId) {

    const staff = maintenanceStaff.find(
        item => item.id === staffId
    );

    if (!staff) return;


    document.getElementById("staffEditId").value = staff.id;

    document.getElementById("staffName").value = staff.name;

    document.getElementById("staffPhone").value = staff.phone;

    document.getElementById("staffPosition").value = staff.position;

    document.getElementById("staffSkill").value = staff.skill;

    document.getElementById("staffStatus").value = staff.status;

    document.getElementById("staffTasks").value = staff.assignedTasks;


    document.getElementById("staffModalTitle").textContent =
        "Edit Staff Member";

    document.getElementById("staffModal").classList.add("show");
}


/* =========================================
   11. DELETE STAFF
========================================= */

function deleteStaffMember(staffId) {

    const staffIndex = maintenanceStaff.findIndex(
        staff => staff.id === staffId
    );

    if (staffIndex === -1) return;

    const staff = maintenanceStaff[staffIndex];

    const confirmed = confirm(
        `Are you sure you want to delete ${staff.name}?`
    );

    if (!confirmed) return;

    const removedStaff = maintenanceStaff.splice(staffIndex, 1)[0];

    if (!saveMaintenanceStaff()) {
        maintenanceStaff.splice(staffIndex, 0, removedStaff);
        return;
    }

    renderStaffStatistics();
    renderStaffTable();

    showStaffMessage("Staff member deleted successfully.");
}


/* =========================================
   12. FEEDBACK MESSAGE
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
    }, 3000);
}


/* =========================================
   13. PAGE EVENTS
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


    // Handle edit and delete buttons.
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


    // Close modal when clicking outside its content.
    document.getElementById("staffModal")
        .addEventListener("click", event => {

            if (event.target.id === "staffModal") {
                closeStaffModal();
            }

        });


    // Close modal using Escape.
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeStaffModal();
        }

    });

}


/* =========================================
   14. START THE PAGE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    loadMaintenanceStaff();

    renderMaintenanceStaffPage();

});
