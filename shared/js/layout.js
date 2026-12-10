
/* ==========================================
   UFMS SHARED PAGE LAYOUT
   Dashboard and Authentication layouts
========================================== */


/*
==========================================
1. ESCAPE USER DATA
==========================================
*/

function escapeLayoutText(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


/*
==========================================
2. FORMAT USER ROLE
==========================================
*/

function getRoleDisplayName(role) {

    const roleNames = {
        student: "Student",
        faculty: "Faculty Member",
        staff: "Maintenance Staff",
        admin: "System Administrator"
    };

    return roleNames[role] || "User";

}


/*
==========================================
3. GET USER PROFILE INFORMATION
==========================================
*/

function getLayoutUserInfo() {

    const user = getCurrentUser();

    if (!user) {

        return {
            name: "Guest",
            role: "Guest",
            avatar: "G"
        };

    }

    const userName =
        user.name ||
        user.full_name ||
        user.email ||
        "User";

    const userRole = getRoleDisplayName(user.role);

    return {
        name: userName,
        role: userRole,
        avatar: userName.charAt(0).toUpperCase()
    };

}


/*
==========================================
4. CREATE DASHBOARD PAGE LAYOUT
==========================================
*/

function createPageLayout(pageTitle, pageDescription = "") {

    const app = document.querySelector("#app");

    if (!app) return;

    const user = getLayoutUserInfo();

    app.innerHTML = `

        <!-- SIDEBAR -->

        <aside class="sidebar" id="sidebar"></aside>


        <!-- MAIN AREA -->

        <div class="main-area">


            <!-- HEADER -->

            <header class="top-header">

                <div class="header-left">

                    <button
                        class="menu-toggle"
                        id="menuToggle"
                        aria-label="Toggle navigation menu"
                        type="button">

                        ☰

                    </button>

                    <div>
                        <h3>${escapeLayoutText(pageTitle)}</h3>
                    </div>

                </div>


                <!-- HEADER RIGHT -->

                <div class="header-right">


                    <!-- SEARCH -->

                    <div class="header-search">

                        <input
                            type="search"
                            id="globalSearch"
                            placeholder="Search..."
                            aria-label="Search UFMS"
                        >

                    </div>


                    <!-- NOTIFICATIONS -->

                    <button
                        class="header-icon"
                        id="notificationButton"
                        type="button"
                        aria-label="Open notifications">

                        🔔

                        <span class="notification-dot"></span>

                    </button>


                    <!-- USER PROFILE -->

                    <div class="header-profile">

                        <div class="profile-avatar">
                            ${escapeLayoutText(user.avatar)}
                        </div>

                        <div class="profile-info">

                            <strong>
                                ${escapeLayoutText(user.name)}
                            </strong>

                            <small>
                                ${escapeLayoutText(user.role)}
                            </small>

                        </div>

                    </div>

                </div>

            </header>


            <!-- PAGE CONTENT -->

            <main class="main-content">


                <!-- PAGE HEADING -->

                <div class="page-heading">

                    <div>

                        <h2>
                            ${escapeLayoutText(pageTitle)}
                        </h2>

                        <p>
                            ${escapeLayoutText(pageDescription)}
                        </p>

                    </div>

                </div>


                <!-- DYNAMIC PAGE CONTENT -->

                <div id="page-content"></div>


            </main>


            <!-- FOOTER -->

            <footer class="main-footer">

                © ${new Date().getFullYear()}
                University Facility Maintenance System.
                All rights reserved.

            </footer>


        </div>

    `;


    createSidebar();

    setupMobileMenu();

    setupHeaderEvents();

}


/*
==========================================
5. CREATE PUBLIC AUTHENTICATION LAYOUT
==========================================
*/

function createAuthLayout(pageTitle, pageDescription = "") {

    const app = document.querySelector("#app");

    if (!app) return;

    app.innerHTML = `

        <!-- PUBLIC AUTHENTICATION LAYOUT -->

        <div class="auth-layout">


            <!-- AUTHENTICATION HEADER -->

            <header class="auth-header">

                <a
                    href="../../index.html"
                    class="auth-brand">

                    UFMS

                </a>

            </header>


            <!-- AUTHENTICATION CONTENT -->

            <main
                class="main-content auth-main"
                aria-label="${escapeLayoutText(pageTitle)}">

            </main>


            <!-- AUTHENTICATION FOOTER -->

            <footer class="auth-footer">

                © ${new Date().getFullYear()}
                University Facility Management System.
                All rights reserved.

            </footer>


        </div>

    `;

}


/*
==========================================
6. HEADER EVENTS
==========================================
*/

function setupHeaderEvents() {

    const notificationButton = document.querySelector(
        "#notificationButton"
    );

    if (!notificationButton) return;

    notificationButton.addEventListener("click", () => {

        const basePath = getPageBasePath();

        window.location.href =
            basePath + "pages/notifications/notifications.html";

    });

}
