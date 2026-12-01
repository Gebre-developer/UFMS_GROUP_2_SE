
/* ==========================================
   UFMS - BUILDINGS MANAGEMENT
   Frontend demonstration version
========================================== */

const pageContent = document.querySelector("#page-content");

const STORAGE_KEY = "ufms_buildings";

// Sample university buildings.
// These records are used until the PHP backend is connected.

const sampleBuildings = [
    {
        id: 1,
        name: "Main Administration Building",
        code: "ADM-01",
        location: "Main Campus",
        floors: 4,
        capacity: 250,
        status: "Active",
        image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800",
        description: "Main university administration offices."
    },
    {
        id: 2,
        name: "Engineering Building",
        code: "ENG-01",
        location: "Engineering Campus",
        floors: 5,
        capacity: 500,
        status: "Active",
        image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800",
        description: "Engineering classrooms and laboratories."
    },
    {
        id: 3,
        name: "University Library",
        code: "LIB-01",
        location: "Central Campus",
        floors: 3,
        capacity: 350,
        status: "Active",
        image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800",
        description: "Main university library and reading rooms."
    },
    {
        id: 4,
        name: "Computer Science Building",
        code: "CS-01",
        location: "Technology Campus",
        floors: 4,
        capacity: 400,
        status: "Maintenance",
        image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800",
        description: "Computer science classrooms and laboratories."
    },
    {
        id: 5,
        name: "Student Cafeteria",
        code: "CAF-01",
        location: "Main Campus",
        floors: 2,
        capacity: 600,
        status: "Active",
        image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800",
        description: "Student dining and food service facility."
    },
    {
        id: 6,
        name: "Science Laboratory",
        code: "SCI-01",
        location: "Science Campus",
        floors: 3,
        capacity: 200,
        status: "Active",
        image: "https://images.unsplash.com/photo-1581093458791-9d42e3c2b0a5?w=800",
        description: "Science research and practical laboratories."
    }
];


// Load saved buildings or use the sample records.

function loadBuildings() {

    const savedBuildings = localStorage.getItem(STORAGE_KEY);

    if (savedBuildings === null) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(sampleBuildings)
        );

        return [...sampleBuildings];
    }

    try {

        const buildings = JSON.parse(savedBuildings);

        return Array.isArray(buildings) ? buildings : [];

    } catch (error) {

        console.error("Could not load building records:", error);

        return [...sampleBuildings];
    }
}


let buildings = loadBuildings();

let selectedImage = "";


// Save building records.

function saveBuildings() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(buildings)
    );
}


// Escape user-provided text before inserting it into HTML.

function escapeBuildingText(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];
    });
}


// Only accept HTTP(S) image URLs or local asset paths.

function safeImageSource(value) {

    const imagePath = String(value || "").trim();

    if (/^https?:\/\/\S+$/i.test(imagePath)) {
        return imagePath;
    }

    if (/^(\.\.\/|\.\/)?shared\/assets\/images\/[a-zA-Z0-9._/-]+$/i.test(imagePath)) {
        return imagePath;
    }

    return "";
}


// Display the main page.

