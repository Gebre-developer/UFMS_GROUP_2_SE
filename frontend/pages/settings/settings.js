
// =====================================
// UFMS SETTINGS PAGE
// Connected to PHP Backend and Neon
// =====================================

const SETTINGS_API = `${AUTH_CONFIG.apiBaseUrl}/api`;

const defaultSettings = {
    language: "English",
    email_notifications: true,
    maintenance_alerts: true,
    system_updates: false
};

let currentSettings = { ...defaultSettings };

/* =====================================
   1. API REQUEST FUNCTION
===================================== */

async function settingsApi(endpoint, options = {}) {
    const response = await fetch(`${SETTINGS_API}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || result.success === false) {
        throw new Error(
            result.message || `Request failed (${response.status}).`
        );
    }

    return result;
}

/* =====================================
   2. DISPLAY SETTINGS PAGE
===================================== */

function displaySettings() {
    const mainContent = document.querySelector(".main-content");

    if (!mainContent) {
        console.error("Main content area was not found.");
        return;
    }

    mainContent.innerHTML = `

        <div class="settings-container">

            <!-- PROFILE SETTINGS -->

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
                            maxlength="80"
                            required
                            placeholder="Enter your full name"
                        >
                    </div>

                    <div class="form-group">
                        <label for="email">Email Address</label>

                        <input
                            type="email"
                            id="email"
                            class="form-control"
                            maxlength="120"
                            required
                            placeholder="Enter your email"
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
                        <button
                            type="submit"
                            class="btn btn-primary"
                            id="saveProfileBtn"
                        >
                            Save Profile
                        </button>
                    </div>

                </form>

            </section>

            <!-- NOTIFICATION SETTINGS -->

            <section class="settings-card">

                <h3>Notification Preferences</h3>

                <p class="settings-description">
                    Choose which notifications you want to receive.
                </p>

                <div class="setting-option">

                    <div>
                        <strong>Email Notifications</strong>
                        <small>
                            Receive important updates through email.
                        </small>
                    </div>

                    <label class="toggle-switch">
                        <input
                            type="checkbox"
                            id="emailNotifications"
                        >
                        <span class="toggle-slider"></span>
                    </label>

                </div>

                <div class="setting-option">

                    <div>
                        <strong>Maintenance Alerts</strong>
                        <small>
                            Receive updates about maintenance requests.
                        </small>
                    </div>

                    <label class="toggle-switch">
                        <input
                            type="checkbox"
                            id="maintenanceAlerts"
                        >
                        <span class="toggle-slider"></span>
                    </label>

                </div>

                <div class="setting-option">

                    <div>
                        <strong>System Updates</strong>
                        <small>
                            Receive information about system changes.
                        </small>
                    </div>

                    <label class="toggle-switch">
                        <input
                            type="checkbox"
                            id="systemUpdates"
                        >
                        <span class="toggle-slider"></span>
                    </label>

                </div>

                <div class="settings-actions">
                    <button
                        class="btn btn-primary"
                        id="saveNotifications"
                    >
                        Save Preferences
                    </button>
                </div>

            </section>

            <!-- PASSWORD SETTINGS -->

            <section class="settings-card">

                <h3>Change Password</h3>

                <p class="settings-description">
                    Change your account password.
                </p>

                <form id="passwordForm">

                    <div class="form-group">
                        <label for="currentPassword">
                            Current Password
                        </label>

                        <input
                            type="password"
                            id="currentPassword"
                            class="form-control"
                            autocomplete="current-password"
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
                            maxlength="4096"
                            autocomplete="new-password"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="confirmPassword">
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            id="confirmPassword"
                            class="form-control"
                            minlength="8"
                            maxlength="4096"
                            autocomplete="new-password"
                            required
                        >
                    </div>

                    <div class="settings-actions">
                        <button
                            type="submit"
                            class="btn btn-primary"
                            id="changePasswordBtn"
                        >
                            Change Password
                        </button>
                    </div>

                </form>

                <p class="settings-message" id="passwordMessage"></p>

            </section>

            <!-- SYSTEM INFORMATION -->

            <section class="settings-card">

                <h3>System Information</h3>

                <p class="settings-description">
                    General information about the UFMS application.
                </p>

                <div class="info-item">
                    <small>System Name</small>
                    <strong>
                        University Facility Management System
                    </strong>
                </div>

                <div class="info-item">
                    <small>Version</small>
                    <strong>1.0.0</strong>
                </div>

                <div class="info-item">
                    <small>Platform</small>
                    <strong>Web Application</strong>
                </div>

                <div class="settings-actions">
                    <button
                        class="btn btn-secondary"
                        id="resetSettings"
                    >
                        Reset Preferences
                    </button>
                </div>

            </section>

        </div>

        <p class="settings-message" id="settingsMessage"></p>

    `;

    attachSettingsEvents();

    loadSettingsData();
}

/* =====================================
   3. LOAD PROFILE INFORMATION
===================================== */

async function loadProfile() {
    const result = await settingsApi("/auth/me");

    const user = result.data?.user;

    if (!user) {
        throw new Error("Unable to load your account information.");
    }

    document.getElementById("fullName").value =
        user.full_name || "";

    document.getElementById("email").value =
        user.email || "";
}

/* =====================================
   4. LOAD NOTIFICATION PREFERENCES
===================================== */

async function loadNotificationPreferences() {
    const result = await settingsApi("/settings/preferences");

    const preferences = result.data?.preferences || {};

    currentSettings = {
        language: preferences.language || "English",

        email_notifications:
            preferences.email_notifications ?? true,

        maintenance_alerts:
            preferences.maintenance_alerts ?? true,

        system_updates:
            preferences.system_updates ?? false
    };

    document.getElementById("language").value =
        currentSettings.language;

    document.getElementById("emailNotifications").checked =
        currentSettings.email_notifications;

    document.getElementById("maintenanceAlerts").checked =
        currentSettings.maintenance_alerts;

    document.getElementById("systemUpdates").checked =
        currentSettings.system_updates;
}

/* =====================================
   5. LOAD ALL SETTINGS DATA
===================================== */

async function loadSettingsData() {
    try {
        await loadProfile();

    } catch (error) {
        console.error("Profile loading error:", error);

        showSettingsMessage(error.message, "error");
    }

    try {
        await loadNotificationPreferences();

    } catch (error) {
        console.error("Preferences loading error:", error);

        showSettingsMessage(error.message, "error");
    }
}

/* =====================================
   6. SAVE PROFILE INFORMATION
===================================== */

async function saveProfile(event) {
    event.preventDefault();

    const saveButton = document.getElementById("saveProfileBtn");

    const profileData = {
        full_name: document.getElementById("fullName").value.trim(),
        email: document.getElementById("email").value.trim()
    };

    if (!profileData.full_name || !profileData.email) {
        showSettingsMessage(
            "Please complete your name and email.",
            "error"
        );

        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        await settingsApi("/settings/profile", {
            method: "PUT",
            body: JSON.stringify(profileData)
        });

        showSettingsMessage(
            "Profile information updated successfully.",
            "success"
        );

    } catch (error) {
        console.error("Profile update error:", error);

        showSettingsMessage(error.message, "error");

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Profile";
    }
}

/* =====================================
   7. SAVE NOTIFICATION PREFERENCES
===================================== */

async function saveNotifications() {
    const saveButton = document.getElementById("saveNotifications");

    const preferences = {
        language: document.getElementById("language").value,

        email_notifications:
            document.getElementById("emailNotifications").checked,

        maintenance_alerts:
            document.getElementById("maintenanceAlerts").checked,

        system_updates:
            document.getElementById("systemUpdates").checked
    };

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        await settingsApi("/settings/preferences", {
            method: "PUT",
            body: JSON.stringify(preferences)
        });

        currentSettings = { ...preferences };

        showSettingsMessage(
            "Notification preferences saved successfully.",
            "success"
        );

    } catch (error) {
        console.error("Saving preferences error:", error);

        showSettingsMessage(error.message, "error");

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Preferences";
    }
}

/* =====================================
   8. CHANGE PASSWORD
===================================== */

async function changePassword(event) {
    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const changeButton =
        document.getElementById("changePasswordBtn");

    if (newPassword.length < 8) {
        showPasswordMessage(
            "Your new password must contain at least 8 characters.",
            "error"
        );

        return;
    }

    if (newPassword !== confirmPassword) {
        showPasswordMessage(
            "The new passwords do not match.",
            "error"
        );

        return;
    }

    changeButton.disabled = true;
    changeButton.textContent = "Changing...";

    try {
        await settingsApi("/settings/password", {
            method: "PUT",
            body: JSON.stringify({
                current_password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword
            })
        });

        showPasswordMessage(
            "Your password has been changed successfully.",
            "success"
        );

        document.getElementById("passwordForm").reset();

    } catch (error) {
        console.error("Password change error:", error);

        showPasswordMessage(error.message, "error");

    } finally {
        changeButton.disabled = false;
        changeButton.textContent = "Change Password";
    }
}

/* =====================================
   9. RESET NOTIFICATION PREFERENCES
===================================== */

async function resetSettings() {
    const confirmed = confirm(
        "Are you sure you want to reset your notification preferences?"
    );

    if (!confirmed) {
        return;
    }

    const resetButton = document.getElementById("resetSettings");

    resetButton.disabled = true;
    resetButton.textContent = "Resetting...";

    try {
        await settingsApi("/settings/preferences", {
            method: "PUT",
            body: JSON.stringify(defaultSettings)
        });

        await loadNotificationPreferences();

        showSettingsMessage(
            "Notification preferences have been reset successfully.",
            "success"
        );

    } catch (error) {
        console.error("Reset preferences error:", error);

        showSettingsMessage(error.message, "error");

    } finally {
        resetButton.disabled = false;
        resetButton.textContent = "Reset Preferences";
    }
}

/* =====================================
   10. MESSAGE FUNCTIONS
===================================== */

function showSettingsMessage(message, type = "success") {
    const messageElement =
        document.getElementById("settingsMessage");

    if (!messageElement) return;

    messageElement.textContent = message;

    messageElement.className =
        `settings-message ${type}`;

    messageElement.style.display = "block";
}

function showPasswordMessage(message, type = "success") {
    const messageElement =
        document.getElementById("passwordMessage");

    if (!messageElement) return;

    messageElement.textContent = message;

    messageElement.className =
        `settings-message ${type}`;

    messageElement.style.display = "block";
}

/* =====================================
   11. EVENT LISTENERS
===================================== */

function attachSettingsEvents() {
    document.getElementById("profileForm")
        .addEventListener("submit", saveProfile);

    document.getElementById("saveNotifications")
        .addEventListener("click", saveNotifications);

    document.getElementById("passwordForm")
        .addEventListener("submit", changePassword);

    document.getElementById("resetSettings")
        .addEventListener("click", resetSettings);

    if (window.lucide) {
        window.lucide.createIcons();
    }
}

/* =====================================
   12. START SETTINGS PAGE
===================================== */

displaySettings();
