// =====================================
// UFMS SETTINGS PAGE
// =====================================

// Default settings
const defaultSettings = {
    fullName: "Gebreselassie Sisay",
    email: "gebre@example.com",
    language: "English",

    emailNotifications: true,
    maintenanceAlerts: true,
    systemUpdates: false
};


// Load saved settings
function loadSettings() {
    const saved = localStorage.getItem("ufmsSettings");

    return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : { ...defaultSettings };
}


// Display settings
function displaySettings() {
    const settings = loadSettings();

    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area was not found.");
        return;
    }

    mainContent.insertAdjacentHTML("beforeend", `

        <div class="settings-container">

            <!-- Profile Settings -->
            <section class="settings-card">

                <h3>Profile Information</h3>

                <p class="settings-description">
                    Update your personal account information.
                </p>

                <form id="profileForm">

                    <div class="form-group">
                        <label for="fullName">Full Name</label>
                        <input
                            type="text"
                            id="fullName"
                            class="form-control"
                            value="${escapeHTML(settings.fullName)}"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            class="form-control"
                            value="${escapeHTML(settings.email)}"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="language">Language</label>
                        <select id="language" class="form-control">
                            <option value="English">English</option>
                            <option value="Amharic">Amharic</option>
                        </select>
                    </div>

                    <div class="settings-actions">
                        <button type="submit" class="btn btn-primary">
                            Save Profile
                        </button>
                    </div>

                </form>

            </section>


            <!-- Notification Settings -->
            <section class="settings-card">

                <h3>Notification Preferences</h3>

                <p class="settings-description">
                    Choose which notifications you want to receive.
                </p>

                <div class="setting-option">
                    <div>
                        <strong>Email Notifications</strong>
                        <small>Receive important updates through email.</small>
                    </div>

                    <label class="toggle-switch">
                        <input
                            type="checkbox"
                            id="emailNotifications"
                            ${settings.emailNotifications ? "checked" : ""}
                        >
                        <span class="toggle-slider"></span>
                    </label>
                </div>

                <div class="setting-option">
                    <div>
                        <strong>Maintenance Alerts</strong>
                        <small>Receive updates about maintenance requests.</small>
                    </div>

                    <label class="toggle-switch">
                        <input
                            type="checkbox"
                            id="maintenanceAlerts"
                            ${settings.maintenanceAlerts ? "checked" : ""}
                        >
                        <span class="toggle-slider"></span>
                    </label>
                </div>

                <div class="setting-option">
                    <div>
                        <strong>System Updates</strong>
                        <small>Receive information about system changes.</small>
                    </div>

                    <label class="toggle-switch">
                        <input
                            type="checkbox"
                            id="systemUpdates"
                            ${settings.systemUpdates ? "checked" : ""}
                        >
                        <span class="toggle-slider"></span>
                    </label>
                </div>

                <div class="settings-actions">
                    <button class="btn btn-primary" id="saveNotifications">
                        Save Preferences
                    </button>
                </div>

            </section>


            <!-- Password Settings -->
            <section class="settings-card">

                <h3>Change Password</h3>

                <p class="settings-description">
                    Change your account password.
                </p>

                <form id="passwordForm">

                    <div class="form-group">
                        <label for="currentPassword">Current Password</label>
                        <input
                            type="password"
                            id="currentPassword"
                            class="form-control"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="newPassword">New Password</label>
                        <input
                            type="password"
                            id="newPassword"
                            class="form-control"
                            minlength="8"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="confirmPassword">Confirm New Password</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            class="form-control"
                            minlength="8"
                            required
                        >
                    </div>

                    <div class="settings-actions">
                        <button type="submit" class="btn btn-primary">
                            Change Password
                        </button>
                    </div>

                </form>

                <p class="settings-message" id="passwordMessage"></p>

            </section>


            <!-- System Information -->
            <section class="settings-card">

                <h3>System Information</h3>

                <p class="settings-description">
                    General information about the UFMS application.
                </p>

                <div class="info-item">
                    <small>System Name</small>
                    <strong>University Facility Management System</strong>
                </div>

                <div class="info-item" style="margin-top: 18px;">
                    <small>Version</small>
                    <strong>1.0.0</strong>
                </div>

                <div class="info-item" style="margin-top: 18px;">
                    <small>Platform</small>
                    <strong>Web Application</strong>
                </div>

                <div class="settings-actions">
                    <button class="btn btn-secondary" id="resetSettings">
                        Reset Preferences
                    </button>
                </div>

            </section>

        </div>

        <p class="settings-message" id="settingsMessage"></p>

    `);

    document.getElementById("language").value = settings.language;

    // Attach form events
    document.getElementById("profileForm")
        .addEventListener("submit", saveProfile);

    document.getElementById("saveNotifications")
        .addEventListener("click", saveNotifications);

    document.getElementById("passwordForm")
        .addEventListener("submit", changePassword);

    document.getElementById("resetSettings")
        .addEventListener("click", resetSettings);
}


// Save profile information
function saveProfile(event) {
    event.preventDefault();

    const settings = loadSettings();

    settings.fullName = document.getElementById("fullName").value.trim();
    settings.email = document.getElementById("email").value.trim();
    settings.language = document.getElementById("language").value;

    saveSettings(settings);

    showMessage("Profile information saved successfully.");
}


// Save notification preferences
function saveNotifications() {
    const settings = loadSettings();

    settings.emailNotifications =
        document.getElementById("emailNotifications").checked;

    settings.maintenanceAlerts =
        document.getElementById("maintenanceAlerts").checked;

    settings.systemUpdates =
        document.getElementById("systemUpdates").checked;

    saveSettings(settings);

    showMessage("Notification preferences saved successfully.");
}


// Change password demonstration
function changePassword(event) {
    event.preventDefault();

    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const message = document.getElementById("passwordMessage");

    if (newPassword !== confirmPassword) {
        message.textContent = "The new passwords do not match.";
        return;
    }

    message.textContent =
        "Password form validated. Real password changes require backend authentication.";

    document.getElementById("passwordForm").reset();
}


// Save settings to localStorage
function saveSettings(settings) {
    localStorage.setItem(
        "ufmsSettings",
        JSON.stringify(settings)
    );
}


// Reset preferences
function resetSettings() {
    const confirmed = confirm(
        "Are you sure you want to reset your settings?"
    );

    if (!confirmed) {
        return;
    }

    localStorage.removeItem("ufmsSettings");

    location.reload();
}


// Show success message
function showMessage(message) {
    const messageElement = document.getElementById("settingsMessage");

    messageElement.textContent = message;
}


// Prevent HTML injection
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


// Start page
displaySettings();