function renderBuildingsPage() {

    pageContent.innerHTML = `

        <div class="buildings-page">

            <!-- Summary cards -->

            <section class="building-summary">

                <div class="building-summary-card">

                    <div class="summary-icon blue">
                        <i data-lucide="building-2"></i>
                    </div>

                    <div class="summary-info">
                        <span>Total Buildings</span>
                        <strong id="totalBuildings">0</strong>
                    </div>

                </div>


                <div class="building-summary-card">

                    <div class="summary-icon green">
                        <i data-lucide="check-circle"></i>
                    </div>

                    <div class="summary-info">
                        <span>Active Buildings</span>
                        <strong id="activeBuildings">0</strong>
                    </div>

                </div>


                <div class="building-summary-card">

                    <div class="summary-icon orange">
                        <i data-lucide="wrench"></i>
                    </div>

                    <div class="summary-info">
                        <span>Under Maintenance</span>
                        <strong id="maintenanceBuildings">0</strong>
                    </div>

                </div>

            </section>


            <!-- Page toolbar -->

            <section class="buildings-toolbar">

                <div>
                    <h3>University Buildings</h3>

                    <p>
                        View, register and manage university facilities.
                    </p>
                </div>

                <button class="building-add-button"
                        id="addBuildingButton">

                    <i data-lucide="plus"></i>
                    Add New Building

                </button>

            </section>


            <!-- Search and filters -->

            <section class="building-filters">

                <div class="building-search">

                    <i data-lucide="search"></i>

                    <input
                        type="search"
                        id="buildingSearch"
                        placeholder="Search by building name, code or location..."
                        aria-label="Search buildings"
                    >

                </div>


                <select id="buildingStatusFilter"
                        aria-label="Filter buildings by status">

                    <option value="All">All Statuses</option>

                    <option value="Active">Active</option>

                    <option value="Maintenance">Under Maintenance</option>

                </select>

            </section>


            <!-- Building cards -->

            <section class="buildings-grid"
                     id="buildingsGrid">
            </section>


            <!-- Add / Edit modal -->

            <div class="building-modal" id="buildingModal">

                <div class="building-modal-content">

                    <div class="modal-header">

                        <h3 id="modalTitle">Register New Building</h3>

                        <button type="button"
                                class="modal-close"
                                id="closeBuildingModal"
                                aria-label="Close">
                            &times;
                        </button>

                    </div>


                    <form id="buildingForm">

                        <div class="modal-body">

                            <div class="building-form-grid">

                                <div class="building-form-group">

                                    <label for="buildingName">
                                        Building Name *
                                    </label>

                                    <input
                                        type="text"
                                        id="buildingName"
                                        maxlength="100"
                                        required
                                        placeholder="Enter building name"
                                    >

                                </div>


                                <div class="building-form-group">

                                    <label for="buildingCode">
                                        Building Code *
                                    </label>

                                    <input
                                        type="text"
                                        id="buildingCode"
                                        maxlength="30"
                                        required
                                        placeholder="Example: ENG-01"
                                    >

                                </div>


                                <div class="building-form-group">

                                    <label for="buildingLocation">
                                        Location *
                                    </label>

                                    <input
                                        type="text"
                                        id="buildingLocation"
                                        maxlength="150"
                                        required
                                        placeholder="Enter campus location"
                                    >

                                </div>


                                <div class="building-form-group">

                                    <label for="buildingFloors">
                                        Number of Floors *
                                    </label>

                                    <input
                                        type="number"
                                        id="buildingFloors"
                                        min="1"
                                        max="200"
                                        required
                                        placeholder="Example: 4"
                                    >

                                </div>


                                <div class="building-form-group">

                                    <label for="buildingCapacity">
                                        Building Capacity *
                                    </label>

                                    <input
                                        type="number"
                                        id="buildingCapacity"
                                        min="1"
                                        required
                                        placeholder="Number of people"
                                    >

                                </div>


                                <div class="building-form-group">

                                    <label for="buildingStatus">
                                        Building Status
                                    </label>

                                    <select id="buildingStatus">

                                        <option value="Active">
                                            Active
                                        </option>

                                        <option value="Maintenance">
                                            Under Maintenance
                                        </option>

                                    </select>

                                </div>


                                <div class="building-form-group full">

                                    <label for="buildingImage">
                                        Building Photograph
                                    </label>

                                    <input
                                        type="file"
                                        id="buildingImage"
                                        accept="image/jpeg,image/png,image/webp"
                                    >

                                    <small>
                                        Choose JPG, PNG or WEBP image.
                                        Maximum size: 2 MB.
                                    </small>

                                    <div class="image-preview"
                                         id="imagePreview">

                                        <span>Image preview will appear here</span>

                                    </div>

                                </div>


                                <div class="building-form-group full">

                                    <label for="buildingDescription">
                                        Description
                                    </label>

                                    <textarea
                                        id="buildingDescription"
                                        maxlength="1000"
                                        placeholder="Enter building description..."
                                    ></textarea>

                                </div>

                            </div>

                        </div>


                        <div class="modal-footer">

                            <button type="button"
                                    class="cancel-button"
                                    id="cancelBuildingButton">

                                Cancel

                            </button>

                            <button type="submit"
                                    class="save-button"
                                    id="saveBuildingButton">

                                Save Building

                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </div>

    `;


    renderBuildingSummary();

    renderBuildingCards();

    setupBuildingEvents();

    if (window.lucide) {
        lucide.createIcons();
    }
}


