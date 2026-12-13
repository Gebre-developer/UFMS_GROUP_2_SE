
/* ==========================================
   UFMS - BUILDINGS MANAGEMENT
   Connected to PHP API, Neon and Cloudinary
========================================== */

const BUILDING_API = `${AUTH_CONFIG.apiBaseUrl}/api`;

const pageContent = document.querySelector("#page-content");

let buildings = [];
let selectedImageFile = null;
let selectedImageUrl = "";
let isSavingBuilding = false;


/* ==========================================
   1. API COMMUNICATION
========================================== */

async function buildingApi(endpoint, options = {}) {

    const response = await fetch(`${BUILDING_API}${endpoint}`, {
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
            result.message || "The request could not be completed."
        );
    }

    return result;
}


// Upload building image using FormData.
async function uploadBuildingImage(file) {

    const formData = new FormData();

    formData.append("image", file);

    const response = await fetch(
        `${BUILDING_API}/buildings/upload-image`,
        {
            method: "POST",
            credentials: "include",
            body: formData
        }
    );

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("The image server returned an invalid response.");
    }

    if (!response.ok || result.success === false) {
        throw new Error(
            result.message || "Unable to upload building image."
        );
    }

    const imageUrl = result.data?.image_url;

    if (!imageUrl) {
        throw new Error("The image server did not return an image URL.");
    }

    return imageUrl;
}


/* ==========================================
   2. MAP BACKEND DATA
========================================== */

function mapBuildingFromApi(building) {

    return {
        id: Number(building.id),
        name: building.name || "",
        code: building.code || "",
        location: building.campus || "",
        floors: Number(building.floors),
        capacity: Number(building.capacity),

        status: building.status === "maintenance"
            ? "Maintenance"
            : "Active",

        image: building.image_url || "",
        description: building.description || ""
    };
}


function mapBuildingToApi(building) {

    return {
        name: building.name,
        code: building.code,
        campus: building.location,
        floors: building.floors,
        capacity: building.capacity,

        status: building.status === "Maintenance"
            ? "maintenance"
            : "operational",

        image_url: building.image || null,
        description: building.description || null
    };
}


/* ==========================================
   3. LOAD BUILDINGS FROM NEON
========================================== */

async function loadBuildings() {

    try {

        const result = await buildingApi("/buildings");

        const records = result.data?.buildings;

        if (!Array.isArray(records)) {
            throw new Error("The server returned invalid building data.");
        }

        buildings = records.map(mapBuildingFromApi);

        renderBuildingSummary();
        renderBuildingCards();

    } catch (error) {

        console.error("Building loading error:", error);

        buildings = [];

        renderBuildingSummary();
        renderBuildingCards();

        showBuildingFeedback(
            error.message || "Unable to load buildings from the server.",
            true
        );
    }
}


/* ==========================================
   4. ESCAPE USER-PROVIDED TEXT
========================================== */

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


/* ==========================================
   5. VALIDATE IMAGE SOURCE
========================================== */

function safeImageSource(value) {

    const imagePath = String(value || "").trim();

    if (!imagePath) {
        return "";
    }

    try {

        const parsedURL = new URL(imagePath, window.location.origin);

        if (
            parsedURL.protocol === "http:" ||
            parsedURL.protocol === "https:"
        ) {
            return imagePath;
        }

    } catch {
        return "";
    }

    return "";
}


/* ==========================================
   6. RENDER MAIN BUILDINGS PAGE
========================================== */

