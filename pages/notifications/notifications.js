
// ==========================================
// UFMS - NOTIFICATIONS
// ==========================================

// Get main content area
const mainContent = document.querySelector(".main-content");

if (!mainContent) {

    console.error("Main content area not found.");

} else {

    // ======================================
    // PAGE CONTENT
    // ======================================

    mainContent.insertAdjacentHTML("beforeend", `

        <section class="notifications-page">

            <div class="notification-heading">
                <div>
                    <h2>All Notifications</h2>
                    <p>View important updates and system activities.</p>
                </div>

                <button class="btn btn-primary" id="markAllRead">
                    <i data-lucide="check-check"></i>
                    Mark All as Read
                </button>
            </div>


            <!-- Statistics -->
            <div class="notification-stats">

                <div class="notification-stat">
                    <div class="stat-icon icon-blue">
                        <i data-lucide="bell"></i>
                    </div>
                    <h2 id="totalNotifications">0</h2>
                    <p>Total Notifications</p>
                </div>

                <div class="notification-stat">
                    <div class="stat-icon icon-orange">
                        <i data-lucide="mail"></i>
                    </div>
                    <h2 id="unreadNotifications">0</h2>
                    <p>Unread Notifications</p>
                </div>

                <div class="notification-stat">
                    <div class="stat-icon icon-green">
                        <i data-lucide="check-circle"></i>
                    </div>
                    <h2 id="readNotifications">0</h2>
                    <p>Read Notifications</p>
                </div>

            </div>


            <!-- Notification list -->
            <section class="notification-container">

                <div class="notification-toolbar">

                    <div>
                        <h3>Recent Activities</h3>
                        <p>Updates from your university management system.</p>
                    </div>

                    <div class="notification-filters">

                        <select id="notificationFilter">
                            <option value="all">All Notifications</option>
                            <option value="unread">Unread</option>
                            <option value="read">Read</option>
                        </select>

                        <select id="notificationType">
                            <option value="all">All Types</option>
                            <option value="maintenance">Maintenance</option>
                            <option value="task">Task</option>
                            <option value="system">System</option>
                            <option value="success">Completed</option>
                        </select>

                    </div>

                </div>

                <div class="notification-list" id="notificationList"></div>

            </section>

        </section>

    `);


    // ======================================
    // SAMPLE NOTIFICATIONS
    // ======================================

    const defaultNotifications = [

        {
            id: 1,
            title: "New Maintenance Request",
            message: "A new water leakage problem was reported in the Engineering Building.",
            type: "maintenance",
            time: "Today, 09:30 AM",
            read: false
        },

        {
            id: 2,
            title: "New Task Assigned",
            message: "A maintenance task has been assigned to the electrical maintenance team.",
            type: "task",
            time: "Today, 08:45 AM",
            read: false
        },

        {
            id: 3,
            title: "Maintenance Completed",
            message: "The classroom lighting problem has been successfully resolved.",
            type: "success",
            time: "Yesterday, 03:20 PM",
            read: true
        },

        {
            id: 4,
            title: "System Update",
            message: "The university facility management system has been updated.",
            type: "system",
            time: "Yesterday, 11:15 AM",
            read: false
        },

        {
            id: 5,
            title: "Maintenance Request Received",
            message: "Your reported furniture damage has been received for review.",
            type: "maintenance",
            time: "Monday, 10:00 AM",
            read: true
        }

    ];


    // ======================================
    // LOAD NOTIFICATIONS
    // ======================================

    let notifications = [];

    try {

        const savedNotifications =
            localStorage.getItem("ufmsNotifications");

        notifications = savedNotifications === null
            ? defaultNotifications
            : JSON.parse(savedNotifications);

        if (!Array.isArray(notifications)) {
            notifications = defaultNotifications;
        }

    } catch (error) {

        notifications = defaultNotifications;

    }


    // ======================================
    // SAVE NOTIFICATIONS
    // ======================================

    function saveNotifications() {

        try {

            localStorage.setItem(
                "ufmsNotifications",
                JSON.stringify(notifications)
            );

            return true;

        } catch (error) {

            console.error("Could not save notifications:", error);

            return false;

        }

    }

    saveNotifications();


    // ======================================
    // GET HTML ELEMENTS
    // ======================================

    const notificationList =
        document.getElementById("notificationList");

    const notificationFilter =
        document.getElementById("notificationFilter");

    const notificationType =
        document.getElementById("notificationType");


    // ======================================
    // NOTIFICATION ICONS
    // ======================================

    function getNotificationIcon(type) {

        const icons = {
            maintenance: "wrench",
            task: "clipboard-list",
            system: "settings",
            success: "check-circle"
        };

        return icons[type] || "bell";

    }


    // ======================================
    // DISPLAY NOTIFICATIONS
    // ======================================

    function displayNotifications() {

        notificationList.replaceChildren();

        const selectedStatus = notificationFilter.value;
        const selectedType = notificationType.value;

        const filteredNotifications = notifications.filter(
            function (notification) {

                const matchesStatus =
                    selectedStatus === "all" ||
                    (selectedStatus === "read" && notification.read) ||
                    (selectedStatus === "unread" && !notification.read);

                const matchesType =
                    selectedType === "all" ||
                    notification.type === selectedType;

                return matchesStatus && matchesType;

            }
        );


        if (filteredNotifications.length === 0) {

            const emptyMessage = document.createElement("div");

            emptyMessage.className = "notification-empty";

            const icon = document.createElement("i");
            icon.setAttribute("data-lucide", "bell-off");

            const message = document.createElement("p");
            message.textContent = "No notifications found.";

            emptyMessage.append(icon, message);

            notificationList.appendChild(emptyMessage);

        }


        filteredNotifications.forEach(function (notification) {

            const item = document.createElement("div");

            item.className = "notification-item";

            if (!notification.read) {
                item.classList.add("unread");
            }


            // Icon
            const iconContainer = document.createElement("div");

            iconContainer.className =
                "notification-icon type-" + notification.type;

            const icon = document.createElement("i");

            icon.setAttribute(
                "data-lucide",
                getNotificationIcon(notification.type)
            );

            iconContainer.appendChild(icon);


            // Notification information
            const content = document.createElement("div");

            content.className = "notification-content";

            const title = document.createElement("h4");
            title.textContent = notification.title;

            const description = document.createElement("p");
            description.textContent = notification.message;

            const time = document.createElement("span");
            time.className = "notification-time";
            time.textContent = notification.time;

            content.append(title, description, time);


            // Actions
            const actions = document.createElement("div");

            actions.className = "notification-actions";

            const readButton = document.createElement("button");

            readButton.className = "notification-action";
            readButton.type = "button";

            readButton.title = notification.read
                ? "Mark as unread"
                : "Mark as read";

            readButton.dataset.action = "toggle";
            readButton.dataset.id = notification.id;

            const readIcon = document.createElement("i");

            readIcon.setAttribute(
                "data-lucide",
                notification.read ? "mail" : "mail-open"
            );

            readButton.appendChild(readIcon);


            const deleteButton = document.createElement("button");

            deleteButton.className = "notification-action";
            deleteButton.type = "button";
            deleteButton.title = "Delete notification";

            deleteButton.dataset.action = "delete";
            deleteButton.dataset.id = notification.id;

            const deleteIcon = document.createElement("i");

            deleteIcon.setAttribute("data-lucide", "trash-2");

            deleteButton.appendChild(deleteIcon);

            actions.append(readButton, deleteButton);

            item.append(iconContainer, content, actions);

            notificationList.appendChild(item);

        });


        updateStatistics();

        if (window.lucide) {
            lucide.createIcons();
        }

    }


    // ======================================
    // UPDATE STATISTICS
    // ======================================

    function updateStatistics() {

        const total = notifications.length;

        const unread = notifications.filter(
            notification => !notification.read
        ).length;

        const read = total - unread;

        document.getElementById("totalNotifications").textContent = total;

        document.getElementById("unreadNotifications").textContent = unread;

        document.getElementById("readNotifications").textContent = read;

    }


    // ======================================
    // NOTIFICATION ACTIONS
    // ======================================

    notificationList.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const notificationId = Number(button.dataset.id);

        const selectedNotification = notifications.find(
            notification => notification.id === notificationId
        );

        if (!selectedNotification) return;


        // Mark as read or unread
        if (button.dataset.action === "toggle") {

            const previousNotifications = notifications;

            notifications = notifications.map(function (notification) {

                if (notification.id === notificationId) {

                    return {
                        ...notification,
                        read: !notification.read
                    };

                }

                return notification;

            });

            if (!saveNotifications()) {
                notifications = previousNotifications;
                alert("Unable to update notification.");
            }

        }


        // Delete notification
        if (button.dataset.action === "delete") {

            const confirmed = confirm(
                "Are you sure you want to delete this notification?"
            );

            if (!confirmed) return;

            const previousNotifications = notifications;

            notifications = notifications.filter(
                notification => notification.id !== notificationId
            );

            if (!saveNotifications()) {

                notifications = previousNotifications;

                alert("Unable to delete notification.");

            }

        }

        displayNotifications();

    });


    // ======================================
    // MARK ALL AS READ
    // ======================================

    document.getElementById("markAllRead")
        .addEventListener("click", function () {

            const previousNotifications = notifications;

            notifications = notifications.map(function (notification) {

                return {
                    ...notification,
                    read: true
                };

            });

            if (!saveNotifications()) {

                notifications = previousNotifications;

                alert("Unable to update notifications.");

            }

            displayNotifications();

        });


    // ======================================
    // FILTER NOTIFICATIONS
    // ======================================

    notificationFilter.addEventListener(
        "change",
        displayNotifications
    );

    notificationType.addEventListener(
        "change",
        displayNotifications
    );


    // ======================================
    // INITIALIZE PAGE
    // ======================================

    displayNotifications();

}