// Update the summary statistics.

function renderBuildingSummary() {

    const total = buildings.length;

    const active = buildings.filter(
        building => building.status === "Active"
    ).length;

    const maintenance = buildings.filter(
        building => building.status === "Maintenance"
    ).length;

    document.querySelector("#totalBuildings").textContent = total;

    document.querySelector("#activeBuildings").textContent = active;

    document.querySelector("#maintenanceBuildings").textContent =
        maintenance;
}


// Display building cards.

function renderBuildingCards() {

    const grid = document.querySelector("#buildingsGrid");

    const searchText = document.querySelector("#buildingSearch")
        .value.trim().toLowerCase();

    const selectedStatus = document.querySelector(
        "#buildingStatusFilter"
    ).value;


    const filteredBuildings = buildings.filter(building => {

        const searchableInformation = [
            building.name,
            building.code,
            building.location
        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableInformation.includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            building.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });


    if (filteredBuildings.length === 0) {

        grid.innerHTML = `

            <div class="building-empty">

                <i data-lucide="building-2"></i>

                <h3>No Buildings Found</h3>

                <p>
                    No buildings match your search.
                    Try another search or add a new building.
                </p>

            </div>

        `;

        if (window.lucide) {
            lucide.createIcons();
        }

        return;
    }


    grid.innerHTML = filteredBuildings.map(building => {

        const image = safeImageSource(building.image);

        return `

            <article class="building-card">

                <div class="building-image">

                    <img
                        src="${escapeBuildingText(image)}"
                        alt="${escapeBuildingText(building.name)}"
                        loading="lazy"
                        data-building-image
                    >

                    <span class="building-code-badge">
                        ${escapeBuildingText(building.code)}
                    </span>

                </div>


                <div class="building-details">

                    <h3>
                        ${escapeBuildingText(building.name)}
                    </h3>


                    <div class="building-location">

                        <i data-lucide="map-pin"></i>

                        ${escapeBuildingText(building.location)}

                    </div>


                    <div class="building-information">

                        <div>

                            <span>Floors</span>

                            <strong>
                                ${Number(building.floors)}
                            </strong>

                        </div>


                        <div>

                            <span>Capacity</span>

                            <strong>
                                ${Number(building.capacity).toLocaleString()}
                                People
                            </strong>

                        </div>

                    </div>


                    <div class="building-card-footer">

                        <span class="building-status ${
                            building.status === "Active"
                                ? "active"
                                : "maintenance"
                        }">

                            ${escapeBuildingText(building.status)}

                        </span>


                        <div class="building-actions">

                            <button
                                type="button"
                                data-action="edit"
                                data-id="${Number(building.id)}"
                                title="Edit building"
                                aria-label="Edit ${escapeBuildingText(building.name)}">

                                <i data-lucide="pencil"></i>

                            </button>


                            <button
                                type="button"
                                class="delete"
                                data-action="delete"
                                data-id="${Number(building.id)}"
                                title="Delete building"
                                aria-label="Delete ${escapeBuildingText(building.name)}">

                                <i data-lucide="trash-2"></i>

                            </button>

                        </div>

                    </div>

                </div>

            </article>

        `;

    }).join("");


    // Use a fallback when an external photograph cannot load.
    grid.querySelectorAll("[data-building-image]").forEach(image => {

        image.addEventListener("error", () => {

            image.src =
                "https://placehold.co/800x450/e2e8f0/475569?text=Building+Image";

        }, { once: true });

    });


    if (window.lucide) {
        lucide.createIcons();
    }
}


// Open the registration form.

function openBuildingModal(building = null) {

    const modal = document.querySelector("#buildingModal");

    const form = document.querySelector("#buildingForm");

    form.reset();

    selectedImage = building ? building.image : "";

    document.querySelector("#modalTitle").textContent =
        building ? "Update Building Information" : "Register New Building";

    document.querySelector("#saveBuildingButton").textContent =
        building ? "Update Building" : "Save Building";


    if (building) {

        document.querySelector("#buildingName").value = building.name;

        document.querySelector("#buildingCode").value = building.code;

        document.querySelector("#buildingLocation").value =
            building.location;

        document.querySelector("#buildingFloors").value =
            building.floors;

        document.querySelector("#buildingCapacity").value =
            building.capacity;

        document.querySelector("#buildingStatus").value =
            building.status;

        document.querySelector("#buildingDescription").value =
            building.description || "";

        showImagePreview(building.image);

    } else {

        showImagePreview("");

    }


    modal.classList.add("open");

    document.body.style.overflow = "hidden";

    document.querySelector("#buildingName").focus();
}


// Close the form.

function closeBuildingModal() {

    document.querySelector("#buildingModal").classList.remove("open");

    document.body.style.overflow = "";

}


// Display photograph preview.

function showImagePreview(imageSource) {

    const preview = document.querySelector("#imagePreview");

    if (imageSource) {

        const image = document.createElement("img");

        image.alt = "Building photograph preview";

        image.src = imageSource;

        image.onerror = () => {
            preview.replaceChildren(
                document.createTextNode("Image could not be displayed")
            );
        };

        preview.replaceChildren(image);

    } else {

        const message = document.createElement("span");

        message.textContent = "Image preview will appear here";

        preview.replaceChildren(message);

    }
}


// Handle the selected image.

function handleImageSelection(file) {

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

        showBuildingFeedback(
            "Please select a JPG, PNG or WEBP image.",
            true
        );

        document.querySelector("#buildingImage").value = "";

        return;
    }

    if (file.size > 2 * 1024 * 1024) {

        showBuildingFeedback(
            "The image must be smaller than 2 MB.",
            true
        );

        document.querySelector("#buildingImage").value = "";

        return;
    }

    const reader = new FileReader();

    reader.onload = () => {

        selectedImage = reader.result;

        showImagePreview(selectedImage);

    };

    reader.readAsDataURL(file);
}


