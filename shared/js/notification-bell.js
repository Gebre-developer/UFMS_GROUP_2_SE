
/*
========================================
UFMS NOTIFICATION BELL
========================================

Handles the unread notification count
for the currently authenticated user.
*/

(function () {

    let notificationTimer = null;

    const REFRESH_INTERVAL = 30000;


    // ====================================
    // 1. LOAD UNREAD NOTIFICATION COUNT
    // ====================================

    async function loadUnreadCount() {

        const badge = document.getElementById(
            "notificationUnreadBadge"
        );

        if (!badge || !window.isAuthenticated()) {
            return;
        }

        try {

            const response = await fetch(
                `${AUTH_CONFIG.apiBaseUrl}/api/notifications/unread-count`,
                {
                    method: "GET",

                    credentials: "include",

                    headers: {
                        "Accept": "application/json"
                    }
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to load unread count."
                );
            }

            const unreadCount = Number(
                result.data?.unread_count ?? 0
            );

            if (
                !Number.isSafeInteger(unreadCount) ||
                unreadCount < 0
            ) {
                throw new Error("Invalid unread count received.");
            }

            updateUnreadBadge(unreadCount);

        } catch (error) {

            console.error(
                "Notification bell error:",
                error.message
            );

        }
    }


    // ====================================
    // 2. UPDATE THE HEADER BADGE
    // ====================================

    function updateUnreadBadge(count) {

        const badge = document.getElementById(
            "notificationUnreadBadge"
        );

        if (!badge) return;

        if (count > 0) {

            badge.textContent =
                count > 99 ? "99+" : String(count);

            badge.hidden = false;

            badge.setAttribute(
                "aria-label",
                `${count} unread notifications`
            );

        } else {

            badge.textContent = "";

            badge.hidden = true;

            badge.setAttribute(
                "aria-label",
                "No unread notifications"
            );

        }
    }


    // ====================================
    // 3. START AUTOMATIC REFRESH
    // ====================================

    function startNotificationPolling() {

        if (notificationTimer !== null) {
            clearInterval(notificationTimer);
        }

        // Load immediately.
        loadUnreadCount();

        // Refresh every 30 seconds.
        notificationTimer = setInterval(
            loadUnreadCount,
            REFRESH_INTERVAL
        );

    }


    // ====================================
    // 4. STOP AUTOMATIC REFRESH
    // ====================================

    function stopNotificationPolling() {

        if (notificationTimer !== null) {

            clearInterval(notificationTimer);

            notificationTimer = null;

        }
    }


    // ====================================
    // 5. PUBLIC FUNCTIONS
    // ====================================

    window.initializeNotificationBell =
        startNotificationPolling;

    window.refreshNotificationCount =
        loadUnreadCount;

    window.stopNotificationPolling =
        stopNotificationPolling;

})();
