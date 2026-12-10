
/* ==========================================
   UFMS NAVIGATION SYSTEM
   Role-based sidebar navigation
========================================== */


/*
==========================================
1. NAVIGATION CONFIGURATION
==========================================
*/

const navigationItems = [
    {
        heading: "MAIN MENU",
        links: [
            {
                name: "Dashboard",
                icon: "🏠",
                path: "dashboard/dashboard.html",
                permission: PERMISSIONS.DASHBOARD_VIEW
            }
        ]
    },

    {
        heading: "FACILITY MANAGEMENT",
        links: [
            {
                name: "Buildings",
                icon: "🏢",
                path: "buildings/buildings.html",
                permission: PERMISSIONS.BUILDINGS_VIEW
            },
            {
                name: "Maintenance Requests",
                icon: "🔧",
                path: "maintenance-requests/maintenance-requests.html",
                permission: null,
                roles: ["student", "faculty", "staff", "admin"]
            },
            {
                name: "Report Problem",
                icon: "📝",
                path: "report-problem/report-problem.html",
                permission: PERMISSIONS.REPORT_CREATE
            },
            {
                name: "Assign Tasks",
                icon: "📋",
                path: "assign-tasks/assign-tasks.html",
                permission: PERMISSIONS.TASK_ASSIGN
            },
            {
                name: "Maintenance Staff",
                icon: "👷",
                path: "maintenance-staff/maintenance-staff.html",
                permission: PERMISSIONS.STAFF_VIEW
            }
        ]
    },

    {
        heading: "SYSTEM MANAGEMENT",
        links: [
            {
                name: "User Management",
                icon: "👥",
                path: "user-management/user-management.html",
                permission: PERMISSIONS.USERS_VIEW
            },
            {
                name: "Notifications",
                icon: "🔔",
                path: "notifications/notifications.html",
                permission: PERMISSIONS.NOTIFICATIONS_VIEW
            },
            {
                name: "Settings",
                icon: "⚙️",
                path: "settings/settings.html",
                permission: PERMISSIONS.SETTINGS_VIEW
            }
        ]
    }
];


/*
==========================================
2. PAGE PATH
==========================================
*/

function getPageBasePath() {

    return window.location.pathname.includes("/pages/")
        ? "../../"
        : "./";
}


/*
==========================================
3. CHECK NAVIGATION PERMISSION
==========================================
*/

function canShowNavigationLink(link, user) {

    if (!user || !user.role) {
        return false;
    }

    if (link.roles && !link.roles.includes(user.role)) {
        return false;
    }

    if (link.permission) {
        return hasPermission(user.role, link.permission);
    }

    return true;
}


/*
==========================================
4. CREATE SIDEBAR
==========================================
*/

function createSidebar() {

    const sidebar = document.querySelector("#sidebar");

    if (!sidebar) return;

    const user = getCurrentUser();

    const basePath = getPageBasePath();

    const pagePath = window.location.pathname;

    let sidebarHTML = `
        <div class="sidebar-brand">

            <div class="brand-icon">🏛️</div>

            <div class="brand-name">
                UFMS
                <span>Facility Management</span>
            </div>

        </div>

        <div class="sidebar-content">
    `;


    navigationItems.forEach(group => {

        // Show only links allowed for this user.
        const visibleLinks = group.links.filter(link =>
            canShowNavigationLink(link, user)
        );

        // Do not display empty navigation groups.
        if (visibleLinks.length === 0) {
            return;
        }

        sidebarHTML += `
            <div class="sidebar-heading">
                ${group.heading}
            </div>
        `;


        visibleLinks.forEach(link => {

            const fullPath = basePath + "pages/" + link.path;

            const isActive = pagePath.endsWith(link.path)
                ? "active"
                : "";

            sidebarHTML += `
                <a href="${fullPath}"
                   class="sidebar-link ${isActive}">

                    <span class="nav-icon">
                        ${link.icon}
                    </span>

                    <span>${link.name}</span>

                </a>
            `;

        });

    });


    sidebarHTML += `
        </div>

        <div class="sidebar-footer">

            <a href="${basePath}pages/login/login.html"
               id="logoutButton">

                <span>🚪</span>

                <span>Logout</span>

            </a>

        </div>
    `;


    sidebar.innerHTML = sidebarHTML;

    setupLogout();
}


/*
==========================================
5. LOGOUT
==========================================
*/

function setupLogout() {

    const logoutButton = document.querySelector("#logoutButton");

    if (!logoutButton) return;

    logoutButton.addEventListener("click", async function (event) {

        event.preventDefault();

        try {

            await logoutUser();

        } catch (error) {

            console.warn("Logout request failed:", error.message);

        }

        window.location.href =
            getPageBasePath() + "pages/login/login.html";

    });
}


/*
==========================================
6. MOBILE SIDEBAR
==========================================
*/

function setupMobileMenu() {

    const menuButton = document.querySelector("#menuToggle");

    const sidebar = document.querySelector("#sidebar");

    if (!menuButton || !sidebar) return;

    menuButton.addEventListener("click", () => {

        sidebar.classList.toggle("open");

    });

}