// Add or update a building.

function saveBuilding(event) {

    event.preventDefault();

    const name = document.querySelector("#buildingName").value.trim();

    const code = document.querySelector("#buildingCode").value
        .trim().toUpperCase();

    const location = document.querySelector("#buildingLocation")
        .value.trim();

    const floors = Number(
        document.querySelector("#buildingFloors").value
    );

    const capacity = Number(
        document.querySelector("#buildingCapacity").value
    );

    const status = document.querySelector("#buildingStatus").value;

    const description = document.querySelector(
        "#buildingDescription"
    ).value.trim();


    if (!name || !code || !location) {

        showBuildingFeedback(
            "Please complete all required fields.",
            true
        );

        return;
    }


    if (!Number.isInteger(floors) || floors < 1 ||
        !Number.isInteger(capacity) || capacity < 1) {

        showBuildingFeedback(
            "Floors and capacity must be positive whole numbers.",
            true
        );

        return;
    }


    const editId = document.querySelector("#buildingForm").dataset.editId;


    // Building codes must be unique.
    const duplicateCode = buildings.some(building => {

        return building.code.toUpperCase() === code &&
            String(building.id) !== String(editId);

    });

    if (duplicateCode) {

        showBuildingFeedback(
            "This building code is already registered.",
            true
        );

        return;
    }


    const buildingData = {

        name,
        code,
        location,
        floors,
        capacity,
        status,

        image: selectedImage ||
            "https://placehold.co/800x450/e2e8f0/475569?text=Building",

        description

    };


    if (editId) {

        buildings = buildings.map(building => {

            return String(building.id) === editId
                ? { ...building, ...buildingData }
                : building;

        });

        showBuildingFeedback(
            "Building information updated successfully."
        );

    } else {

        const newBuilding = {

            id: Date.now(),

            ...buildingData

        };

        buildings.unshift(newBuilding);

        showBuildingFeedback(
            "New building registered successfully."
        );

    }


    saveBuildings();

    closeBuildingModal();

    document.querySelector("#buildingForm").dataset.editId = "";

    renderBuildingSummary();

    renderBuildingCards();
}


