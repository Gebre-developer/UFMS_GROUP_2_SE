
// ==========================================
// UFMS - USER MANAGEMENT
// ==========================================

// Find the main content area created by layout.js
const mainContent = document.querySelector(".main-content");

// Check that the shared layout is available
if (!mainContent) {
    console.error(
        "Main content area not found. Check createPageLayout() in layout.js."
    );
} else {

    // ======================================
    // USER MANAGEMENT PAGE CONTENT
    // ======================================

    mainContent.insertAdjacentHTML("beforeend", `

        <section class="user-management">

            <!-- Page heading -->
            <div class="user-page-heading">

                <div>
                    <h2>Manage Users</h2>
                    <p>Manage university accounts, roles and access permissions.</p>
                </div>

                <button class="btn btn-primary" id="addUserBtn">
                    <i data-lucide="user-plus"></i>
                    Add New User
                </button>

            </div>


            <!-- Statistics -->
            <div class="user-stats">

                <div class="user-stat-card">
                    <div class="user-stat-icon stat-blue">
                        <i data-lucide="users"></i>
                    </div>
                    <h2 id="totalUsers">0</h2>
                    <p>Total Users</p>
                </div>

                <div class="user-stat-card">
                    <div class="user-stat-icon stat-green">
                        <i data-lucide="user-check"></i>
                    </div>
                    <h2 id="activeUsers">0</h2>
                    <p>Active Users</p>
                </div>

                <div class="user-stat-card">
                    <div class="user-stat-icon stat-orange">
                        <i data-lucide="user-x"></i>
                    </div>
                    <h2 id="inactiveUsers">0</h2>
                    <p>Inactive Users</p>
                </div>

                <div class="user-stat-card">
                    <div class="user-stat-icon stat-purple">
                        <i data-lucide="shield-check"></i>
                    </div>
                    <h2 id="adminUsers">0</h2>
                    <p>Administrators</p>
                </div>

            </div>


            <!-- User directory -->
            <section class="user-directory">

                <div class="directory-heading">
                    <h3>User Directory</h3>
                    <p>View and manage university system accounts.</p>
                </div>


                <!-- Search and filters -->
                <div class="user-filters">

                    <div class="user-search">
                        <input
                            type="search"
                            id="userSearch"
                            placeholder="Search by name or email..."
                        >
                    </div>

                    <select id="roleFilter">
                        <option value="">All Roles</option>
                        <option value="Administrator">Administrator</option>
                        <option value="Facility Manager">Facility Manager</option>
                        <option value="Maintenance Staff">Maintenance Staff</option>
                        <option value="Student">Student</option>
                        <option value="Lecturer">Lecturer</option>
                    </select>

                    <select id="statusFilter">
                        <option value="">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>

                </div>


                <!-- Users table -->
                <div class="user-table-wrapper">

                    <table class="user-table">

                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Role</th>
                                <th>Department</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="userTableBody"></tbody>

                    </table>

                </div>


                <div class="directory-footer">
                    <span id="userCount">Showing 0 users</span>
                    <span>University Facility Management System</span>
                </div>

            </section>

        </section>


        <!-- Add / Edit User Modal -->
        <div class="user-modal" id="userModal">

            <div class="user-modal-content">

                <div class="user-modal-header">
                    <h3 id="modalTitle">Add New User</h3>

                    <button class="close-modal" id="closeModalBtn"
                        type="button">&times;</button>
                </div>

                <form id="userForm">

                    <div class="user-modal-body">

                        <div class="form-group">
                            <label for="userName">Full Name *</label>
                            <input
                                type="text"
                                id="userName"
                                maxlength="80"
                                placeholder="Enter full name"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="userEmail">Email Address *</label>
                            <input
                                type="email"
                                id="userEmail"
                                maxlength="120"
                                placeholder="example@university.edu"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="userRole">User Role *</label>
                            <select id="userRole" required>
                                <option value="">Select role</option>
                                <option value="Administrator">Administrator</option>
                                <option value="Facility Manager">Facility Manager</option>
                                <option value="Maintenance Staff">Maintenance Staff</option>
                                <option value="Student">Student</option>
                                <option value="Lecturer">Lecturer</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="userDepartment">Department *</label>
                            <input
                                type="text"
                                id="userDepartment"
                                maxlength="80"
                                placeholder="Enter department"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="userStatus">Account Status *</label>
                            <select id="userStatus" required>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                    </div>

                    <div class="user-message" id="userMessage"></div>

                    <div class="user-modal-footer">

                        <button
                            type="button"
                            class="btn btn-secondary"
                            id="cancelUserBtn"
                        >
                            Cancel
                        </button>

                        <button type="submit" class="btn btn-primary">
                            Save User
                        </button>

                    </div>

                </form>

            </div>

        </div>

    `);


    // ======================================
    // SAMPLE USERS
    // ======================================

    const defaultUsers = [

        {
            id: 1,
            name: "Abebe Worku",
            email: "abebe@university.edu",
            role: "Administrator",
            department: "ICT Department",
            status: "Active"
        },

        {
            id: 2,
            name: "Hana Bekele",
            email: "hana@university.edu",
            role: "Facility Manager",
            department: "Facility Management",
            status: "Active"
        },

        {
            id: 3,
            name: "Dawit Tesfaye",
            email: "dawit@university.edu",
            role: "Maintenance Staff",
            department: "Maintenance Department",
            status: "Active"
        },

        {
            id: 4,
            name: "Mekdes Alemayehu",
            email: "mekdes@university.edu",
            role: "Student",
            department: "Software Engineering",
            status: "Active"
        },

        {
            id: 5,
            name: "Samuel Getachew",
            email: "samuel@university.edu",
            role: "Lecturer",
            department: "Computer Science",
            status: "Inactive"
        },

        {
            id: 6,
            name: "Biruk Alemu",
            email: "biruk@university.edu",
            role: "Maintenance Staff",
            department: "Electrical Department",
            status: "Active"
        }

    ];


    // ======================================
    // LOAD USERS FROM LOCAL STORAGE
    // ======================================

    let users = [];

    try {

        const savedUsers = localStorage.getItem("ufmsUsers");

        users = savedUsers === null
            ? defaultUsers
            : JSON.parse(savedUsers);

        if (!Array.isArray(users)) {
            users = defaultUsers;
        }

    } catch (error) {

        users = defaultUsers;

    }

    saveUsers();


    // ======================================
    // ELEMENTS
    // ======================================

    const userTableBody =
        document.getElementById("userTableBody");

    const userModal =
        document.getElementById("userModal");

    const userForm =
        document.getElementById("userForm");

    const userSearch =
        document.getElementById("userSearch");

    const roleFilter =
        document.getElementById("roleFilter");

    const statusFilter =
        document.getElementById("statusFilter");

    const userMessage =
        document.getElementById("userMessage");

    let editingUserId = null;


    // ======================================
    // SAVE USERS
    // ======================================

    function saveUsers() {

        try {

            localStorage.setItem(
                "ufmsUsers",
                JSON.stringify(users)
            );

            return true;

        } catch (error) {

            console.error("Unable to save users:", error);

            return false;

        }

    }


    // ======================================
    // DISPLAY USERS
    // ======================================

    function displayUsers() {

        const searchText = userSearch.value
            .trim()
            .toLowerCase();

        const selectedRole = roleFilter.value;
        const selectedStatus = statusFilter.value;

        const filteredUsers = users.filter(function (user) {

            const matchesSearch =
                user.name.toLowerCase().includes(searchText) ||
                user.email.toLowerCase().includes(searchText);

            const matchesRole =
                selectedRole === "" ||
                user.role === selectedRole;

            const matchesStatus =
                selectedStatus === "" ||
                user.status === selectedStatus;

            return matchesSearch && matchesRole && matchesStatus;

        });


        userTableBody.replaceChildren();


        if (filteredUsers.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.className = "user-empty";
            cell.textContent = "No users found.";

            row.appendChild(cell);
            userTableBody.appendChild(row);

        }


        filteredUsers.forEach(function (user) {

            const row = document.createElement("tr");

            // User information
            const userCell = document.createElement("td");

            const userInfo = document.createElement("div");
            userInfo.className = "user-info";

            const avatar = document.createElement("div");
            avatar.className = "user-avatar";
            avatar.textContent = user.name.charAt(0).toUpperCase();

            const details = document.createElement("div");

            const name = document.createElement("div");
            name.className = "user-name";
            name.textContent = user.name;

            const email = document.createElement("div");
            email.className = "user-email";
            email.textContent = user.email;

            details.append(name, email);
            userInfo.append(avatar, details);
            userCell.appendChild(userInfo);


            // Role
            const roleCell = document.createElement("td");

            const roleBadge = document.createElement("span");
            roleBadge.className =
                "role-badge " + getRoleClass(user.role);

            roleBadge.textContent = user.role;

            roleCell.appendChild(roleBadge);


            // Department
            const departmentCell = document.createElement("td");
            departmentCell.textContent = user.department;


            // Status
            const statusCell = document.createElement("td");

            const statusLabel = document.createElement("span");

            statusLabel.className =
                "account-status " +
                (user.status === "Active"
                    ? "account-active"
                    : "account-inactive");

            statusLabel.textContent = user.status;

            statusCell.appendChild(statusLabel);


            // Actions
            const actionsCell = document.createElement("td");

            const actions = document.createElement("div");
            actions.className = "user-actions";

            const editButton = document.createElement("button");
            editButton.className = "action-btn";
            editButton.type = "button";
            editButton.title = "Edit User";
            editButton.dataset.action = "edit";
            editButton.dataset.id = user.id;

            const editIcon = document.createElement("i");
            editIcon.setAttribute("data-lucide", "pencil");

            editButton.appendChild(editIcon);


            const deleteButton = document.createElement("button");
            deleteButton.className = "action-btn delete-btn";
            deleteButton.type = "button";
            deleteButton.title = "Delete User";
            deleteButton.dataset.action = "delete";
            deleteButton.dataset.id = user.id;

            const deleteIcon = document.createElement("i");
            deleteIcon.setAttribute("data-lucide", "trash-2");

            deleteButton.appendChild(deleteIcon);

            actions.append(editButton, deleteButton);
            actionsCell.appendChild(actions);


            row.append(
                userCell,
                roleCell,
                departmentCell,
                statusCell,
                actionsCell
            );

            userTableBody.appendChild(row);

        });


        // Update statistics
        updateStatistics();

        document.getElementById("userCount").textContent =
            `Showing ${filteredUsers.length} of ${users.length} users`;


        // Refresh icons
        if (window.lucide) {
            lucide.createIcons();
        }

    }


    // ======================================
    // GET ROLE CSS CLASS
    // ======================================

    function getRoleClass(role) {

        const roleClasses = {
            "Administrator": "role-admin",
            "Facility Manager": "role-manager",
            "Maintenance Staff": "role-maintenance",
            "Student": "role-student",
            "Lecturer": "role-lecturer"
        };

        return roleClasses[role] || "";

    }


    // ======================================
    // UPDATE STATISTICS
    // ======================================

    function updateStatistics() {

        document.getElementById("totalUsers").textContent =
            users.length;

        document.getElementById("activeUsers").textContent =
            users.filter(user => user.status === "Active").length;

        document.getElementById("inactiveUsers").textContent =
            users.filter(user => user.status === "Inactive").length;

        document.getElementById("adminUsers").textContent =
            users.filter(user => user.role === "Administrator").length;

    }


    // ======================================
    // OPEN USER MODAL
    // ======================================

    function openUserModal(user = null) {

        userForm.reset();

        editingUserId = user ? user.id : null;

        document.getElementById("modalTitle").textContent =
            user ? "Edit User" : "Add New User";

        if (user) {

            document.getElementById("userName").value = user.name;
            document.getElementById("userEmail").value = user.email;
            document.getElementById("userRole").value = user.role;
            document.getElementById("userDepartment").value = user.department;
            document.getElementById("userStatus").value = user.status;

        }

        userMessage.textContent = "";
        userMessage.className = "user-message";

        userModal.classList.add("show");

    }


    // ======================================
    // CLOSE USER MODAL
    // ======================================

    function closeUserModal() {

        userModal.classList.remove("show");

        userForm.reset();

        editingUserId = null;

    }


    // ======================================
    // ADD OR UPDATE USER
    // ======================================

    userForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name =
            document.getElementById("userName").value.trim();

        const email =
            document.getElementById("userEmail").value.trim().toLowerCase();

        const role =
            document.getElementById("userRole").value;

        const department =
            document.getElementById("userDepartment").value.trim();

        const status =
            document.getElementById("userStatus").value;


        // Check duplicate email
        const duplicateEmail = users.some(function (user) {

            return user.email.toLowerCase() === email &&
                user.id !== editingUserId;

        });

        if (duplicateEmail) {

            userMessage.textContent =
                "This email address is already registered.";

            userMessage.className = "user-message error";

            return;

        }


        let updatedUsers;

        if (editingUserId !== null) {

            updatedUsers = users.map(function (user) {

                if (user.id === editingUserId) {

                    return {
                        ...user,
                        name,
                        email,
                        role,
                        department,
                        status
                    };

                }

                return user;

            });

        } else {

            const newUser = {

                id: Date.now(),
                name,
                email,
                role,
                department,
                status

            };

            updatedUsers = [newUser, ...users];

        }


        const previousUsers = users;
        users = updatedUsers;

        if (!saveUsers()) {

            users = previousUsers;

            userMessage.textContent =
                "Unable to save user. Browser storage may be full.";

            userMessage.className = "user-message error";

            return;

        }


        closeUserModal();

        displayUsers();

    });


    // ======================================
    // BUTTON EVENTS
    // ======================================

    document.getElementById("addUserBtn")
        .addEventListener("click", function () {

            openUserModal();

        });


    document.getElementById("closeModalBtn")
        .addEventListener("click", closeUserModal);


    document.getElementById("cancelUserBtn")
        .addEventListener("click", closeUserModal);


    // Close modal by clicking outside
    userModal.addEventListener("click", function (event) {

        if (event.target === userModal) {
            closeUserModal();
        }

    });


    // ======================================
    // EDIT AND DELETE EVENTS
    // ======================================

    userTableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const userId = Number(button.dataset.id);

        const selectedUser = users.find(function (user) {

            return user.id === userId;

        });

        if (!selectedUser) return;


        // Edit user
        if (button.dataset.action === "edit") {

            openUserModal(selectedUser);

        }


        // Delete user
        if (button.dataset.action === "delete") {

            const confirmed = confirm(
                `Are you sure you want to delete ${selectedUser.name}?`
            );

            if (!confirmed) return;

            const previousUsers = users;

            users = users.filter(function (user) {

                return user.id !== userId;

            });

            if (!saveUsers()) {

                users = previousUsers;

                alert("Unable to delete user. Please try again.");

                return;

            }

            displayUsers();

        }

    });


    // ======================================
    // SEARCH AND FILTER EVENTS
    // ======================================

    userSearch.addEventListener("input", displayUsers);

    roleFilter.addEventListener("change", displayUsers);

    statusFilter.addEventListener("change", displayUsers);


    // ======================================
    // INITIALIZE PAGE
    // ======================================

    displayUsers();

    if (window.lucide) {
        lucide.createIcons();
    }

}
