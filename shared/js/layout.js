
/* ==========================================
   UFMS - SHARED PAGE LAYOUT
========================================== */


/*
==========================================
1. CREATE DASHBOARD LAYOUT
==========================================
*/

function createPageLayout(pageTitle, pageDescription = "") {

    const app = document.getElementById("app");

    if (!app) {
        console.error("Application container not found.");
        return;
    }

    const currentUser = getCurrentUser();

    const userName = currentUser
        ? currentUser.full_name || "User"
        : "User";

    const userRole = currentUser
        ? currentUser.role || "student"
        : "student";

    const basePath = typeof getPageBasePath === "function"
        ? getPageBasePath()
        : "../../";

    app.innerHTML = `

        <aside id="sidebar"></aside>

        <div class="main-area">

            <header class="top-header">

                <div class="header-left">

                    <button
                        type="button"
                        id="menuToggle"
                        class="menu-toggle"
                        aria-label="Toggle sidebar"
                    >
                        <i data-lucide="menu"></i>
                    </button>

                    <div class="header-search">
                        <i data-lucide="search"></i>
                        <input
                            type="search"
                            placeholder="Search..."
                            aria-label="Search"
                        >
                    </div>

                </div>

                <div class="header-right">

                    <a
                        href="${basePath}pages/notifications/notifications.html"
                        class="notification-link"
                        aria-label="Notifications"
                    >
                        <i data-lucide="bell"></i>
                    </a>

                    <div class="profile-area">

                        <div class="profile-avatar">
                            ${escapeLayoutText(userName.charAt(0).toUpperCase())}
                        </div>

                        <div class="profile-details">
                            <span class="profile-name">
                                ${escapeLayoutText(userName)}
                            </span>

                            <span class="profile-role">
                                ${escapeLayoutText(userRole)}
                            </span>
                        </div>

                    </div>

                </div>

            </header>

            <main class="main-content">

                <div class="page-heading">

                    <div>
                        <h1>${escapeLayoutText(pageTitle)}</h1>

                        ${pageDescription
            ? `<p>${escapeLayoutText(pageDescription)}</p>`
            : ""
        }
                    </div>

                </div>

                <div id="page-content"></div>

            </main>

            <footer class="main-footer">
                <p>
                    &copy; ${new Date().getFullYear()}
                    University Facility Management System.
                    All rights reserved.
                </p>
            </footer>

        </div>
    `;

    if (typeof createSidebar === "function") {
        createSidebar();
    }

    if (typeof setupMobileMenu === "function") {
        setupMobileMenu();
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}


/*
==========================================
2. CREATE AUTHENTICATION LAYOUT
==========================================
*/

function createAuthLayout(pageTitle, pageDescription = "") {

    const app = document.getElementById("app");

    if (!app) {
        console.error("Application container not found.");
        return;
    }

    app.innerHTML = `

        <main class="auth-main">

            <div class="auth-container">

                <div class="auth-brand">

                    <div class="auth-brand-icon">
                        <i data-lucide="building-2"></i>
                    </div>

                    <h1>UFMS</h1>

                    <p>
                        University Facility Management System
                    </p>

                </div>

                <div class="auth-page-heading">

                    <h2>${escapeLayoutText(pageTitle)}</h2>

                    ${pageDescription
            ? `<p>${escapeLayoutText(pageDescription)}</p>`
            : ""
        }

                </div>

                <div class="main-content"></div>

                <footer class="auth-footer">
                    <p>
                        &copy; ${new Date().getFullYear()}
                        University Facility Management System.
                    </p>
                </footer>

            </div>

        </main>

    `;

    if (window.lucide) {
        lucide.createIcons();
    }
}


/*
==========================================
3. ESCAPE TEXT BEFORE INSERTING HTML
==========================================
*/

function escapeLayoutText(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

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
