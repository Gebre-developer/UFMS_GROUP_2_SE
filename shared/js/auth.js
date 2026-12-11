
/*
========================================
UFMS AUTHENTICATION MANAGER
========================================

This file manages user authentication
and communication with the PHP backend.
*/

const AUTH_CONFIG = {
    apiBaseUrl: "https://ufms-pl4j.onrender.com",

    endpoints: {
        login: "/api/auth/login",
        register: "/api/auth/register",
        currentUser: "/api/auth/me",
        logout: "/api/auth/logout"
    }
};


/*
========================================
CURRENT USER
========================================
*/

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


/*
========================================
BACKEND REQUEST
========================================
*/

async function authRequest(endpoint, options = {}) {

    const response = await fetch(
        `${AUTH_CONFIG.apiBaseUrl}${endpoint}`,
        {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        }
    );

    let result = {};

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(
            result.message || "Authentication request failed."
        );
    }

    // PHP returns user information inside result.data.
    // Make it available directly as result.user.
    if (result.data && typeof result.data === "object") {
        result = {
            ...result,
            ...result.data
        };
    }

    return result;
}


/*
========================================
CHECK SESSION WITH BACKEND
========================================
*/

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


/*
========================================
LOGIN
========================================
*/

async function loginUser(email, password) {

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

    if (!result.user) {
        throw new Error(
            "The server did not return user information."
        );
    }

    window.currentUser = result.user;

    return result.user;
}


/*
========================================
LOGOUT
========================================
*/

async function logoutUser() {

    try {

        await authRequest(
            AUTH_CONFIG.endpoints.logout,
            {
                method: "POST"
            }
        );

    } finally {

        window.currentUser = null;
    }
}


/*
========================================
REGISTRATION
========================================
*/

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
