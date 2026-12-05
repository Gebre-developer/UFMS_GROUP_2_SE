
// Create the common page layout
function createPageLayout(pageTitle, pageDescription = "") {
    const app = document.querySelector("#app");

    if (!app) return;

    app.innerHTML = `
        <aside class="sidebar" id="sidebar"></aside>

        <div class="main-area">

            <header class="top-header">
                <div class="header-left">
                    <button class="menu-toggle" id="menuToggle">
                        ☰
                    </button>

                    <div>
                        <h3>${pageTitle}</h3>
                    </div>
                </div>

                <div class="header-right">
                    <div class="header-search">
                        <input
                            type="search"
                            id="globalSearch"
                            placeholder="Search..."
                        >
                    </div>

                    <button class="header-icon"
                        onclick="window.location.href='../../pages/notifications/notifications.html'">
                        🔔
                        <span class="notification-dot"></span>
                    </button>

                    <div class="header-profile">
                        <div class="profile-avatar">A</div>

                        <div class="profile-info">
                            <strong>Administrator</strong>
                            <small>System Admin</small>
                        </div>
                    </div>
                </div>
            </header>

            <main class="main-content">
                <div class="page-heading">
                    <div>
                        <h2>${pageTitle}</h2>
                        <p>${pageDescription}</p>
                    </div>
                </div>

                <div id="page-content"></div>
            </main>

            <footer class="main-footer">
                © ${new Date().getFullYear()} University Facility
                Maintenance System. All rights reserved.
            </footer>

        </div>
    `;

    // Create the navigation after the layout exists
    createSidebar();
    setupMobileMenu();
}
