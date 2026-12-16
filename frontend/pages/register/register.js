
// =====================================
// UFMS REGISTRATION PAGE
// =====================================


// Display the registration form
function displayRegister() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Registration content area was not found.");
        return;
    }

    mainContent.insertAdjacentHTML("beforeend", `
        <div class="register-container">

            <div class="register-heading">
                <div class="register-logo">
                    <i data-lucide="user-plus"></i>
                </div>

                <h2>Create Your Account</h2>
                <p>Register to use university facility services.</p>
            </div>

            <form class="register-form" id="registerForm">

                <div class="form-group full-width">
                    <label for="fullName">Full Name</label>
                    <input
                        type="text"
                        id="fullName"
                        class="form-control"
                        placeholder="Enter your full name"
                        autocomplete="name"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        class="form-control"
                        placeholder="Enter your email"
                        autocomplete="email"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="phone">Phone Number</label>
                    <input
                        type="tel"
                        id="phone"
                        class="form-control"
                        placeholder="Enter your phone number"
                        autocomplete="tel"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="department">Department</label>
                    <input
                        type="text"
                        id="department"
                        class="form-control"
                        placeholder="Enter your department"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="role">Account Role</label>
                    <select id="role" class="form-control" required>
                        <option value="">Select your role</option>
                        <option value="student">Student</option>
                        <option value="faculty">Faculty Member</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="password">Password</label>

                    <div class="register-password">
                        <input
                            type="password"
                            id="password"
                            class="form-control"
                            placeholder="Create a password"
                            minlength="8"
                            autocomplete="new-password"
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

                <div class="form-group">
                    <label for="confirmPassword">Confirm Password</label>

                    <div class="register-password">
                        <input
                            type="password"
                            id="confirmPassword"
                            class="form-control"
                            placeholder="Confirm your password"
                            minlength="8"
                            autocomplete="new-password"
                            required
                        >

                        <button
                            type="button"
                            class="password-toggle"
                            id="toggleConfirmPassword"
                            aria-label="Show confirm password"
                        >
                            <i data-lucide="eye"></i>
                        </button>
                    </div>
                </div>

                <div class="full-width terms-section">
                    <input
                        type="checkbox"
                        id="terms"
                        required
                    >

                    <label for="terms">
                        I agree to the university system's terms and conditions.
                    </label>
                </div>

                <div class="full-width">
                    <button
                        type="submit"
                        class="register-button"
                        id="registerButton"
                    >
                        Create Account
                    </button>
                </div>

                <div
                    class="full-width register-message"
                    id="registerMessage"
                    role="status"
                    aria-live="polite"
                ></div>

            </form>

            <div class="register-footer">
                Already have an account?
                <a href="../login/login.html">Sign in</a>
            </div>

        </div>
    `);

    // Initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }

    // Get the registration form
    const registerForm = document.getElementById("registerForm");

    if (!registerForm) {
        console.error("Registration form was not created.");
        return;
    }

    // Listen for form submission
    registerForm.addEventListener("submit", handleRegistration);

    // Password visibility buttons
    document.getElementById("togglePassword")
        .addEventListener("click", function () {
            togglePasswordVisibility("password", "togglePassword");
        });

    document.getElementById("toggleConfirmPassword")
        .addEventListener("click", function () {
            togglePasswordVisibility(
                "confirmPassword",
                "toggleConfirmPassword"
            );
        });
}


// =====================================
// SHOW OR HIDE PASSWORD
// =====================================

function togglePasswordVisibility(inputId, buttonId) {
    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);

    if (!input || !button) return;

    const isHidden = input.type === "password";

    input.type = isHidden ? "text" : "password";

    button.innerHTML = isHidden
        ? '<i data-lucide="eye-off"></i>'
        : '<i data-lucide="eye"></i>';

    button.setAttribute(
        "aria-label",
        isHidden ? "Hide password" : "Show password"
    );

    if (window.lucide) {
        lucide.createIcons();
    }
}


// =====================================
// HANDLE REGISTRATION
// =====================================

async function handleRegistration(event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const department = document.getElementById("department").value.trim();
    const role = document.getElementById("role").value;

    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const terms = document.getElementById("terms").checked;

    const registerButton = document.getElementById("registerButton");

    // Validate full name
    if (fullName.length < 3) {
        showRegisterMessage(
            "Please enter your full name (at least 3 characters).",
            "error"
        );
        return;
    }

    // Validate email
    if (!email) {
        showRegisterMessage(
            "Please enter your email address.",
            "error"
        );
        return;
    }

    // Validate phone number
    if (!phone) {
        showRegisterMessage(
            "Please enter your phone number.",
            "error"
        );
        return;
    }

    // Validate department
    if (!department) {
        showRegisterMessage(
            "Please enter your department.",
            "error"
        );
        return;
    }

    // Only students and faculty can register publicly
    if (!["student", "faculty"].includes(role)) {
        showRegisterMessage(
            "Please select a valid account role.",
            "error"
        );
        return;
    }

    // Validate password
    if (password.length < 8) {
        showRegisterMessage(
            "Password must contain at least 8 characters.",
            "error"
        );
        return;
    }

    // Confirm password
    if (password !== confirmPassword) {
        showRegisterMessage(
            "Passwords do not match. Please try again.",
            "error"
        );
        return;
    }

    // Validate terms
    if (!terms) {
        showRegisterMessage(
            "Please agree to the terms and conditions.",
            "error"
        );
        return;
    }

    // Prevent repeated submissions
    if (registerButton.disabled) return;

    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    showRegisterMessage(
        "Submitting your registration...",
        "success"
    );

    // Prepare data for the backend
    const registrationData = {
        full_name: fullName,
        email: email,
        phone: phone,
        department: department,
        role: role,
        password: password
    };

    try {
        // Send registration data to the backend
        const result = await registerUser(registrationData);

        showRegisterMessage(
            result.message ||
            "Registration submitted successfully. You can sign in after your account is activated.",
            "success"
        );

        // Clear the form after successful registration
        document.getElementById("registerForm").reset();

    } catch (error) {
        console.error("Registration error:", error);

        showRegisterMessage(
            error.message ||
            "Registration failed. Please try again.",
            "error"
        );

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Create Account";
    }
}


// =====================================
// DISPLAY REGISTRATION MESSAGE
// =====================================

function showRegisterMessage(message, type) {
    const messageBox = document.getElementById("registerMessage");

    if (!messageBox) return;

    messageBox.textContent = message;

    messageBox.className =
        `full-width register-message ${type}`;
}


// =====================================
// START REGISTRATION PAGE
// =====================================

displayRegister();
