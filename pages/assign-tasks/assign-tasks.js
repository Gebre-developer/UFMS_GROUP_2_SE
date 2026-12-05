// =====================================
// UFMS ASSIGN TASKS PAGE
// =====================================


// Demo maintenance staff
const maintenanceStaff = [
    {
        id: 1,
        name: "Dawit Mekonnen",
        department: "Electrical"
    },
    {
        id: 2,
        name: "Abebe Tadesse",
        department: "Plumbing"
    },
    {
        id: 3,
        name: "Mekdes Alemayehu",
        department: "General Maintenance"
    }
];


// Demo maintenance requests
const availableRequests = [
    {
        id: "REQ-1001",
        title: "Broken classroom lighting"
    },
    {
        id: "REQ-1002",
        title: "Water leakage in laboratory"
    },
    {
        id: "REQ-1003",
        title: "Damaged classroom door"
    }
];


// Load assigned tasks
function getTasks() {
    return JSON.parse(
        localStorage.getItem("ufmsAssignedTasks") || "[]"
    );
}


// Save assigned tasks
function saveTasks(tasks) {
    localStorage.setItem(
        "ufmsAssignedTasks",
        JSON.stringify(tasks)
    );
}


// Display page
function displayAssignTasks() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area was not found.");
        return;
    }

    mainContent.insertAdjacentHTML("beforeend", `

        <div class="assign-container">

            <!-- Statistics -->
            <div class="task-stats">

                <div class="task-stat-card">
                    <small>Total Assigned Tasks</small>
                    <h2 id="totalTasks">0</h2>
                </div>

                <div class="task-stat-card">
                    <small>In Progress</small>
                    <h2 id="progressTasks">0</h2>
                </div>

                <div class="task-stat-card">
                    <small>Completed</small>
                    <h2 id="completedTasks">0</h2>
                </div>

            </div>


            <div class="assign-grid">

                <!-- Assignment form -->
                <section class="assign-card">

                    <h3>Assign New Task</h3>

                    <p class="assign-description">
                        Select a maintenance request and assign it to a staff member.
                    </p>

                    <form class="assign-form" id="assignForm">

                        <div class="form-group">
                            <label for="requestId">Maintenance Request</label>

                            <select
                                id="requestId"
                                class="form-control"
                                required
                            >
                                <option value="">Select a request</option>
                                ${availableRequests.map(request => `
                                    <option value="${request.id}">
                                        ${request.id} - ${request.title}
                                    </option>
                                `).join("")}
                            </select>
                        </div>


                        <div class="form-group">
                            <label for="staffId">Assign to Staff</label>

                            <select
                                id="staffId"
                                class="form-control"
                                required
                            >
                                <option value="">Select maintenance staff</option>
                                ${maintenanceStaff.map(staff => `
                                    <option value="${staff.id}">
                                        ${staff.name} - ${staff.department}
                                    </option>
                                `).join("")}
                            </select>
                        </div>


                        <div class="form-group">
                            <label for="priority">Priority</label>

                            <select id="priority" class="form-control" required>
                                <option value="High">High</option>
                                <option value="Medium" selected>Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>


                        <div class="form-group">
                            <label for="deadline">Deadline</label>

                            <input
                                type="date"
                                id="deadline"
                                class="form-control"
                                required
                            >
                        </div>


                        <div class="form-group">
                            <label for="taskNote">Additional Instructions</label>

                            <textarea
                                id="taskNote"
                                class="form-control"
                                placeholder="Enter task instructions..."
                            ></textarea>
                        </div>


                        <button type="submit" class="btn btn-primary">
                            Assign Task
                        </button>

                        <p class="task-message" id="assignMessage"></p>

                    </form>

                </section>


                <!-- Assigned tasks -->
                <section class="assign-card">

                    <h3>Assigned Tasks</h3>

                    <p class="assign-description">
                        View and manage tasks assigned to maintenance staff.
                    </p>

                    <div class="task-toolbar">

                        <input
                            type="search"
                            id="taskSearch"
                            placeholder="Search tasks..."
                        >

                        <select id="taskFilter">
                            <option value="All">All Tasks</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>

                    </div>

                    <div class="task-table-wrapper">
                        <table class="task-table">

                            <thead>
                                <tr>
                                    <th>Request</th>
                                    <th>Staff</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody id="taskTableBody"></tbody>

                        </table>
                    </div>

                </section>

            </div>

        </div>

    `);


    // Set minimum deadline to today
    const deadline = document.getElementById("deadline");

    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    deadline.min = localDate;


    // Attach events
    document.getElementById("assignForm")
        .addEventListener("submit", handleTaskAssignment);

    document.getElementById("taskSearch")
        .addEventListener("input", displayTasks);

    document.getElementById("taskFilter")
        .addEventListener("change", displayTasks);


    displayTasks();
}


