
/* =========================================
   USER MANAGEMENT
   Connected to PHP Backend and Neon Database
========================================= */

const USER_API = `${AUTH_CONFIG.apiBaseUrl}/api`;

let users = [];
let editingUserId = null;

/* =========================================
   1. PAGE CONTENT
========================================= */

document.querySelector(".main-content").innerHTML = `
    <div class="page-header">
        <div>
            <h1>Manage Users</h1>
            <p>Manage system users, roles, and account status.</p>
        </div>

        <button class="btn btn-primary" id="addUserBtn">
            <i data-lucide="user-plus"></i>
            Add New User
        </button>
    </div>

    <div id="userMessage"></div>

    <div class="stats-grid">
        <div class="stat-card">
            <div class="stat-icon">
                <i data-lucide="users"></i>
            </div>
            <div>
                <h3 id="totalUsers">0</h3>
                <p>Total Users</p>
            </div>
        </div>

        <div class="stat-card">
            <div class="stat-icon">
                <i data-lucide="user-check"></i>
            </div>
            <div>
                <h3 id="activeUsers">0</h3>
                <p>Active Users</p>
            </div>
        </div>

        <div class="stat-card">
            <div class="stat-icon">
                <i data-lucide="user-x"></i>
            </div>
            <div>
                <h3 id="inactiveUsers">0</h3>
                <p>Inactive Users</p>
            </div>
        </div>

        <div class="stat-card">
            <div class="stat-icon">
                <i data-lucide="shield-check"></i>
            </div>
            <div>
                <h3 id="adminUsers">0</h3>
                <p>Administrators</p>
            </div>
        </div>
    </div>

    <div class="content-card">
        <div class="section-header">
            <div>
                <h2>User Directory</h2>
                <p>Search and manage registered users.</p>
            </div>
        </div>

        <div class="filter-bar">
            <div class="search-box">
                <i data-lucide="search"></i>
                <input
                    type="text"
                    id="userSearch"
                    placeholder="Search by name or email..."
                >
            </div>

            <select id="roleFilter">
                <option value="">All Roles</option>
                <option value="admin">Administrator</option>
                <option value="staff">Maintenance Staff</option>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
            </select>

            <select id="statusFilter">
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
            </select>
        </div>

        <div class="table-responsive">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Role</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody id="usersTableBody">
                    <tr>
                        <td colspan="5">Loading users...</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>

    <!-- ADD / EDIT USER MODAL -->

    <div class="modal" id="userModal">
        <div class="modal-content">

            <div class="modal-header">
                <h2 id="userModalTitle">Add New User</h2>

                <button type="button" class="modal-close" id="closeUserModal">
                    &times;
                </button>
            </div>

            <form id="userForm">

                <div class="form-group">
                    <label for="userFullName">Full Name</label>
                    <input
                        type="text"
                        id="userFullName"
                        required
                        maxlength="80"
                        placeholder="Enter full name"
                    >
                </div>

                <div class="form-group">
                    <label for="userEmail">Email Address</label>
                    <input
                        type="email"
                        id="userEmail"
                        required
                        maxlength="120"
                        placeholder="Enter email address"
                    >
                </div>

                <div class="form-group">
                    <label for="userDepartment">Department</label>
                    <input
                        type="text"
                        id="userDepartment"
                        required
                        maxlength="80"
                        placeholder="Enter department"
                    >
                </div>

                <div class="form-group">
                    <label for="userRole">User Role</label>

                    <select id="userRole" required>
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="staff">Maintenance Staff</option>
                        <option value="admin">Administrator</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="userStatus">Account Status</label>

                    <select id="userStatus" required>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>

                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary"
                        id="cancelUserBtn">
                        Cancel
                    </button>

                    <button type="submit" class="btn btn-primary"
                        id="saveUserBtn">
                        Save User
                    </button>
                </div>

            </form>
        </div>
    </div>
`;

/* =========================================
   2. API REQUEST FUNCTION
========================================= */