// Edit an existing building.

function editBuilding(id) {

    const building = buildings.find(
        item => String(item.id) === String(id)
    );

    if (!building) return;

    document.querySelector("#buildingForm").dataset.editId = building.id;

    openBuildingModal(building);
}


// Delete a building.

function deleteBuilding(id) {

    const building = buildings.find(
        item => String(item.id) === String(id)
    );

    if (!building) return;

    const confirmed = window.confirm(
        `Are you sure you want to delete "${building.name}"?`
    );

    if (!confirmed) return;


    buildings = buildings.filter(
        item => String(item.id) !== String(id)
    );


    saveBuildings();

    renderBuildingSummary();

    renderBuildingCards();

    showBuildingFeedback(
        "Building deleted successfully."
    );
}


// Display feedback messages.

function showBuildingFeedback(message, isError = false) {

    const oldMessage = document.querySelector(".building-feedback");

    if (oldMessage) {
        oldMessage.remove();
    }

    const messageBox = document.createElement("div");

    messageBox.className = "building-feedback";

    messageBox.textContent = message;

    if (isError) {
        messageBox.style.background = "#b91c1c";
    }

    document.body.appendChild(messageBox);

    window.setTimeout(() => {

        messageBox.remove();

    }, 3000);
}


// Register page event listeners.

function setupBuildingEvents() {

    const modal = document.querySelector("#buildingModal");

    const form = document.querySelector("#buildingForm");


    document.querySelector("#addBuildingButton")
        .addEventListener("click", () => {

            form.dataset.editId = "";

            openBuildingModal();

        });


    document.querySelector("#closeBuildingModal")
        .addEventListener("click", closeBuildingModal);


    document.querySelector("#cancelBuildingButton")
        .addEventListener("click", closeBuildingModal);


    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeBuildingModal();
        }

    });


    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && modal.classList.contains("open")) {
            closeBuildingModal();
        }

    });


    form.addEventListener("submit", saveBuilding);


    document.querySelector("#buildingSearch")
        .addEventListener("input", renderBuildingCards);


    document.querySelector("#buildingStatusFilter")
        .addEventListener("change", renderBuildingCards);


    document.querySelector("#buildingImage")
        .addEventListener("change", event => {

            handleImageSelection(event.target.files[0]);

        });


    // Use event delegation for edit and delete buttons.
    document.querySelector("#buildingsGrid")
        .addEventListener("click", event => {

            const actionButton = event.target.closest("[data-action]");

            if (!actionButton) return;

            const action = actionButton.dataset.action;

            const id = actionButton.dataset.id;

            if (action === "edit") {
                editBuilding(id);
            }

            if (action === "delete") {
                deleteBuilding(id);
            }

        });

}


// Start the page.

renderBuildingsPage();