// Assign a new task
function handleTaskAssignment(event) {
    event.preventDefault();

    const requestId = document.getElementById("requestId").value;
    const staffId = Number(document.getElementById("staffId").value);
    const priority = document.getElementById("priority").value;
    const deadline = document.getElementById("deadline").value;
    const note = document.getElementById("taskNote").value.trim();

    const request = availableRequests.find(
        item => item.id === requestId
    );

    const staff = maintenanceStaff.find(
        item => item.id === staffId
    );

    if (!request || !staff) {
        showAssignMessage("Please select a valid request and staff member.");
        return;
    }

    const tasks = getTasks();

    // Prevent duplicate assignment of the same request
    const alreadyAssigned = tasks.some(
        task => task.requestId === requestId
    );

    if (alreadyAssigned) {
        showAssignMessage("This request has already been assigned.");
        return;
    }

    const newTask = {
        id: Date.now(),
        requestId: request.id,
        requestTitle: request.title,
        staffId: staff.id,
        staffName: staff.name,
        department: staff.department,
        priority,
        deadline,
        note,
        status: "Assigned",
        assignedDate: new Date().toLocaleDateString()
    };

    tasks.push(newTask);

    saveTasks(tasks);

    document.getElementById("assignForm").reset();

    showAssignMessage("Task assigned successfully.");

    displayTasks();
}


// Display assigned tasks
function displayTasks() {
    const tasks = getTasks();

    const searchText = document.getElementById("taskSearch")
        .value.toLowerCase();

    const filter = document.getElementById("taskFilter").value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.requestTitle.toLowerCase().includes(searchText) ||
            task.staffName.toLowerCase().includes(searchText) ||
            task.requestId.toLowerCase().includes(searchText);

        const matchesFilter =
            filter === "All" || task.status === filter;

        return matchesSearch && matchesFilter;
    });


    const tableBody = document.getElementById("taskTableBody");

    if (filteredTasks.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="task-empty">
                    No assigned tasks found.
                </td>
            </tr>
        `;
    } else {
        tableBody.innerHTML = filteredTasks.map(task => `
            <tr>
                <td>
                    <strong>${escapeHTML(task.requestId)}</strong><br>
                    ${escapeHTML(task.requestTitle)}
                </td>

                <td>${escapeHTML(task.staffName)}</td>

                <td>
                    <span class="task-priority ${task.priority.toLowerCase()}">
                        ${escapeHTML(task.priority)}
                    </span>
                </td>

                <td>
                    <span class="task-status ${getTaskStatusClass(task.status)}">
                        ${escapeHTML(task.status)}
                    </span>
                </td>

                <td>
                    <button
                        class="task-action"
                        data-task-id="${task.id}"
                        type="button"
                    >
                        Update
                    </button>
                </td>
            </tr>
        `).join("");
    }


    // Update statistics
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("progressTasks").textContent =
        tasks.filter(task => task.status === "In Progress").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;


    // Attach update buttons
    document.querySelectorAll(".task-action").forEach(button => {
        button.addEventListener("click", () => {
            updateTaskStatus(Number(button.dataset.taskId));
        });
    });
}


// Update task status
function updateTaskStatus(taskId) {
    const tasks = getTasks();

    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return;
    }

    const newStatus = prompt(
        "Enter new status: Assigned, In Progress, or Completed",
        task.status
    );

    if (newStatus === null) {
        return;
    }

    const validStatuses = [
        "Assigned",
        "In Progress",
        "Completed"
    ];

    const selectedStatus = validStatuses.find(
        status => status.toLowerCase() === newStatus.trim().toLowerCase()
    );

    if (!selectedStatus) {
        alert("Please enter a valid task status.");
        return;
    }

    task.status = selectedStatus;

    saveTasks(tasks);

    displayTasks();
}


// Get CSS class for status
function getTaskStatusClass(status) {
    if (status === "Completed") {
        return "completed";
    }

    if (status === "In Progress") {
        return "progress";
    }

    return "assigned";
}


// Show assignment message
function showAssignMessage(message) {
    document.getElementById("assignMessage").textContent = message;
}


// Prevent HTML injection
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
displayAssignTasks();