
/* ==========================================
   UFMS - SHARED PAGE LOADER
========================================== */


/*
==========================================
1. LOAD A JAVASCRIPT FILE
==========================================
*/

function loadUFMScript(scriptPath) {

    return new Promise((resolve, reject) => {

        const script = document.createElement("script");

        script.src = scriptPath;
        script.async = false;

        script.onload = function () {
            resolve();
        };

        script.onerror = function () {
            reject(
                new Error(`Could not load script: ${scriptPath}`)
            );
        };

        document.body.appendChild(script);

    });

}


/*
==========================================
2. INITIALIZE PAGE
==========================================
*/

async function initializeUFMSPage() {

    const app = document.getElementById("app");

    if (!app) {
        console.error(
            "UFMS application container was not found."
        );
        return;
    }

    // Prevent multiple initialization attempts.
    if (app.dataset.initialized === "true") {
        console.warn("UFMS page is already initialized.");
        return;
    }

    app.dataset.initialized = "true";


    /*
    ==========================================
    3. READ PAGE CONFIGURATION
    ==========================================
    */

    const pageTitle = app.dataset.pageTitle;

    const pageDescription =
        app.dataset.pageDescription || "";

    const pageScript = app.dataset.pageScript;

    const pageLayout =
        app.dataset.pageLayout || "dashboard";


    /*
    ==========================================
    4. VALIDATE PAGE CONFIGURATION
    ==========================================
    */

    if (!pageTitle || !pageScript) {

        console.error(
            "Page title or page JavaScript file is missing."
        );

        app.dataset.initialized = "false";
        return;
    }

    if (!["dashboard", "auth"].includes(pageLayout)) {

        console.error(
            "Invalid page layout configuration:",
            pageLayout
        );

        app.dataset.initialized = "false";
        return;
    }


    try {

        /*
        ==========================================
        5. CHECK AUTHENTICATION
        ==========================================
        */

        if (
            typeof window.protectCurrentPage !== "function"
        ) {
            throw new Error(
                "protectCurrentPage() is not available. Check route-guard.js."
            );
        }

        const allowed = await window.protectCurrentPage();

        if (!allowed) {
            return;
        }


        /*
        ==========================================
        6. CREATE PAGE LAYOUT
        ==========================================
        */

        if (pageLayout === "auth") {

            if (
                typeof window.createAuthLayout !== "function"
            ) {
                throw new Error(
                    "createAuthLayout() is not available. Check layout.js."
                );
            }

            window.createAuthLayout();

        } else {

            if (
                typeof window.createPageLayout !== "function"
            ) {
                throw new Error(
                    "createPageLayout() is not available. Check layout.js."
                );
            }

            window.createPageLayout(
                pageTitle,
                pageDescription
            );

        }


        /*
        ==========================================
        7. CHECK PAGE CONTENT CONTAINER
        ==========================================
        */

        const content = document.getElementById("page-content");

        if (!content) {

            throw new Error(
                "Page content container was not created."
            );

        }


        /*
        ==========================================
        8. LOAD SHARED NOTIFICATION MODULE
        ==========================================
        */

        if (pageLayout === "dashboard") {

            const notificationScript = new URL(
                "../../shared/js/notification-bell.js",
                document.baseURI
            ).href;

            await loadUFMScript(notificationScript);

            if (
                typeof window.initializeNotificationBell === "function"
            ) {

                window.initializeNotificationBell();

            } else {

                console.warn(
                    "Notification bell initialization function is unavailable."
                );

            }

        }


        /*
        ==========================================
        9. LOAD PAGE JAVASCRIPT
        ==========================================
        */

        await loadUFMScript(pageScript);

        console.log(
            `${pageTitle} page loaded successfully.`
        );


    } catch (error) {

        console.error(
            "UFMS page initialization failed:",
            error
        );

        app.dataset.initialized = "false";

        app.innerHTML = `
            <div class="page-error">

                <h2>Something went wrong</h2>

                <p>
                    We could not initialize this page.
                    Please refresh and try again.
                </p>

            </div>
        `;

    }

}


/*
==========================================
10. START PAGE INITIALIZATION
==========================================
*/

initializeUFMSPage();
