
/*
========================================
UFMS AUTHENTICATION MANAGER
========================================

This file manages user authentication
and communication with the PHP backend.
*/


// =====================================
// API CONFIGURATION
// =====================================

const AUTH_CONFIG = {
    apiBaseUrl: "https://ufms-pl4j.onrender.com",

    endpoints: {
        login: "/api/auth/login",
        register: "/api/auth/register",
        currentUser: "/api/auth/me",
        logout: "/api/auth/logout"
    }
};


// =====================================
// CURRENT USER
// =====================================

function getCurrentUser() {
    return window.currentUser || null;
}

function isAuthenticated() {
    return getCurrentUser() !== null;
}

function getCurrentUserRole() {
    const user = getCurrentUser();

    return user ? user.role : null;
}


// =====================================
// BACKEND REQUEST
// =====================================

async function authRequest(endpoint, options = {}) {

    let response;

    try {

        const requestOptions = {
            ...options,
            credentials: "include",
            headers: {
                "Accept": "application/json",
                ...options.headers
            }
        };

        // Add JSON content type when sending a request body.

        if (options.body) {
            requestOptions.headers["Content-Type"] =
                "application/json";
        }

        response = await fetch(
            `${AUTH_CONFIG.apiBaseUrl}${endpoint}`,
            requestOptions
        );

    } catch (error) {

        console.error("Backend connection failed:", error);

        throw new Error(
            "Cannot connect to the UFMS server. Please check your internet connection and try again."
        );
    }


    // Read the response as text first.

    const responseText = await response.text();

    let result;

    try {

        result = responseText
            ? JSON.parse(responseText)
            : {};

    } catch (error) {

        console.error("Invalid backend response:", {
            status: response.status,
            response: responseText.slice(0, 500)
        });

        throw new Error(
            `The backend returned an invalid response (HTTP ${response.status}). Check the Render logs.`
        );
    }


    // Handle HTTP errors.

    if (!response.ok) {

        console.error("Backend request failed:", {
            status: response.status,
            response: result
        });

        throw new Error(
            result.message ||
            `Server request failed with HTTP ${response.status}.`
        );
    }


    // Handle unsuccessful API responses.

    if (result.success === false) {

        throw new Error(
            result.message || "The request was unsuccessful."
        );
    }


    // Normalize PHP response data.

    const data =
        result.data && typeof result.data === "object"
            ? result.data
            : {};

    return {
        ...result,
        ...data,

        user:
            result.user ||
            data.user ||
            null
    };
}


// =====================================
// CHECK AUTHENTICATION SESSION
// =====================================

async function checkAuthSession() {

    try {

        const result = await authRequest(
            AUTH_CONFIG.endpoints.currentUser
        );

        if (!result.user) {
            window.currentUser = null;
            return null;
        }

        window.currentUser = result.user;

        return result.user;

    } catch (error) {

        window.currentUser = null;

        console.warn(
            "Could not verify authentication:",
            error.message
        );

        return null;
    }
}


// =====================================
// LOGIN USER
// =====================================

async function loginUser(email, password) {

    if (!email || !password) {
        throw new Error(
            "Email and password are required."
        );
    }

    const result = await authRequest(
        AUTH_CONFIG.endpoints.login,
        {
            method: "POST",

            body: JSON.stringify({
                email: email,
                password: password
            })
        }
    );


    // Make sure the backend returned user information.

    if (!result.user) {

        throw new Error(
            "Login response did not contain user information."
        );
    }

    // Save authenticated user in memory.

    window.currentUser = result.user;

    return result.user;
}


// =====================================
// LOGOUT USER
// =====================================

async function logoutUser() {

    try {

        await authRequest(
            AUTH_CONFIG.endpoints.logout,
            {
                method: "POST"
            }
        );

    } finally {

        // Clear local authentication state.

        window.currentUser = null;
    }
}


// =====================================
// REGISTER USER
// =====================================

async function registerUser(userData) {

    const result = await authRequest(
        AUTH_CONFIG.endpoints.register,
        {
            method: "POST",

            body: JSON.stringify(userData)
        }
    );

    return result;
}
