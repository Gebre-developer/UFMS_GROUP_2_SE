
// ==========================================
// UFMS - NOTIFICATIONS
// Connected to PHP API and Neon PostgreSQL
// ==========================================

const NOTIFICATION_API =
    `${AUTH_CONFIG.apiBaseUrl}/api/notifications`;

let notifications = [];
let notificationRefreshTimer = null;

const NOTIFICATION_REFRESH_INTERVAL = 30000;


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
            "Content-Type": "application/json",
            "Accept": "application/json"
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
// 2. NOTIFICATION TYPE HELPERS
// ==========================================

function getNotificationCategory(type) {
    const categories = {
        request_submitted: "maintenance",
        new_request: "maintenance",
        request_approved: "maintenance",
        request_rejected: "maintenance",

        request_assigned: "task",
        work_started: "task",

        work_completed: "success",

        system: "system"
    };

    return categories[type] || "system";
}


function getNotificationIcon(type) {
    const icons = {
        maintenance: "wrench",
        task: "clipboard-list",
        system: "settings",
        success: "check-circle"
    };

    return icons[getNotificationCategory(type)] || "bell";
}


function convertReadStatus(value) {
    return value === true ||
        value === 1 ||
        value === "1" ||
        value === "true" ||
        value === "t";
}


// ==========================================
// 3. CONVERT DATABASE NOTIFICATIONS
// ==========================================

function normalizeNotification(notification) {
    const createdAt = notification.created_at
        ? new Date(notification.created_at)
        : null;

    const relatedRequestId =
        notification.related_request_id === null ||
            notification.related_request_id === undefined
            ? null
            : Number(notification.related_request_id);

    return {
        id: Number(notification.id),
        title: notification.title || "",
        message: notification.message || "",
        type: notification.type || "system",
        category: getNotificationCategory(notification.type),
        relatedRequestId:
            Number.isSafeInteger(relatedRequestId) &&
                relatedRequestId > 0
                ? relatedRequestId
                : null,
        read: convertReadStatus(notification.is_read),
        time: createdAt && !Number.isNaN(createdAt.getTime())
            ? createdAt.toLocaleString()
            : "Date unavailable"
    };
}


// ==========================================
// 4. LOAD NOTIFICATIONS
// ==========================================

async function loadNotifications(showError = true) {
    try {
        const result = await notificationApiRequest("GET");

        const records = result.data?.notifications;

        if (!Array.isArray(records)) {
            throw new Error("Invalid notification data received.");
        }

        notifications = records.map(normalizeNotification);

        displayNotifications();

        window.refreshNotificationCount?.();

        return true;

    } catch (error) {
        console.error("Notification loading error:", error);

        if (showError) {
            const notificationList =
                document.getElementById("notificationList");

            if (notificationList) {
                notificationList.textContent =
                    "Unable to load notifications: " + error.message;
            }
        }

        return false;
    }
}


// ==========================================
// 5. CREATE NOTIFICATIONS PAGE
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

                <button
                    class="btn btn-primary"
                    id="markAllRead"
                    type="button"
                >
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

    if (window.lucide) {
        window.lucide.createIcons();
    }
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

    const filteredNotifications = notifications.filter(notification => {

        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "read" && notification.read) ||
            (selectedStatus === "unread" && !notification.read);

        const matchesType =
            selectedType === "all" ||
            notification.category === selectedType;

        return matchesStatus && matchesType;
    });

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

    } else {

        filteredNotifications.forEach(notification => {

            const item = document.createElement("div");
            item.className =
                `notification-item type-${notification.category}`;

            if (!notification.read) {
                item.classList.add("unread");
            }

            const iconContainer = document.createElement("div");
            iconContainer.className =
                `notification-icon type-${notification.category}`;

            const icon = document.createElement("i");
            icon.setAttribute(
                "data-lucide",
                getNotificationIcon(notification.type)
            );

            iconContainer.appendChild(icon);


            const content = document.createElement("div");
            content.className = "notification-content";

            const title = document.createElement("h4");

            if (notification.relatedRequestId !== null) {
                const requestLink = document.createElement("a");

                requestLink.href =
                    `../request-details/request-details.html?id=${encodeURIComponent(notification.relatedRequestId)}`;

                requestLink.dataset.requestId =
                    String(notification.relatedRequestId);

                requestLink.textContent = notification.title;

                title.appendChild(requestLink);

            } else {
                title.textContent = notification.title;
            }

            const description = document.createElement("p");
            description.textContent = notification.message;

            const time = document.createElement("span");
            time.className = "notification-time";
            time.textContent = notification.time;

            content.append(title, description, time);


            const actions = document.createElement("div");
            actions.className = "notification-actions";

            const readButton = document.createElement("button");
            readButton.className = "notification-action";
            readButton.type = "button";

            readButton.title = notification.read
                ? "Mark as unread"
                : "Mark as read";

            readButton.setAttribute(
                "aria-label",
                readButton.title
            );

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
            deleteButton.setAttribute(
                "aria-label",
                "Delete notification"
            );

            deleteButton.dataset.action = "delete";
            deleteButton.dataset.id = notification.id;

            const deleteIcon = document.createElement("i");
            deleteIcon.setAttribute("data-lucide", "trash-2");

            deleteButton.appendChild(deleteIcon);

            actions.append(readButton, deleteButton);

            item.append(iconContainer, content, actions);

            notificationList.appendChild(item);
        });
    }

    updateStatistics();

    if (window.lucide) {
        window.lucide.createIcons();
    }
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

    const totalElement =
        document.getElementById("totalNotifications");

    const unreadElement =
        document.getElementById("unreadNotifications");

    const readElement =
        document.getElementById("readNotifications");

    if (totalElement) totalElement.textContent = total;
    if (unreadElement) unreadElement.textContent = unread;
    if (readElement) readElement.textContent = read;
}


