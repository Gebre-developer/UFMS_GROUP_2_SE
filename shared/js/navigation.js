
/* ==========================================
   UFMS NAVIGATION SYSTEM
   Role-based sidebar navigation
========================================== */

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


/* ==========================================
   1. PAGE PATH
========================================== */

function getPageBasePath() {
    return window.location.pathname.includes("/pages/")
        ? "../../"
        : "./";
}


/* ==========================================
   2. CHECK NAVIGATION PERMISSION
========================================== */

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


/* ==========================================
   3. CREATE SIDEBAR
========================================== */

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
        const visibleLinks = group.links.filter(link =>
            canShowNavigationLink(link, user)
        );

        if (visibleLinks.length === 0) return;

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


/* ==========================================
   4. LOGOUT
========================================== */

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


/* ==========================================
   5. MOBILE SIDEBAR
========================================== */

function setupMobileMenu() {
    const menuButton = document.querySelector("#menuToggle");
    const sidebar = document.querySelector("#sidebar");

    if (!menuButton || !sidebar) return;

    // Create the dark background behind the open sidebar.
    let backdrop = document.querySelector("#sidebarBackdrop");

    if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "sidebarBackdrop";
        backdrop.className = "sidebar-backdrop";
        backdrop.setAttribute("aria-hidden", "true");

        document.body.appendChild(backdrop);
    }

    function openSidebar() {
        if (window.innerWidth > 768) return;

        sidebar.classList.add("open");
        backdrop.classList.add("visible");

        document.body.classList.add("sidebar-open");

        menuButton.setAttribute("aria-expanded", "true");
    }

    function closeSidebar() {
        sidebar.classList.remove("open");
        backdrop.classList.remove("visible");

        document.body.classList.remove("sidebar-open");

        menuButton.setAttribute("aria-expanded", "false");
    }

    function toggleSidebar() {
        if (sidebar.classList.contains("open")) {
            closeSidebar();
        } else {
            openSidebar();
        }
    }

    // Open or close using the menu icon.
    menuButton.addEventListener("click", toggleSidebar);

    // Close when the dark background is clicked.
    backdrop.addEventListener("click", closeSidebar);

    // Close when the user clicks outside the sidebar.
    document.addEventListener("click", function (event) {
        if (
            window.innerWidth <= 768 &&
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            closeSidebar();
        }
    });

    // Close when a navigation link is selected.
    sidebar.addEventListener("click", function (event) {
        if (event.target.closest(".sidebar-link")) {
            closeSidebar();
        }
    });

    // Close when Escape is pressed.
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeSidebar();
        }
    });

    // Close automatically when changing to desktop width.
    window.addEventListener("resize", function () {
        if (window.innerWidth > 768) {
            closeSidebar();
        }
    });

    menuButton.setAttribute("aria-expanded", "false");
}


/* ==========================================
   6. GLOBAL FUNCTIONS
========================================== */

window.createSidebar = createSidebar;
window.setupMobileMenu = setupMobileMenu;
