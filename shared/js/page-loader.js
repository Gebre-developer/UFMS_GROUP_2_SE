
/* ==========================================
   UFMS - SHARED PAGE LOADER
========================================== */


/*
==========================================
1. INITIALIZE PAGE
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
    2. READ PAGE CONFIGURATION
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
    3. VALIDATE PAGE CONFIGURATION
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
        4. CHECK REQUIRED AUTHENTICATION FUNCTION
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
        5. CREATE PAGE LAYOUT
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
        6. LOAD PAGE JAVASCRIPT
        ==========================================
        */

        const content = document.getElementById("page-content");

        if (!content) {

            throw new Error(
                "Page content container was not created."
            );

        }

        const script = document.createElement("script");

        script.src = pageScript;
        script.async = false;

        script.onload = function () {

            console.log(
                `${pageTitle} page loaded successfully.`
            );

        };

        script.onerror = function () {

            console.error(
                `Could not load page script: ${pageScript}`
            );

            content.innerHTML = `
                <div class="page-error">

                    <h2>Page Loading Error</h2>

                    <p>
                        The page functionality could not be loaded.
                        Please refresh and try again.
                    </p>

                </div>
            `;

        };

        document.body.appendChild(script);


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
7. START PAGE INITIALIZATION
==========================================
*/

initializeUFMSPage();
