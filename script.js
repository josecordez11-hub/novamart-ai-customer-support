
// ==========================================
// NOVAMART ADMIN DASHBOARD
// LIVE SUPPORT TICKET API
// ==========================================

// n8n production webhook URL
const API_URL =
    "http://localhost:5678/webhook/novamart/admin/tickets";
const UPDATE_API_URL = "http://localhost:5678/webhook/novamart/admin/tickets/update";
// Store tickets retrieved from PostgreSQL
const DEACTIVATE_PRODUCT_API_URL =
    "http://localhost:5678/webhook/novamart/admin/products/deactivate";
const REACTIVATE_PRODUCT_API_URL =
    "http://localhost:5678/webhook/novamart/admin/products/reactivate";

let tickets = [];

let selectedTicket = null;


// ==========================================
// 1. SECURITY: ESCAPE DATABASE VALUES
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));

}


// ==========================================
// 2. FORMAT DATE
// ==========================================

function formatDate(value) {

    if (!value) return "—";

    const date = new Date(value);

    if (isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });

}


// ==========================================
// 3. GENERATE STATUS AND PRIORITY LABELS
// ==========================================

function pill(value) {

    const className = String(value || "")
        .toLowerCase()
        .replace(/\s+/g, "");

    return `
        <span class="pill ${escapeHTML(className)}">
            ${escapeHTML(value || "Unknown")}
        </span>
    `;

}


// ==========================================
// 4. GENERATE TABLE ROWS
// ==========================================

function renderRows(list, showAction = true) {

    return list.map(ticket => `

        <tr>

            <td class="id">
                ${escapeHTML(ticket.ticket_id)}
            </td>

            <td>
                ${escapeHTML(ticket.full_name || ticket.customer_id)}
            </td>

            <td>
                ${escapeHTML(ticket.issue_type)}
            </td>

            <td>
                ${pill(ticket.priority)}
            </td>

            <td>
                ${pill(ticket.status)}
            </td>

            <td>
                ${formatDate(ticket.created_at)}
            </td>

            ${showAction ? `
                <td>
                    <button
                        class="action"
                        data-ticket-id="${escapeHTML(ticket.ticket_id)}">
                        •••
                    </button>
                </td>
            ` : ""}

        </tr>

    `).join("");

}


// ==========================================
// 5. DISPLAY RECENT SUPPORT TICKETS
// ==========================================

