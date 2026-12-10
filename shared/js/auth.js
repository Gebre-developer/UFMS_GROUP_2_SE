
/*
========================================
UFMS AUTHENTICATION MANAGER
========================================

This file manages user authentication
and prepares communication with the
future PHP backend.

The frontend does not create secure
authentication by itself.
*/

const AUTH_CONFIG = {
    apiBaseUrl: "",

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

// Get the logged-in user's information
function getCurrentUser() {
    return window.currentUser || null;
}


// Check whether a user is logged in
function isAuthenticated() {
    return getCurrentUser() !== null;
}


// Get the current user's role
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
        result = {};
    }

    if (!response.ok) {
        throw new Error(
            result.message || "Authentication request failed."
        );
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
        throw new Error("The server did not return user information.");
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
