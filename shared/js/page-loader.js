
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

        console.error("UFMS application container was not found.");

        return;
    }


    // Read page configuration.

    const pageTitle = app.dataset.pageTitle;

    const pageDescription =
        app.dataset.pageDescription || "";

    const pageScript = app.dataset.pageScript;

    const pageLayout =
        app.dataset.pageLayout || "dashboard";


    // Validate configuration.

    if (!pageTitle || !pageScript) {

        console.error(
            "Page title or page JavaScript file is missing."
        );

        return;
    }


    if (!["dashboard", "auth"].includes(pageLayout)) {

        console.error("Invalid page layout configuration.");

        return;
    }


    try {

        /*
        ==================================
        2. CHECK AUTHENTICATION
        ==================================
        */

        const allowed = await protectCurrentPage();

        if (!allowed) return;


        /*
        ==================================
        3. CREATE THE CORRECT LAYOUT
        ==================================
        */

        if (pageLayout === "auth") {

            createAuthLayout(
                pageTitle,
                pageDescription
            );

        } else {

            createPageLayout(
                pageTitle,
                pageDescription
            );

        }


        /*
        ==================================
        4. LOAD PAGE JAVASCRIPT
        ==================================
        */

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

            const content = document.querySelector(
                pageLayout === "auth"
                    ? ".auth-main"
                    : "#page-content"
            );

            if (content) {

                content.innerHTML = `
                    <div class="page-error">

                        <h2>Page Loading Error</h2>

                        <p>
                            The page functionality could not be loaded.
                            Please refresh and try again.
                        </p>

                    </div>
                `;

            }

        };


        document.body.appendChild(script);


    } catch (error) {

        console.error(
            "UFMS page initialization failed:",
            error
        );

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
5. START PAGE INITIALIZATION
==========================================
*/

initializeUFMSPage();
