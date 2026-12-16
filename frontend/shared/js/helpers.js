
// Format dates for display
function formatDate(date) {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

// Display messages to users
function showMessage(message, type = "success") {
    const oldMessage = document.querySelector(".system-message");

    if (oldMessage) {
        oldMessage.remove();
    }

    const messageBox = document.createElement("div");

    messageBox.className = `system-message ${type}`;
    messageBox.textContent = message;

    messageBox.style.padding = "12px";
    messageBox.style.marginBottom = "15px";
    messageBox.style.borderRadius = "6px";

    if (type === "success") {
        messageBox.style.background = "#dcfce7";
        messageBox.style.color = "#166534";
    } else {
        messageBox.style.background = "#fee2e2";
        messageBox.style.color = "#991b1b";
    }

    const mainContent = document.querySelector(".main-content");

    if (mainContent) {
        mainContent.prepend(messageBox);
    }
}

// Get stored demonstration data
function getStoredData(key, defaultData = []) {
    const savedData = localStorage.getItem(key);

    return savedData ? JSON.parse(savedData) : defaultData;
}

// Save demonstration data
function saveStoredData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}
