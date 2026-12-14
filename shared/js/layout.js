
/* ==========================================
   UFMS - SHARED PAGE LAYOUT
========================================== */


/* ==========================================
   0. ESCAPE TEXT BEFORE INSERTING INTO HTML
========================================== */

function escapeLayoutText(value) {

    const element = document.createElement("div");

    element.textContent = value || "";

    return element.innerHTML;
}


/* ==========================================
   1. DASHBOARD LAYOUT
========================================== */

window.createPageLayout = function (
    pageTitle,
    pageDescription = ""
) {

    const title = escapeLayoutText(pageTitle);

    const description = escapeLayoutText(pageDescription);


    document.body.innerHTML = `

        <aside class="sidebar" id="sidebar"></aside>


        <div class="main-area">

            <header class="top-header">

                <div class="header-left">

                    <button
                        class="menu-toggle"
                        id="menuToggle"
                        type="button"
                        aria-label="Toggle sidebar"
                    >

                        <i data-lucide="menu"></i>

                    </button>


                    <div class="header-search">

                        <i data-lucide="search"></i>

                        <input
                            type="search"
                            class="form-control"
                            placeholder="Search..."
                            aria-label="Search"
                        >

                    </div>

                </div>


                <div class="header-right">


                    <!-- NOTIFICATION BELL -->

                    <a
                        href="../../pages/notifications/notifications.html"
                        class="header-icon"
                        id="notificationBell"
                        aria-label="Notifications"
                        title="Notifications"
                    >

                        <i data-lucide="bell"></i>

                        <span
                            class="notification-badge"
                            id="notificationUnreadBadge"
                            hidden
                            aria-label="No unread notifications"
                        ></span>

                    </a>


                    <!-- USER PROFILE -->

                    <div class="header-profile">

                        <div class="profile-avatar">A</div>

                        <div class="profile-info">

                            <strong>Administrator</strong>

                            <small>System Admin</small>

                        </div>

                    </div>


                </div>

            </header>


            <!-- MAIN PAGE CONTENT -->

            <main class="main-content">

                <div class="page-heading">

                    <div>

                        <h2>${title}</h2>

                        <p>${description}</p>

                    </div>

                </div>


                <div id="page-content"></div>

            </main>


            <!-- FOOTER -->

            <footer class="main-footer">

                <p>

                    &copy; ${new Date().getFullYear()}

                    University Facility Management System.

                    All rights reserved.

                </p>

            </footer>

        </div>

    `;


    /* CREATE SIDEBAR */

    if (typeof window.createSidebar === "function") {

        window.createSidebar();

    }


    /* SET UP MOBILE MENU */

    if (typeof window.setupMobileMenu === "function") {

        window.setupMobileMenu();

    }


    /* INITIALIZE LUCIDE ICONS */

    if (window.lucide) {

        window.lucide.createIcons();

    }

};


/* ==========================================
   2. AUTHENTICATION LAYOUT
   LOGIN AND REGISTRATION
========================================== */

window.createAuthLayout = function () {

    document.body.innerHTML = `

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


                <div
                    class="main-content"
                    id="page-content"
                ></div>


                <footer class="auth-footer">

                    <p>

                        &copy; ${new Date().getFullYear()}

                        University Facility Management System.

                        All rights reserved.

                    </p>

                </footer>


            </div>

        </main>

    `;


    if (window.lucide) {

        window.lucide.createIcons();

    }

};


/* ==========================================
   3. LAYOUT INITIALIZATION CHECK
========================================== */

console.log("UFMS layout.js loaded successfully.");

console.log(
    "Dashboard layout:",
    typeof window.createPageLayout
);

console.log(
    "Authentication layout:",
    typeof window.createAuthLayout
);
