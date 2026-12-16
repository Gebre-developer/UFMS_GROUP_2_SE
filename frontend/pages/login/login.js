
// =====================================
// UFMS LOGIN PAGE
// =====================================


// =====================================
// DISPLAY LOGIN FORM
// =====================================

function displayLogin() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Login content area was not found.");
        return;
    }

    mainContent.insertAdjacentHTML("beforeend", `

        <div class="login-container">

            <div class="login-heading">

                <div class="login-logo">
                    <i data-lucide="building-2"></i>
                </div>

                <h2>Welcome Back</h2>

                <p>Sign in to your UFMS account</p>

            </div>

            <form class="login-form" id="loginForm">

                <div class="form-group">

                    <label for="email">Email Address</label>

                    <div class="login-input">

                        <i data-lucide="mail" class="input-icon"></i>

                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            autocomplete="email"
                            required
                        >

                    </div>

                </div>

                <div class="form-group">

                    <label for="password">Password</label>

                    <div class="login-input">

                        <i data-lucide="lock" class="input-icon"></i>

                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            autocomplete="current-password"
                            required
                        >

                        <button
                            type="button"
                            class="password-toggle"
                            id="togglePassword"
                            aria-label="Show password"
                        >
                            <i data-lucide="eye"></i>
                        </button>

                    </div>

                </div>

                <div class="login-options">

                    <label class="remember-me">
                        <input type="checkbox" id="rememberMe">
                        Remember me
                    </label>

                    <a href="#" class="forgot-password" id="forgotPassword">
                        Forgot password?
                    </a>

                </div>

                <button
                    type="submit"
                    class="login-button"
                    id="loginButton"
                >
                    Sign In
                </button>

                <div
                    class="login-message"
                    id="loginMessage"
                    role="status"
                    aria-live="polite"
                ></div>

            </form>

            <div class="login-footer">

                Don't have an account?

                <a href="../register/register.html">
                    Create an account
                </a>

            </div>

        </div>

    `);

    // Initialize Lucide icons.

    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Get form elements.

    const loginForm = document.getElementById("loginForm");
    const toggleButton = document.getElementById("togglePassword");
    const forgotPassword = document.getElementById("forgotPassword");

    // Attach event listeners.

    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }

    if (toggleButton) {
        toggleButton.addEventListener("click", togglePassword);
    }

    if (forgotPassword) {
        forgotPassword.addEventListener("click", handleForgotPassword);
    }
}


// =====================================
// SHOW OR HIDE PASSWORD
// =====================================

function togglePassword() {
    const passwordInput = document.getElementById("password");
    const toggleButton = document.getElementById("togglePassword");

    if (!passwordInput || !toggleButton) {
        return;
    }

    const isHidden = passwordInput.type === "password";

    passwordInput.type = isHidden ? "text" : "password";

    toggleButton.innerHTML = isHidden
        ? '<i data-lucide="eye-off"></i>'
        : '<i data-lucide="eye"></i>';

    toggleButton.setAttribute(
        "aria-label",
        isHidden ? "Hide password" : "Show password"
    );

    if (window.lucide) {
        window.lucide.createIcons();
    }
}


// =====================================
// HANDLE LOGIN
// =====================================

async function handleLogin(event) {
    event.preventDefault();

    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const loginButton = document.getElementById("loginButton");

    if (!emailInput || !passwordInput || !loginButton) {
        console.error("Login form elements were not found.");
        return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Validate input fields.

    if (!email || !password) {
        showLoginMessage(
            "Please enter your email and password.",
            "error"
        );
        return;
    }

    // Prevent repeated submissions.

    if (loginButton.disabled) {
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    showLoginMessage(
        "Connecting to the server...",
        "success"
    );

    try {

        // Send login credentials to the PHP backend.

        const user = await loginUser(email, password);

        // Validate the account role.

        const allowedRoles = [
            "student",
            "faculty",
            "staff",
            "admin"
        ];

        if (!user || !user.role) {
            throw new Error(
                "The server did not return valid user information."
            );
        }

        if (!allowedRoles.includes(user.role)) {
            throw new Error(
                "Your account role is not recognized. Please contact the administrator."
            );
        }

        // Save authenticated user in memory.

        window.currentUser = user;

        showLoginMessage(
            "Login successful. Redirecting to your dashboard...",
            "success"
        );

        // Redirect to dashboard.

        window.location.href = "../dashboard/dashboard.html";

    } catch (error) {

        console.error("Login error:", error);

        window.currentUser = null;

        showLoginMessage(
            error.message || "Unable to sign in. Please try again.",
            "error"
        );

    } finally {

        // Restore button if the page remains open.

        loginButton.disabled = false;
        loginButton.textContent = "Sign In";
    }
}


// =====================================
// FORGOT PASSWORD
// =====================================

function handleForgotPassword(event) {
    event.preventDefault();

    showLoginMessage(
        "Password recovery is not available yet. Please contact your system administrator.",
        "error"
    );
}


// =====================================
// DISPLAY LOGIN MESSAGE
// =====================================

function showLoginMessage(message, type) {
    const messageBox = document.getElementById("loginMessage");

    if (!messageBox) {
        return;
    }

    messageBox.textContent = message;
    messageBox.className = `login-message ${type}`;
}


// =====================================
// START LOGIN PAGE
// =====================================

displayLogin();