function renderBuildingsPage() {

    if (!pageContent) {

        console.error("The #page-content element was not found.");

        return;
    }

    pageContent.innerHTML = `

        <div class="buildings-page">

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


            <section class="buildings-toolbar">

                <div>
                    <h3>University Buildings</h3>

                    <p>
                        View, register and manage university facilities.
                    </p>
                </div>

                <button
                    type="button"
                    class="building-add-button"
                    id="addBuildingButton"
                >
                    <i data-lucide="plus"></i>
                    Add New Building
                </button>

            </section>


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


                <select
                    id="buildingStatusFilter"
                    aria-label="Filter buildings by status"
                >

                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Maintenance">Under Maintenance</option>

                </select>

            </section>


            <section
                class="buildings-grid"
                id="buildingsGrid"
            ></section>


            <div class="building-modal" id="buildingModal">

                <div class="building-modal-content">

                    <div class="modal-header">

                        <h3 id="modalTitle">Register New Building</h3>

                        <button
                            type="button"
                            class="modal-close"
                            id="closeBuildingModal"
                            aria-label="Close"
                        >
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

                                    <div
                                        class="image-preview"
                                        id="imagePreview"
                                    >

                                        <span>
                                            Image preview will appear here
                                        </span>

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

                            <button
                                type="button"
                                class="cancel-button"
                                id="cancelBuildingButton"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                class="save-button"
                                id="saveBuildingButton"
                            >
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
    refreshBuildingIcons();

    loadBuildings();
}


/* ==========================================
   7. REFRESH LUCIDE ICONS
========================================== */

function refreshBuildingIcons() {

    if (window.lucide) {
        window.lucide.createIcons();
    }
}


/* ==========================================
   8. BUILDING SUMMARY STATISTICS
========================================== */

function renderBuildingSummary() {

    const totalElement = document.querySelector("#totalBuildings");

    const activeElement = document.querySelector("#activeBuildings");

    const maintenanceElement = document.querySelector(
        "#maintenanceBuildings"
    );

    if (!totalElement || !activeElement || !maintenanceElement) {
        return;
    }

    const total = buildings.length;

    const active = buildings.filter(
        building => building.status === "Active"
    ).length;

    const maintenance = buildings.filter(
        building => building.status === "Maintenance"
    ).length;

    totalElement.textContent = total;
    activeElement.textContent = active;
    maintenanceElement.textContent = maintenance;
}


/* ==========================================
   9. DISPLAY BUILDING CARDS
========================================== */

function renderBuildingCards() {

    const grid = document.querySelector("#buildingsGrid");

    const searchInput = document.querySelector("#buildingSearch");

    const statusFilter = document.querySelector(
        "#buildingStatusFilter"
    );

    if (!grid || !searchInput || !statusFilter) {
        return;
    }

    const searchText = searchInput.value.trim().toLowerCase();

    const selectedStatus = statusFilter.value;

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

        refreshBuildingIcons();

        return;
    }


    grid.innerHTML = filteredBuildings.map(building => {

        const image = safeImageSource(building.image);

        const imageHTML = image
            ? `
                <img
                    src="${escapeBuildingText(image)}"
                    alt="${escapeBuildingText(building.name)}"
                    loading="lazy"
                    data-building-image
                >
              `
            : `
                <div class="building-image-placeholder">
                    <i data-lucide="building-2"></i>
                </div>
              `;

        return `

            <article class="building-card">

                <div class="building-image">

                    ${imageHTML}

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

                        <span class="building-status ${building.status === "Active"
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
                                aria-label="Edit ${escapeBuildingText(building.name)}"
                            >
                                <i data-lucide="pencil"></i>
                            </button>


                            <button
                                type="button"
                                class="delete"
                                data-action="delete"
                                data-id="${Number(building.id)}"
                                title="Delete building"
                                aria-label="Delete ${escapeBuildingText(building.name)}"
                            >
                                <i data-lucide="trash-2"></i>
                            </button>

                        </div>

                    </div>

                </div>

            </article>

        `;

    }).join("");


    // Handle images that cannot be loaded.
    grid.querySelectorAll("[data-building-image]").forEach(image => {

        image.addEventListener("error", () => {

            const placeholder = document.createElement("div");

            placeholder.className = "building-image-placeholder";

            placeholder.textContent = "Building image unavailable";

            image.replaceWith(placeholder);

        }, { once: true });

    });

    refreshBuildingIcons();
}


/* ==========================================
   10. OPEN BUILDING FORM
========================================== */

function openBuildingModal(building = null) {

    const modal = document.querySelector("#buildingModal");

    const form = document.querySelector("#buildingForm");

    if (!modal || !form) return;

    form.reset();

    selectedImageFile = null;

    selectedImageUrl = building
        ? building.image
        : "";

    document.querySelector("#modalTitle").textContent =
        building
            ? "Update Building Information"
            : "Register New Building";

    document.querySelector("#saveBuildingButton").textContent =
        building
            ? "Update Building"
            : "Save Building";


    if (building) {

        document.querySelector("#buildingName").value =
            building.name;

        document.querySelector("#buildingCode").value =
            building.code;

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


/* ==========================================
   11. CLOSE BUILDING FORM
========================================== */

function closeBuildingModal() {

    const modal = document.querySelector("#buildingModal");

    if (!modal) return;

    modal.classList.remove("open");

    document.body.style.overflow = "";
}


/* ==========================================
   12. IMAGE PREVIEW
========================================== */

function showImagePreview(imageSource) {

    const preview = document.querySelector("#imagePreview");

    if (!preview) return;

    const safeSource = safeImageSource(imageSource);

    if (safeSource) {

        const image = document.createElement("img");

        image.alt = "Building photograph preview";

        image.src = safeSource;

        image.onerror = () => {

            const message = document.createElement("span");

            message.textContent = "Image could not be displayed";

            preview.replaceChildren(message);

        };

        preview.replaceChildren(image);

    } else {

        const message = document.createElement("span");

        message.textContent = "Image preview will appear here";

        preview.replaceChildren(message);

    }
}


/* ==========================================
   13. HANDLE IMAGE SELECTION
========================================== */

function handleImageSelection(file) {

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {

        selectedImageFile = null;

        showBuildingFeedback(
            "Please select a JPG, PNG or WEBP image.",
            true
        );

        document.querySelector("#buildingImage").value = "";

        return;
    }

    if (file.size <= 0 || file.size > 2 * 1024 * 1024) {

        selectedImageFile = null;

        showBuildingFeedback(
            "The image must be larger than 0 bytes and no bigger than 2 MB.",
            true
        );

        document.querySelector("#buildingImage").value = "";

        return;
    }

    selectedImageFile = file;

    const reader = new FileReader();

    reader.onload = () => {

        if (typeof reader.result !== "string") {

            showBuildingFeedback(
                "The selected image could not be processed.",
                true
            );

            return;
        }

        showImagePreview(reader.result);
    };

    reader.onerror = () => {

        showBuildingFeedback(
            "Could not read the selected image.",
            true
        );

    };

    reader.readAsDataURL(file);
}


/* ==========================================
   14. SAVE BUILDING TO DATABASE
========================================== */

async function saveBuilding(event) {

    event.preventDefault();

    if (isSavingBuilding) return;

    const name = document.querySelector("#buildingName")
        .value.trim();

    const code = document.querySelector("#buildingCode")
        .value.trim().toUpperCase();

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


    if (
        !Number.isInteger(floors) ||
        floors < 1 ||
        floors > 200 ||
        !Number.isInteger(capacity) ||
        capacity < 1
    ) {

        showBuildingFeedback(
            "Enter valid positive whole numbers for floors and capacity.",
            true
        );

        return;
    }


    if (!["Active", "Maintenance"].includes(status)) {

        showBuildingFeedback(
            "Please select a valid building status.",
            true
        );

        return;
    }


    const form = document.querySelector("#buildingForm");

    const editId = form.dataset.editId || "";


    // Check duplicate building codes in currently loaded records.
    const duplicateCode = buildings.some(building => {

        return String(building.code).toUpperCase() === code &&
            String(building.id) !== String(editId);

    });

    if (duplicateCode) {

        showBuildingFeedback(
            "This building code is already registered.",
            true
        );

        return;
    }


    const saveButton = document.querySelector("#saveBuildingButton");

    isSavingBuilding = true;

    saveButton.disabled = true;

    saveButton.textContent = "Saving...";


    try {

        // Step 1: Upload a new image if one was selected.
        if (selectedImageFile) {

            selectedImageUrl = await uploadBuildingImage(
                selectedImageFile
            );

            // Prevent uploading the same image again on retry.
            selectedImageFile = null;

        }


        // Step 2: Prepare building information.
        const buildingData = mapBuildingToApi({

            name,
            code,
            location,
            floors,
            capacity,
            status,
            image: selectedImageUrl,
            description

        });


        // Step 3: Create or update the database record.
        if (editId) {

            const result = await buildingApi("/buildings", {

                method: "PUT",

                body: JSON.stringify({

                    id: Number(editId),

                    ...buildingData

                })

            });

            showBuildingFeedback(
                result.message || "Building updated successfully."
            );

        } else {

            const result = await buildingApi("/buildings", {

                method: "POST",

                body: JSON.stringify(buildingData)

            });

            showBuildingFeedback(
                result.message || "Building registered successfully."
            );

        }


        // Step 4: Close the form and reload database records.
        closeBuildingModal();

        form.dataset.editId = "";

        await loadBuildings();


    } catch (error) {

        console.error("Building save error:", error);

        showBuildingFeedback(
            error.message || "Unable to save building.",
            true
        );

    } finally {

        isSavingBuilding = false;

        saveButton.disabled = false;

        saveButton.textContent = editId
            ? "Update Building"
            : "Save Building";
    }
}


/* ==========================================
   15. EDIT BUILDING
========================================== */

function editBuilding(id) {

    const building = buildings.find(
        item => String(item.id) === String(id)
    );

    if (!building) return;

    document.querySelector("#buildingForm").dataset.editId =
        building.id;

    openBuildingModal(building);
}


/* ==========================================
   16. DELETE BUILDING FROM DATABASE
========================================== */

async function deleteBuilding(id) {

    const building = buildings.find(
        item => String(item.id) === String(id)
    );

    if (!building) return;

    const confirmed = window.confirm(
        `Are you sure you want to delete "${building.name}"?`
    );

    if (!confirmed) return;

    try {

        const result = await buildingApi("/buildings", {

            method: "DELETE",

            body: JSON.stringify({
                id: Number(id)
            })

        });

        showBuildingFeedback(
            result.message || "Building deleted successfully."
        );

        await loadBuildings();

    } catch (error) {

        console.error("Building deletion error:", error);

        showBuildingFeedback(
            error.message || "Unable to delete building.",
            true
        );
    }
}


/* ==========================================
   17. FEEDBACK MESSAGE
========================================== */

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
    }, 4000);
}


/* ==========================================
   18. SETUP PAGE EVENTS
========================================== */

function setupBuildingEvents() {

    const modal = document.querySelector("#buildingModal");

    const form = document.querySelector("#buildingForm");


    // Open new building form.
    document.querySelector("#addBuildingButton")
        .addEventListener("click", () => {

            form.dataset.editId = "";

            openBuildingModal();

        });


    // Close modal buttons.
    document.querySelector("#closeBuildingModal")
        .addEventListener("click", closeBuildingModal);


    document.querySelector("#cancelBuildingButton")
        .addEventListener("click", closeBuildingModal);


    // Close modal when clicking outside its content.
    modal.addEventListener("click", event => {

        if (event.target === modal) {
            closeBuildingModal();
        }

    });


    // Close modal with Escape key.
    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            modal.classList.contains("open")
        ) {
            closeBuildingModal();
        }

    });


    // Submit building form.
    form.addEventListener("submit", saveBuilding);


    // Search buildings.
    document.querySelector("#buildingSearch")
        .addEventListener("input", renderBuildingCards);


    // Filter buildings.
    document.querySelector("#buildingStatusFilter")
        .addEventListener("change", renderBuildingCards);


    // Select building photograph.
    document.querySelector("#buildingImage")
        .addEventListener("change", event => {

            handleImageSelection(event.target.files[0]);

        });


    // Handle edit and delete actions.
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


/* ==========================================
   19. START BUILDINGS PAGE
========================================== */

renderBuildingsPage();
