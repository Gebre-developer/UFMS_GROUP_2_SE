
const navigationItems = [
    {
        heading: "MAIN MENU",
        links: [
            {
                name: "Dashboard",
                icon: "🏠",
                path: "dashboard/dashboard.html"
            }
        ]
    },
    {
        heading: "FACILITY MANAGEMENT",
        links: [
            {
                name: "Buildings",
                icon: "🏢",
                path: "buildings/buildings.html"
            },
            {
                name: "Maintenance Requests",
                icon: "🔧",
                path: "maintenance-requests/maintenance-requests.html"
            },
            {
                name: "Report Problem",
                icon: "📝",
                path: "report-problem/report-problem.html"
            },
            {
                name: "Assign Tasks",
                icon: "📋",
                path: "assign-tasks/assign-tasks.html"
            },
            {
                name: "Maintenance Staff",
                icon: "👷",
                path: "maintenance-staff/maintenance-staff.html"
            }
        ]
    },
    {
        heading: "SYSTEM MANAGEMENT",
        links: [
            {
                name: "User Management",
                icon: "👥",
                path: "user-management/user-management.html"
            },
            {
                name: "Notifications",
                icon: "🔔",
                path: "notifications/notifications.html"
            },
            {
                name: "Settings",
                icon: "⚙️",
                path: "settings/settings.html"
            }
        ]
    }
];

function getPageBasePath() {
    return window.location.pathname.includes("/pages/") ? "../../" : "./";
}

function createSidebar() {
    const sidebar = document.querySelector("#sidebar");

    if (!sidebar) return;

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
        sidebarHTML += `
            <div class="sidebar-heading">${group.heading}</div>
        `;

        group.links.forEach(link => {
            const fullPath = basePath + "pages/" + link.path;

            const isActive = pagePath.endsWith(link.path)
                ? "active"
                : "";

            sidebarHTML += `
                <a href="${fullPath}" class="sidebar-link ${isActive}">
                    <span class="nav-icon">${link.icon}</span>
                    <span>${link.name}</span>
                </a>
            `;
        });
    });

    sidebarHTML += `
        </div>

        <div class="sidebar-footer">
            <a href="${basePath}pages/login/login.html">
                <span>🚪</span>
                <span>Logout</span>
            </a>
        </div>
    `;

    sidebar.innerHTML = sidebarHTML;
}

function setupMobileMenu() {
    const menuButton = document.querySelector("#menuToggle");
    const sidebar = document.querySelector("#sidebar");

    if (!menuButton || !sidebar) return;

    menuButton.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}