function renderRecentTickets() {

    const recent = [...tickets]
        .sort((a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        )
        .slice(0, 4);

    document.getElementById("recentRows").innerHTML =
        recent.length
            ? renderRows(recent, false)
            : `<tr>
                <td colspan="6">No support tickets yet.</td>
               </tr>`;

}


// ==========================================
// 6. DISPLAY ALL SUPPORT TICKETS
// ==========================================

function renderTickets() {

    const search = document
        .getElementById("search")
        .value.toLowerCase().trim();

    const status = document.getElementById("status").value;

    const priority = document.getElementById("priority").value;


    const filteredTickets = tickets.filter(ticket => {

        const searchable = [

            ticket.ticket_id,
            ticket.customer_id,
            ticket.full_name,
            ticket.email,
            ticket.order_id,
            ticket.issue_type,
            ticket.description

        ].join(" ").toLowerCase();


        return searchable.includes(search)

            && (!status || ticket.status === status)

            && (!priority || ticket.priority === priority);

    });


    document.getElementById("ticketRows").innerHTML =

        filteredTickets.length

            ? renderRows(filteredTickets)

            : `<tr>
                <td colspan="7">No matching tickets found.</td>
               </tr>`;


    // Update dashboard counters

    document.getElementById("allN").textContent =
        tickets.length;

    document.getElementById("openN").textContent =
        tickets.filter(t => t.status === "Open").length;

    document.getElementById("reviewN").textContent =
        tickets.filter(t => t.status === "In Review").length;

    document.getElementById("resolvedN").textContent =
        tickets.filter(t => t.status === "Resolved").length;

}


// ==========================================
// 7. LOAD TICKETS FROM N8N AND POSTGRESQL
// ==========================================

async function loadTickets() {

    try {

        console.log("Connecting to NovaMart API...");

        const response = await fetch(API_URL, {

            method: "GET",

            headers: {
                "Accept": "application/json"
            }

        });


        if (!response.ok) {

            throw new Error(
                "API Error: " + response.status
            );

        }


        const result = await response.json();


        // Check API response structure

        if (!Array.isArray(result.tickets)) {

            throw new Error(
                "Invalid API response. Expected a tickets array."
            );

        }


        // Store database records

        tickets = result.tickets;


        // Display actual database records

        renderRecentTickets();

        renderTickets();


        console.log(
            "Successfully loaded tickets:",
            tickets
        );


        // Update connection indicator if present

        const apiStatus = document.getElementById("apiStatus");

        if (apiStatus) {

            apiStatus.textContent =
                "● Connected to database";

            apiStatus.style.color = "#42a77e";

        }


    } catch (error) {

        console.error(
            "NovaMart API connection failed:",
            error
        );


        const apiStatus = document.getElementById("apiStatus");

        if (apiStatus) {

            apiStatus.textContent =
                "● API connection failed";

            apiStatus.style.color = "#d28a53";

        }


        document.getElementById("recentRows").innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load support tickets.
                </td>
            </tr>
        `;


        document.getElementById("ticketRows").innerHTML = `
            <tr>
                <td colspan="7">
                    Unable to retrieve tickets from the database.
                </td>
            </tr>
        `;

    }

}


// =====================================
// NOVAMART PRODUCTS & INVENTORY
// =====================================

const PRODUCTS_API_URL =
    "http://localhost:5678/webhook/novamart/admin/products";

let products = [];

// Load products from PostgreSQL through n8n
async function loadProducts() {
    const message = document.getElementById("productMessage");
    const rows = document.getElementById("productRows");

    message.textContent = "Loading products...";

    try {
        const response = await fetch(PRODUCTS_API_URL);

        if (!response.ok) {
            throw new Error("Products API request failed.");
        }

        const result = await response.json();

        if (!Array.isArray(result.products)) {
            throw new Error("Invalid products API response.");
        }

        products = result.products;

        renderProducts();
        updateProductSummary();

        message.textContent =
            `${products.length} products loaded successfully.`;

    } catch (error) {
        console.error("Products API error:", error);

        rows.innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load products. Check the API connection.
                </td>
            </tr>
        `;

        message.textContent = "Failed to load products.";
    }
}


// Render product table
function renderProducts() {
    const rows = document.getElementById("productRows");

    const search = document
        .getElementById("productSearch")
        .value.toLowerCase()
        .trim();

    const category =
        document.getElementById("productCategory").value;

    const stockFilter =
        document.getElementById("productStockFilter").value;

    const filteredProducts = products.filter(product => {

        const matchesSearch =
            product.product_name.toLowerCase().includes(search) ||
            product.product_id.toLowerCase().includes(search);

        const matchesCategory =
            !category || product.category === category;

        let matchesStock = true;

        if (stockFilter === "available") {
            matchesStock = Number(product.stock_quantity) > 5;
        } else if (stockFilter === "low") {
            matchesStock =
                Number(product.stock_quantity) >= 1 &&
                Number(product.stock_quantity) <= 5;
        } else if (stockFilter === "out") {
            matchesStock = Number(product.stock_quantity) === 0;
        }

        return matchesSearch && matchesCategory && matchesStock;
    });

    if (filteredProducts.length === 0) {
        rows.innerHTML = `
            <tr>
                <td colspan="7">No matching products found.</td>
            </tr>
        `;
        return;
    }

    rows.innerHTML = filteredProducts.map(product => {

       
const stock = Number(product.stock_quantity);

let status = "In Stock";
let statusClass = "resolved";

if (product.is_active === false) {
    status = "Deactivated";
    statusClass = "rejected";
} else if (stock === 0) {
    status = "Out of Stock";
    statusClass = "rejected";
} else if (stock <= 5) {
    status = "Low Stock";
    statusClass = "inreview";
}


        return `
            <tr>
                <td class="id">${escapeHTML(product.product_id)}</td>
                <td><strong>${escapeHTML(product.product_name)}</strong></td>
                <td>${escapeHTML(product.category || "Uncategorized")}</td>
                <td>₱${Number(product.price).toLocaleString(
                    "en-PH",
                    { minimumFractionDigits: 2 }
                )}</td>
                <td>${stock}</td>
                <td>
    <span class="status ${statusClass}">
        ${status}
    </span>


<td>
    ${product.is_active === false
        ? `
            <button
                class="btn primary"
                onclick="reactivateProduct('${escapeHTML(product.product_id)}')"
                style="padding:7px 12px;font-size:12px">
                Reactivate
            </button>
        `
        : `
            <button
                class="btn primary"
                onclick="openProductEditor('${escapeHTML(product.product_id)}')"
                style="padding:7px 12px;font-size:12px">
                Edit
            </button>

            <button
                class="btn"
                onclick="deactivateProduct('${escapeHTML(product.product_id)}')"
                style="padding:7px 12px;font-size:12px;color:#c0392b">
                Deactivate
            </button>
        `
    }
</td>


            </tr>
        `;

    }).join("");
}


// =====================================
// EDIT PRODUCT
// =====================================

const UPDATE_PRODUCT_API_URL =
    "http://localhost:5678/webhook/novamart/admin/products/update";

function openProductEditor(productId) {
    const product = products.find(
        p => p.product_id === productId
    );

    if (!product) {
        alert("Product not found.");
        return;
    }

    document.getElementById("editProductId").value =
        product.product_id;

    document.getElementById("editProductName").value =
        product.product_name;

    document.getElementById("editProductPrice").value =
        product.price;

    document.getElementById("editProductStock").value =
        product.stock_quantity;

    document.getElementById("productEditMessage").textContent = "";

    document.getElementById("productModal").classList.add("show");
}

function closeProductEditor() {
    document.getElementById("productModal").classList.remove("show");
}

async function saveProductChanges() {
    const productId =
        document.getElementById("editProductId").value;

    const priceInput =
        document.getElementById("editProductPrice").value;

    const stockInput =
        document.getElementById("editProductStock").value;

    const price = Number(priceInput);
    const stock = Number(stockInput);

    const message =
        document.getElementById("productEditMessage");

    const saveButton =
        document.getElementById("saveProductButton");

    // Validate price
    if (priceInput.trim() === "" || !Number.isFinite(price) || price < 0) {
        message.textContent = "Enter a valid non-negative price.";
        return;
    }

    // Validate stock
    if (
        stockInput.trim() === "" ||
        !Number.isInteger(stock) ||
        stock < 0
    ) {
        message.textContent =
            "Stock quantity must be a non-negative whole number.";
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        const response = await fetch(UPDATE_PRODUCT_API_URL, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                product_id: productId,
                price: price,
                stock_quantity: stock
            })
        });

        const result = await response.json();

        if (!response.ok || !result.product?.product_id) {
            throw new Error(
                result.message || "Product update failed."
            );
        }

        message.textContent = "Product updated successfully!";

        await loadProducts();

        closeProductEditor();

        alert("Product information saved successfully!");

    } catch (error) {
        console.error("Product update error:", error);

        message.textContent =
            "Unable to save changes. Check the API connection.";

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
    }
}


