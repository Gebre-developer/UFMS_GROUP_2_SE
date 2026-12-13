
// ==========================================
// UFMS - NOTIFICATIONS
// Connected to PHP API and Neon PostgreSQL
// ==========================================

const NOTIFICATION_API = `${AUTH_CONFIG.apiBaseUrl}/api/notifications`;

let notifications = [];


// ==========================================
// 1. API COMMUNICATION
// ==========================================

async function notificationApiRequest(
    method = "GET",
    endpoint = "",
    data = null
) {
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

    const response = await fetch(
        `${NOTIFICATION_API}${endpoint}`,
        options
    );

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "Notification request failed."
        );
    }

    return result;
}


// ==========================================
// 2. DATA CONVERSION
// ==========================================

function normalizeNotification(notification) {
    const createdAt = notification.created_at
        ? new Date(notification.created_at)
        : null;

    return {
        id: Number(notification.id),
        title: notification.title || "",
        message: notification.message || "",
        type: notification.type || "system",
        read: notification.is_read === true ||
            notification.is_read === "true" ||
            notification.is_read === 1,
        time: createdAt && !Number.isNaN(createdAt.getTime())
            ? createdAt.toLocaleString()
            : "Date unavailable"
    };
}


// ==========================================
// 3. LOAD NOTIFICATIONS FROM DATABASE
// ==========================================

async function loadNotifications() {
    const result = await notificationApiRequest("GET");

    const records = result.data?.notifications;

    if (!Array.isArray(records)) {
        throw new Error("Invalid notification data received.");
    }

    notifications = records.map(normalizeNotification);

    displayNotifications();
}


// ==========================================
// 4. PAGE CONTENT
// ==========================================

function renderNotificationsPage() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area not found.");
        return;
    }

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

                <div class="notification-list" id="notificationList">
                    <p class="notification-empty">
                        Loading notifications...
                    </p>
                </div>

            </section>

        </section>

    `);
}


// ==========================================
// 5. NOTIFICATION ICONS
// ==========================================

function getNotificationIcon(type) {
    const icons = {
        maintenance: "wrench",
        task: "clipboard-list",
        system: "settings",
        success: "check-circle"
    };

    return icons[type] || "bell";
}


// ==========================================
// 6. DISPLAY NOTIFICATIONS
// ==========================================

function displayNotifications() {
    const notificationList =
        document.getElementById("notificationList");

    const notificationFilter =
        document.getElementById("notificationFilter");

    const notificationType =
        document.getElementById("notificationType");

    if (!notificationList) return;

    const selectedStatus = notificationFilter?.value || "all";
    const selectedType = notificationType?.value || "all";

    const filteredNotifications = notifications.filter(
        notification => {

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

    notificationList.replaceChildren();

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

    filteredNotifications.forEach(notification => {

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


        // Information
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
    refreshNotificationIcons();
}


// ==========================================
// 7. UPDATE STATISTICS
// ==========================================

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


// ==========================================
// 8. REFRESH LUCIDE ICONS
// ==========================================

function refreshNotificationIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}


// ==========================================
// 9. MARK ONE NOTIFICATION READ / UNREAD
// ==========================================

async function toggleNotificationRead(notificationId) {
    const notification = notifications.find(
        item => item.id === notificationId
    );

    if (!notification) return;

    const previousReadStatus = notification.read;

    try {
        const result = await notificationApiRequest(
            "PUT",
            "/read",
            {
                notification_id: notificationId,
                is_read: !previousReadStatus
            }
        );

        notification.read = result.data.notification.is_read;

        displayNotifications();

    } catch (error) {
        console.error("Notification update error:", error);
        alert(error.message);
    }
}


// ==========================================
// 10. DELETE NOTIFICATION
// ==========================================

async function deleteNotification(notificationId) {
    const notification = notifications.find(
        item => item.id === notificationId
    );

    if (!notification) return;

    const confirmed = confirm(
        "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    try {
        await notificationApiRequest(
            "DELETE",
            "",
            {
                id: notificationId
            }
        );

        notifications = notifications.filter(
            item => item.id !== notificationId
        );

        displayNotifications();

    } catch (error) {
        console.error("Notification delete error:", error);
        alert(error.message);
    }
}


// ==========================================
// 11. MARK ALL AS READ
// ==========================================

async function markAllNotificationsAsRead() {
    const button = document.getElementById("markAllRead");

    if (!button) return;

    button.disabled = true;

    try {
        await notificationApiRequest(
            "PUT",
            "/read-all",
            {}
        );

        notifications = notifications.map(notification => ({
            ...notification,
            read: true
        }));

        displayNotifications();

    } catch (error) {
        console.error("Mark all as read error:", error);
        alert(error.message);

    } finally {
        button.disabled = false;
    }
}


// ==========================================
// 12. PAGE EVENTS
// ==========================================

function setupNotificationEvents() {
    const notificationList =
        document.getElementById("notificationList");

    const notificationFilter =
        document.getElementById("notificationFilter");

    const notificationType =
        document.getElementById("notificationType");

    const markAllButton =
        document.getElementById("markAllRead");


    notificationList.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const notificationId = Number(button.dataset.id);

        if (!Number.isSafeInteger(notificationId)) return;

        if (button.dataset.action === "toggle") {
            toggleNotificationRead(notificationId);
        }

        if (button.dataset.action === "delete") {
            deleteNotification(notificationId);
        }
    });


    markAllButton.addEventListener(
        "click",
        markAllNotificationsAsRead
    );


    notificationFilter.addEventListener(
        "change",
        displayNotifications
    );


    notificationType.addEventListener(
        "change",
        displayNotifications
    );
}


// ==========================================
// 13. INITIALIZE PAGE
// ==========================================

async function initializeNotificationsPage() {
    renderNotificationsPage();

    setupNotificationEvents();

    try {
        await loadNotifications();

    } catch (error) {
        console.error(
            "Notifications initialization failed:",
            error
        );

        const notificationList =
            document.getElementById("notificationList");

        if (notificationList) {
            notificationList.textContent =
                "Unable to load notifications: " + error.message;
        }
    }
}


// Start the page
initializeNotificationsPage();
