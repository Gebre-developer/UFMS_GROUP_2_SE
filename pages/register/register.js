// =====================================
// UFMS REGISTRATION PAGE
// =====================================


// Display registration form
function displayRegister() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area was not found.");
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

                <!-- Full name -->
                <div class="form-group full-width">

                    <label for="fullName">Full Name</label>

                    <input
                        type="text"
                        id="fullName"
                        class="form-control"
                        placeholder="Enter your full name"
                        required
                    >

                </div>


                <!-- Email -->
                <div class="form-group">

                    <label for="email">Email Address</label>

                    <input
                        type="email"
                        id="email"
                        class="form-control"
                        placeholder="Enter your email"
                        required
                    >

                </div>


                <!-- Phone -->
                <div class="form-group">

                    <label for="phone">Phone Number</label>

                    <input
                        type="tel"
                        id="phone"
                        class="form-control"
                        placeholder="Enter your phone number"
                        required
                    >

                </div>


                <!-- Department -->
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


                <!-- Role -->
                <div class="form-group">

                    <label for="role">Account Role</label>

                    <select id="role" class="form-control" required>

                        <option value="">Select your role</option>
                        <option value="Student">Student</option>
                        <option value="Staff">University Staff</option>
                        <option value="Maintenance Staff">Maintenance Staff</option>

                    </select>

                </div>


                <!-- Password -->
                <div class="form-group">

                    <label for="password">Password</label>

                    <div class="register-password">

                        <input
                            type="password"
                            id="password"
                            class="form-control"
                            placeholder="Create a password"
                            minlength="8"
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


                <!-- Confirm password -->
                <div class="form-group">

                    <label for="confirmPassword">Confirm Password</label>

                    <div class="register-password">

                        <input
                            type="password"
                            id="confirmPassword"
                            class="form-control"
                            placeholder="Confirm your password"
                            minlength="8"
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


                <!-- Terms -->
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


                <!-- Submit -->
                <div class="full-width">

                    <button type="submit" class="register-button">
                        Create Account
                    </button>

                </div>


                <!-- Message -->
                <div
                    class="full-width register-message"
                    id="registerMessage"
                    role="status"
                ></div>

            </form>


            <div class="register-footer">

                Already have an account?

                <a href="../login/login.html">
                    Sign in
                </a>

            </div>

        </div>

    `);

    // Initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }

    // Form events
    document.getElementById("registerForm")
        .addEventListener("submit", handleRegistration);

    document.getElementById("togglePassword")
        .addEventListener("click", () => {
            togglePasswordVisibility("password", "togglePassword");
        });

    document.getElementById("toggleConfirmPassword")
        .addEventListener("click", () => {
            togglePasswordVisibility(
                "confirmPassword",
                "toggleConfirmPassword"
            );
        });
}


// Show or hide password
function togglePasswordVisibility(inputId, buttonId) {
    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);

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


// Handle registration
function handleRegistration(event) {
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

    if (password.length < 8) {
        showRegisterMessage(
            "Password must contain at least 8 characters.",
            "error"
        );
        return;
    }

    if (password !== confirmPassword) {
        showRegisterMessage(
            "Passwords do not match. Please try again.",
            "error"
        );
        return;
    }

    if (!terms) {
        showRegisterMessage(
            "Please agree to the terms and conditions.",
            "error"
        );
        return;
    }

    // Prepare registration data without the password
    const newUser = {
        id: Date.now(),
        fullName,
        email,
        phone,
        department,
        role,
        status: "Pending"
    };

    // Save demo account information
    const users = JSON.parse(
        localStorage.getItem("ufmsUsers") || "[]"
    );

    const emailExists = users.some(
        user => user.email.toLowerCase() === email.toLowerCase()
    );

    if (emailExists) {
        showRegisterMessage(
            "An account with this email already exists.",
            "error"
        );
        return;
    }

    users.push(newUser);

    localStorage.setItem(
        "ufmsUsers",
        JSON.stringify(users)
    );

    showRegisterMessage(
        "Registration submitted successfully. Your account is pending approval.",
        "success"
    );

    document.getElementById("registerForm").reset();
}


// Display registration message
function showRegisterMessage(message, type) {
    const messageBox = document.getElementById("registerMessage");

    messageBox.textContent = message;
    messageBox.className = `full-width register-message ${type}`;
}


// Start page
displayRegister();