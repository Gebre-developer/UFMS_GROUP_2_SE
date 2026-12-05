
// =====================================
// UFMS - REPORT PROBLEM
// =====================================

// Get form elements
const problemForm = document.getElementById("problemForm");
const reportsTable = document.getElementById("reportsTable");
const formMessage = document.getElementById("formMessage");
const problemImage = document.getElementById("problemImage");

// Load previously submitted reports
let reports = [];

try {
    reports = JSON.parse(localStorage.getItem("ufmsReports")) || [];
} catch (error) {
    reports = [];
}

// Display reports when the page opens
displayReports();


// =====================================
// SUBMIT PROBLEM REPORT
// =====================================

problemForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Get form values
    const reporterName =
        document.getElementById("reporterName").value.trim();

    const reporterEmail =
        document.getElementById("reporterEmail").value.trim();

    const building =
        document.getElementById("building").value;

    const location =
        document.getElementById("location").value.trim();

    const category =
        document.getElementById("category").value;

    const priority =
        document.getElementById("priority").value;

    const problemTitle =
        document.getElementById("problemTitle").value.trim();

    const description =
        document.getElementById("description").value.trim();

    // Check image size
    if (problemImage.files.length > 0) {

        const image = problemImage.files[0];

        if (image.size > 5 * 1024 * 1024) {
            showMessage("Image size must not exceed 5MB.", "error");
            return;
        }
    }

    // Create a report object
    const report = {

        id: "RPT-" + Date.now(),

        reporterName: reporterName,
        reporterEmail: reporterEmail,

        building: building,
        location: location,

        category: category,
        priority: priority,

        title: problemTitle,
        description: description,

        status: "Pending",

        date: new Date().toLocaleDateString()

    };

    // Save report
    reports.unshift(report);

    try {
        localStorage.setItem(
            "ufmsReports",
            JSON.stringify(reports)
        );
    } catch (error) {
        reports.shift();
        showMessage(
            "Unable to save report. Check your browser storage.",
            "error"
        );
        return;
    }

    // Update report table
    displayReports();

    // Clear form
    problemForm.reset();

    // Display success message
    showMessage(
        "Your problem report has been submitted successfully!",
        "success"
    );

});


// =====================================
// DISPLAY REPORTS
// =====================================

function displayReports() {

    reportsTable.replaceChildren();

    if (reports.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "empty-message";
        cell.textContent = "No reports submitted yet.";

        row.appendChild(cell);
        reportsTable.appendChild(row);

        return;
    }

    reports.forEach(function (report) {

        const row = document.createElement("tr");

        const values = [
            report.id,
            report.title,
            report.building,
            report.priority,
            report.status,
            report.date
        ];

        values.forEach(function (value, index) {

            const cell = document.createElement("td");

            cell.textContent = value;

            // Priority colors
            if (index === 3) {

                if (value === "High") {
                    cell.className = "priority-high";
                }

                else if (value === "Emergency") {
                    cell.className = "priority-emergency";
                }

                else if (value === "Low") {
                    cell.className = "priority-low";
                }
            }

            // Status label
            if (index === 4) {

                const status = document.createElement("span");

                status.className = "status status-pending";
                status.textContent = value;

                cell.replaceChildren(status);
            }

            row.appendChild(cell);

        });

        reportsTable.appendChild(row);

    });

}


// =====================================
// DISPLAY FORM MESSAGES
// =====================================

function showMessage(message, type) {

    formMessage.textContent = message;

    formMessage.className = "form-message " + type;

}
