// =====================================
// UFMS LOGIN PAGE
// =====================================


// Display login form
function displayLogin() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area was not found.");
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

                <!-- Email -->
                <div class="form-group">

                    <label for="email">Email Address</label>

                    <div class="login-input">

                        <i data-lucide="mail" class="input-icon"></i>

                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            required
                        >

                    </div>

                </div>


                <!-- Password -->
                <div class="form-group">

                    <label for="password">Password</label>

                    <div class="login-input">

                        <i data-lucide="lock" class="input-icon"></i>

                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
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


                <!-- Remember me -->
                <div class="login-options">

                    <label class="remember-me">
                        <input type="checkbox" id="rememberMe">
                        Remember me
                    </label>

                    <a href="#" class="forgot-password" id="forgotPassword">
                        Forgot password?
                    </a>

                </div>


                <!-- Submit -->
                <button type="submit" class="login-button">
                    Sign In
                </button>

                <div class="login-message" id="loginMessage"></div>

            </form>


            <div class="login-footer">

                Don't have an account?

                <a href="../register/register.html">
                    Create an account
                </a>

            </div>

        </div>

    `);

    // Initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }

    // Attach events
    document.getElementById("loginForm")
        .addEventListener("submit", handleLogin);

    document.getElementById("togglePassword")
        .addEventListener("click", togglePassword);

    document.getElementById("forgotPassword")
        .addEventListener("click", handleForgotPassword);
}


// Show or hide password
function togglePassword() {
    const passwordInput = document.getElementById("password");
    const toggleButton = document.getElementById("togglePassword");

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
        lucide.createIcons();
    }
}


// Handle login form
function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const rememberMe = document.getElementById("rememberMe").checked;

    const message = document.getElementById("loginMessage");

    message.className = "login-message";
    message.textContent = "";

    if (!email || !password) {
        showLoginMessage("Please enter your email and password.", "error");
        return;
    }

    // This page is currently a frontend demonstration.
    showLoginMessage(
        "Login form validated. Connect the PHP backend to authenticate your account.",
        "success"
    );

    // Remember-me is not implemented until backend authentication is connected.
}


// Forgot password
function handleForgotPassword(event) {
    event.preventDefault();

    showLoginMessage(
        "Password recovery will be available after backend integration.",
        "error"
    );
}


// Display message
function showLoginMessage(message, type) {
    const messageBox = document.getElementById("loginMessage");

    messageBox.textContent = message;
    messageBox.className = `login-message ${type}`;
}


// Start page
displayLogin();