// =====================================
// DEACTIVATE PRODUCT
// =====================================

async function deactivateProduct(productId) {

    const product = products.find(
        p => p.product_id === productId
    );

    if (!product) {
        alert("Product not found.");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to deactivate ${product.product_name}?\n\n` +
        "This product will no longer appear in the active product catalog."
    );

    if (!confirmed) return;

    try {
        const response = await fetch(DEACTIVATE_PRODUCT_API_URL, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                product_id: productId
            })
        });

        const result = await response.json();

        if (!response.ok || !result.product?.product_id) {
            throw new Error(
                result.message || "Product deactivation failed."
            );
        }

        alert(`${product.product_name} was deactivated successfully.`);

        await loadProducts();

    } catch (error) {
        console.error("Deactivation error:", error);

        alert(
            "Unable to deactivate product. Check the API connection."
        );
    }
}


// Update inventory summary cards
function updateProductSummary() {

    const total = products.length;

    const inStock = products.filter(
        p => Number(p.stock_quantity) > 5
    ).length;

    const lowStock = products.filter(
        p => Number(p.stock_quantity) >= 1 &&
             Number(p.stock_quantity) <= 5
    ).length;

    const outStock = products.filter(
        p => Number(p.stock_quantity) === 0
    ).length;

    document.getElementById("productTotal").textContent = total;
    document.getElementById("productInStock").textContent = inStock;
    document.getElementById("productLowStock").textContent = lowStock;
    document.getElementById("productOutStock").textContent = outStock;
}


// Prevent database text from being interpreted as HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// Search and filters
document.getElementById("productSearch")
    .addEventListener("input", renderProducts);

document.getElementById("productCategory")
    .addEventListener("change", renderProducts);

document.getElementById("productStockFilter")
    .addEventListener("change", renderProducts);


async function reactivateProduct(productId) {

    const product = products.find(
        p => p.product_id === productId
    );

    if (!product) {
        alert("Product not found.");
        return;
    }

    if (product.is_active !== false) {
        alert("This product is already active.");
        return;
    }

    const confirmed = confirm(
        `Reactivate ${product.product_name}?`
    );

    if (!confirmed) return;

    try {
        const response = await fetch(REACTIVATE_PRODUCT_API_URL, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                product_id: productId
            })
        });

        const result = await response.json();

        if (!response.ok || !result.product?.product_id) {
            throw new Error("Product reactivation failed.");
        }

        await loadProducts();

        alert(`${product.product_name} has been reactivated successfully.`);

    } catch (error) {
        console.error("Reactivation error:", error);

        alert("Unable to reactivate product. Check the API connection.");
    }
}


// ==========================================
// 8. NAVIGATION BETWEEN DASHBOARD PAGES
// ==========================================

function showPage(name) {

    document.querySelectorAll(".pages").forEach(page => {

        page.classList.remove("active");

    });


    document.getElementById(name).classList.add("active");


    document.querySelectorAll(".nav button").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === name
        );

    });


    const pageNames = {

        overview: "Overview",

        tickets: "Support tickets",

        products: "Products & inventory",

        orders: "Orders",

        reports: "Reports & analytics"

    };


    document.getElementById("crumb").textContent =
        pageNames[name];


    if (name === "tickets") {

        renderTickets();

    }

}


// Navigation button events

document.querySelectorAll(".nav button").forEach(button => {

    button.addEventListener("click", () => {

        showPage(button.dataset.page);

    });

});


// ==========================================
// 9. OPEN TICKET DETAILS
// ==========================================

function openTicket(ticketId) {

    selectedTicket = tickets.find(
        ticket => String(ticket.ticket_id) === String(ticketId)
    );

    if (!selectedTicket) return;


    document.getElementById("modalTitle").textContent =
        selectedTicket.ticket_id;


    document.getElementById("details").innerHTML = `

        <p>
            <b>Customer:</b>
            ${escapeHTML(selectedTicket.full_name)}
        </p>

        <p>
            <b>Email:</b>
            ${escapeHTML(selectedTicket.email)}
        </p>

        <p>
            <b>Order:</b>
            ${escapeHTML(selectedTicket.order_id || "Not provided")}
        </p>

        <p>
            <b>Issue:</b>
            ${escapeHTML(selectedTicket.issue_type)}
        </p>

        <p>
            <b>Priority:</b>
            ${escapeHTML(selectedTicket.priority)}
        </p>

        <p>
            <b>Created:</b>
            ${formatDate(selectedTicket.created_at)}
        </p>

        <p>
            <b>Message:</b>
            ${escapeHTML(selectedTicket.description)}
        </p>

    `;


    document.getElementById("newStatus").value =
        selectedTicket.status || "Open";


    document.getElementById("modal").classList.add("show");

}


// ==========================================
// 10. CLOSE TICKET DETAILS
// ==========================================

function closeModal() {

    document.getElementById("modal").classList.remove("show");

}


// ==========================================
// 11. STATUS UPDATE PLACEHOLDER
// ==========================================

async function saveStatus() {
    const ticketId = modalTitle.textContent;
    const newStatusValue = newStatus.value;

    if (!ticketId || !newStatusValue) {
        alert("Please select a ticket and status.");
        return;
    }

    try {
        const response = await fetch(UPDATE_API_URL, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ticket_id: ticketId,
                status: newStatusValue
            })
        });

        const result = await response.json();

        if (!response.ok || !result.ticket_id) {
            throw new Error("Unable to update ticket status.");
        }

        alert("Ticket status updated successfully!");

        closeModal();
        await loadTickets();

    } catch (error) {
        console.error("Status update error:", error);
        alert("Failed to update ticket status. Check your API connection.");
    }
}


// ==========================================
// 12. EVENT LISTENERS
// ==========================================

// Ticket detail buttons

document.getElementById("ticketRows")
    .addEventListener("click", event => {

        const button = event.target.closest("[data-ticket-id]");

        if (button) {

            openTicket(button.dataset.ticketId);

        }

    });


// Search

document.getElementById("search")
    .addEventListener("input", renderTickets);


// Status filter

document.getElementById("status")
    .addEventListener("change", renderTickets);


// Priority filter

document.getElementById("priority")
    .addEventListener("change", renderTickets);


// Refresh button

document.querySelector("#tickets .btn")
    .addEventListener("click", loadTickets);


// Close modal when clicking outside

document.getElementById("modal")
    .addEventListener("click", event => {

        if (event.target.id === "modal") {

            closeModal();

        }

    });


// ==========================================
// 13. INITIALIZE DASHBOARD
// ==========================================

loadTickets();
loadProducts();

