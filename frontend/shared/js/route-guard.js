
/*
========================================
UFMS ROUTE GUARD
========================================

Controls access to frontend pages.

IMPORTANT:
The PHP backend must also enforce
authentication and authorization.
*/

// Identify the current page
function getCurrentPageName() {
    const path = window.location.pathname;

    const pageFolder = path.split("/").filter(Boolean);

    if (pageFolder.length < 2) {
        return null;
    }

    return pageFolder[pageFolder.length - 2];
}


// Public pages do not require login
const PUBLIC_PAGES = [
    "login",
    "register"
];


// Check whether the current page is public
function isPublicPage(pageName) {
    return PUBLIC_PAGES.includes(pageName);
}


// Redirect to login
function redirectToLogin() {
    window.location.href = "../../pages/login/login.html";
}


// Check the user's access to a page
async function protectCurrentPage() {
    const pageName = getCurrentPageName();

    // Do not protect public pages
    if (!pageName || isPublicPage(pageName)) {
        return true;
    }

    // Verify the session with the backend
    const user = await checkAuthSession();

    // No valid session
    if (!user) {
        redirectToLogin();
        return false;
    }

    // Check role permissions
    const allowed = canAccessPage(
        user.role,
        pageName
    );

    if (!allowed) {
        window.location.href =
            "../../pages/dashboard/dashboard.html";

        return false;
    }

    return true;
}