async function userApi(endpoint, options = {}) {
    const response = await fetch(`${USER_API}${endpoint}`, {
        ...options,
        credentials: "include",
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
        throw new Error(
            result.message || `Request failed (${response.status}).`
        );
    }

    return result;
}

/* =========================================
   3. LOAD USERS FROM DATABASE
========================================= */

async function loadUsers() {
    const tableBody = document.getElementById("usersTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="5">Loading users...</td>
        </tr>
    `;

    try {
        const result = await userApi("/users");

        users = result.data?.users || [];

        renderUsers();
        updateUserStatistics();

    } catch (error) {
        console.error("Loading users failed:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    ${escapeUserText(error.message)}
                </td>
            </tr>
        `;

        users = [];
        updateUserStatistics();
        showUserMessage(error.message, "error");
    }
}

/* =========================================
   4. DISPLAY USERS
========================================= */

function renderUsers() {
    const tableBody = document.getElementById("usersTableBody");

    const searchText = document
        .getElementById("userSearch")
        .value.toLowerCase()
        .trim();

    const selectedRole = document.getElementById("roleFilter").value;
    const selectedStatus = document.getElementById("statusFilter").value;

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            (user.full_name || "").toLowerCase().includes(searchText) ||
            (user.email || "").toLowerCase().includes(searchText);

        const matchesRole =
            !selectedRole || user.role === selectedRole;

        const matchesStatus =
            !selectedStatus || user.status === selectedStatus;

        return matchesSearch && matchesRole && matchesStatus;
    });

    if (filteredUsers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5">No users found.</td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = filteredUsers.map(user => `
        <tr>
            <td>
                <div class="user-info">
                    <div class="user-avatar">
                        ${escapeUserText(
        (user.full_name || "U").charAt(0).toUpperCase()
    )}
                    </div>

                    <div>
                        <strong>
                            ${escapeUserText(user.full_name)}
                        </strong>

                        <small>
                            ${escapeUserText(user.email)}
                        </small>
                    </div>
                </div>
            </td>

            <td>
                <span class="role-badge role-${escapeUserText(user.role)}">
                    ${escapeUserText(getRoleLabel(user.role))}
                </span>
            </td>

            <td>
                ${escapeUserText(user.department || "Not specified")}
            </td>

            <td>
                <span class="status-badge status-${escapeUserText(user.status)}">
                    ${escapeUserText(getStatusLabel(user.status))}
                </span>
            </td>

            <td>
                <div class="action-buttons">

                    <button
                        type="button"
                        class="btn-icon edit-user-btn"
                        data-id="${Number(user.id)}"
                        title="Edit User"
                    >
                        <i data-lucide="edit"></i>
                    </button>

                    <button
                        type="button"
                        class="btn-icon delete-user-btn"
                        data-id="${Number(user.id)}"
                        title="Delete User"
                    >
                        <i data-lucide="trash-2"></i>
                    </button>

                </div>
            </td>
        </tr>
    `).join("");

    refreshUserIcons();
}

/* =========================================
   5. USER STATISTICS
========================================= */

function updateUserStatistics() {
    document.getElementById("totalUsers").textContent = users.length;

    document.getElementById("activeUsers").textContent =
        users.filter(user => user.status === "active").length;

    document.getElementById("inactiveUsers").textContent =
        users.filter(user => user.status === "inactive").length;

    document.getElementById("adminUsers").textContent =
        users.filter(user => user.role === "admin").length;
}

/* =========================================
   6. ROLE AND STATUS LABELS
========================================= */

function getRoleLabel(role) {
    const roles = {
        admin: "Administrator",
        staff: "Maintenance Staff",
        student: "Student",
        faculty: "Faculty"
    };

    return roles[role] || "Unknown Role";
}

function getStatusLabel(status) {
    const statuses = {
        active: "Active",
        inactive: "Inactive"
    };

    return statuses[status] || "Unknown";
}

/* =========================================
   7. OPEN USER MODAL
========================================= */

function openUserModal(user = null) {
    const modal = document.getElementById("userModal");
    const form = document.getElementById("userForm");

    form.reset();

    editingUserId = user ? Number(user.id) : null;

    document.getElementById("userModalTitle").textContent =
        user ? "Edit User" : "Add New User";

    document.getElementById("saveUserBtn").textContent =
        user ? "Update User" : "Save User";

    if (user) {
        document.getElementById("userFullName").value =
            user.full_name || "";

        document.getElementById("userEmail").value =
            user.email || "";

        document.getElementById("userDepartment").value =
            user.department || "";

        document.getElementById("userRole").value =
            user.role || "student";

        document.getElementById("userStatus").value =
            user.status || "active";
    } else {
        document.getElementById("userRole").value = "student";
        document.getElementById("userStatus").value = "active";
    }

    modal.classList.add("active");
}

/* =========================================
   8. CLOSE USER MODAL
========================================= */

function closeUserModal() {
    document.getElementById("userModal").classList.remove("active");

    document.getElementById("userForm").reset();

    editingUserId = null;
}

/* =========================================
   9. SAVE USER
========================================= */

async function saveUser(event) {
    event.preventDefault();

    const saveButton = document.getElementById("saveUserBtn");

    const userData = {
        full_name: document.getElementById("userFullName").value.trim(),
        email: document.getElementById("userEmail").value.trim(),
        department: document.getElementById("userDepartment").value.trim(),
        role: document.getElementById("userRole").value,
        status: document.getElementById("userStatus").value
    };

    if (
        !userData.full_name ||
        !userData.email ||
        !userData.department
    ) {
        showUserMessage("Please complete all required fields.", "error");
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        if (editingUserId) {
            // UPDATE EXISTING USER

            await userApi("/users", {
                method: "PUT",
                body: JSON.stringify({
                    id: editingUserId,
                    ...userData
                })
            });

            closeUserModal();

            showUserMessage("User updated successfully.", "success");

        } else {
            // CREATE NEW USER

            const result = await userApi("/users", {
                method: "POST",
                body: JSON.stringify(userData)
            });

            const temporaryPassword =
                result.data?.temporary_password;

            closeUserModal();

            if (temporaryPassword) {
                alert(
                    "User created successfully.\n\n" +
                    "Temporary password:\n" +
                    temporaryPassword +
                    "\n\nCopy and securely provide this password to the user."
                );
            }

            showUserMessage(
                "User created successfully.",
                "success"
            );
        }

        await loadUsers();

    } catch (error) {
        console.error("Saving user failed:", error);

        showUserMessage(error.message, "error");

    } finally {
        saveButton.disabled = false;

        saveButton.textContent =
            editingUserId ? "Update User" : "Save User";
    }
}

/* =========================================
   10. DELETE USER
========================================= */

async function deleteUser(userId) {
    const user = users.find(item => Number(item.id) === Number(userId));

    if (!user) {
        showUserMessage("User not found.", "error");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete ${user.full_name}?`
    );

    if (!confirmed) return;

    try {
        await userApi("/users", {
            method: "DELETE",
            body: JSON.stringify({
                id: Number(userId)
            })
        });

        showUserMessage("User deleted successfully.", "success");

        await loadUsers();

    } catch (error) {
        console.error("Deleting user failed:", error);

        showUserMessage(error.message, "error");
    }
}