// ==========================================
// 8. MARK ONE NOTIFICATION READ / UNREAD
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

        notification.read = convertReadStatus(
            result.data?.notification?.is_read
        );

        displayNotifications();

        window.refreshNotificationCount?.();

    } catch (error) {
        console.error("Notification update error:", error);
        alert(error.message);
    }
}


// ==========================================
// 9. DELETE NOTIFICATION
// ==========================================

async function deleteNotification(notificationId) {
    const notification = notifications.find(
        item => item.id === notificationId
    );

    if (!notification) return;

    if (!confirm("Are you sure you want to delete this notification?")) {
        return;
    }

    try {
        await notificationApiRequest(
            "DELETE",
            "",
            { id: notificationId }
        );

        notifications = notifications.filter(
            item => item.id !== notificationId
        );

        displayNotifications();

        window.refreshNotificationCount?.();

    } catch (error) {
        console.error("Notification delete error:", error);
        alert(error.message);
    }
}


// ==========================================
// 10. MARK ALL NOTIFICATIONS AS READ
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

        window.refreshNotificationCount?.();

    } catch (error) {
        console.error("Mark all as read error:", error);
        alert(error.message);

    } finally {
        button.disabled = false;
    }
}


// ==========================================
// 11. NOTIFICATION CLICK NAVIGATION
// ==========================================

async function openRelatedRequest(link) {
    const requestId = Number(link.dataset.requestId);

    if (!Number.isSafeInteger(requestId) || requestId <= 0) {
        window.location.assign(link.href);
        return;
    }

    const notification = notifications.find(
        item => item.relatedRequestId === requestId
    );

    if (notification && !notification.read) {
        try {
            await notificationApiRequest(
                "PUT",
                "/read",
                {
                    notification_id: notification.id,
                    is_read: true
                }
            );

            notification.read = true;

            window.refreshNotificationCount?.();

        } catch (error) {
            console.error("Could not mark notification as read:", error);
        }
    }

    window.location.assign(link.href);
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

    if (!notificationList ||
        !notificationFilter ||
        !notificationType ||
        !markAllButton) {
        console.error("Notification page elements are missing.");
        return;
    }

    notificationList.addEventListener("click", event => {

        const requestLink = event.target.closest(
            "a[data-request-id]"
        );

        if (requestLink) {
            event.preventDefault();
            openRelatedRequest(requestLink);
            return;
        }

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
// 13. AUTOMATIC REFRESH
// ==========================================

function startNotificationRefresh() {
    stopNotificationRefresh();

    notificationRefreshTimer = setInterval(() => {
        if (!document.hidden) {
            loadNotifications(false);
        }
    }, NOTIFICATION_REFRESH_INTERVAL);
}


function stopNotificationRefresh() {
    if (notificationRefreshTimer !== null) {
        clearInterval(notificationRefreshTimer);
        notificationRefreshTimer = null;
    }
}


// ==========================================
// 14. INITIALIZE NOTIFICATIONS PAGE
// ==========================================

async function initializeNotificationsPage() {
    renderNotificationsPage();

    setupNotificationEvents();

    await loadNotifications();

    startNotificationRefresh();
}


// Stop polling when leaving the page.
window.addEventListener(
    "pagehide",
    stopNotificationRefresh,
    { once: true }
);


// Start the page.
initializeNotificationsPage();