/* =========================================
   11. MESSAGE DISPLAY
========================================= */

function showUserMessage(message, type = "success") {
    const messageBox = document.getElementById("userMessage");

    messageBox.textContent = message;

    messageBox.className = `alert alert-${type}`;

    messageBox.style.display = "block";

    window.clearTimeout(showUserMessage.timeout);

    showUserMessage.timeout = window.setTimeout(() => {
        messageBox.style.display = "none";
    }, 5000);
}

/* =========================================
   12. SAFE TEXT OUTPUT
========================================= */

function escapeUserText(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}

/* =========================================
   13. REFRESH LUCIDE ICONS
========================================= */

function refreshUserIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

/* =========================================
   14. EVENT LISTENERS
========================================= */

function initializeUserManagement() {

    // Add user
    document.getElementById("addUserBtn")
        .addEventListener("click", () => openUserModal());

    // Close modal
    document.getElementById("closeUserModal")
        .addEventListener("click", closeUserModal);

    document.getElementById("cancelUserBtn")
        .addEventListener("click", closeUserModal);

    // Submit form
    document.getElementById("userForm")
        .addEventListener("submit", saveUser);

    // Search
    document.getElementById("userSearch")
        .addEventListener("input", renderUsers);

    // Role filter
    document.getElementById("roleFilter")
        .addEventListener("change", renderUsers);

    // Status filter
    document.getElementById("statusFilter")
        .addEventListener("change", renderUsers);

    // Edit and delete buttons
    document.getElementById("usersTableBody")
        .addEventListener("click", event => {

            const editButton = event.target.closest(".edit-user-btn");
            const deleteButton = event.target.closest(".delete-user-btn");

            if (editButton) {
                const userId = Number(editButton.dataset.id);

                const selectedUser = users.find(
                    user => Number(user.id) === userId
                );

                if (selectedUser) {
                    openUserModal(selectedUser);
                }
            }

            if (deleteButton) {
                const userId = Number(deleteButton.dataset.id);

                deleteUser(userId);
            }
        });

    // Close modal when clicking outside
    document.getElementById("userModal")
        .addEventListener("click", event => {
            if (event.target.id === "userModal") {
                closeUserModal();
            }
        });

    // Load real database users
    loadUsers();

    refreshUserIcons();
}

/* =========================================
   15. START PAGE
========================================= */

initializeUserManagement();
