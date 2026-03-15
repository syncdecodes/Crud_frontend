import { API_BASE_URL } from "../config/api-base-url.config.js";
import { showToast } from "./toast.js";

const productTableBody = document.querySelector("#productTableBody");
const productForm = document.querySelector("#productForm");
const searchInput = document.querySelector("#searchInput");

const totalItemsEl = document.querySelector("#totalItems");
const totalValueEl = document.querySelector("#totalValue");

const submitBtn = document.querySelector("#submitBtn");
const cancelBtn = document.querySelector("#cancelBtn");

let editProductId = null;


/* ===============================
   Browser ID
================================ */

const getBrowserId = () => {

    let id = localStorage.getItem("crud-browser-id");

    if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem("crud-browser-id", id);
    }

    return id;
};


/* ===============================
   Reset Form State
================================ */

const resetFormState = () => {
    editProductId = null;
    productForm.reset();
    submitBtn.textContent = "Create Product";
    cancelBtn.style.display = "none";
};


/* ===============================
   Fetch Products
================================ */

const loadProducts = async (search = "") => {

    try {

        const browserId = getBrowserId();

        const response = await fetch(
            `${API_BASE_URL}/product/user/${browserId}?search=${search}`,
            { cache: "no-store" }
        );

        const result = await response.json();

        if (!result.success) {
            showToast(result.message, "error");
            return;
        }

        renderProducts(result.data);
        updateStats(result.stats);

    } catch (error) {
        console.error(error);
    }
};


/* ===============================
   Render Products
================================ */

const renderProducts = (products) => {

    productTableBody.innerHTML = "";

    if (!products.length) {
        productTableBody.innerHTML = `
        <tr>
            <td colspan="4" style="text-align:center;color:var(--text-muted)">
                No products found
            </td>
        </tr>
        `;
        return;
    }

    products.forEach(product => {

        const row = document.createElement("tr");

        row.innerHTML = `
        <td>
            <div class="product-name">${product.name}</div>
            <small class="product-id">ID: ${product._id.slice(-6)}</small>
        </td>
        <td class="accent">$${product.price}</td>
        <td>${product.quantity}</td>
        <td class="actions">
            <button class="btn-edit" data-id="${product._id}">Edit</button>
            <button class="btn-delete" data-id="${product._id}">Delete</button>
        </td>
        `;

        productTableBody.appendChild(row);

    });

};


/* ===============================
   Update Stats
================================ */

const updateStats = (stats) => {

    totalItemsEl.textContent = stats.totalItems;

    totalValueEl.textContent = `$${stats.totalValue.toFixed(2)}`;

};


/* ===============================
   Create / Update Product
================================ */

productForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name = document.querySelector("#name").value.trim();
    const price = document.querySelector("#price").value;
    const quantity = document.querySelector("#quantity").value;

    const browserId = getBrowserId();

    submitBtn.disabled = true;

    try {

        let url = `${API_BASE_URL}/product`;
        let method = "POST";

        if (editProductId) {
            url = `${API_BASE_URL}/product/${editProductId}`;
            method = "PUT";
        }

        const response = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                price,
                quantity,
                browserId
            })
        });

        const data = await response.json();

        if (!data.success) {
            showToast(data.message, "error");
            return;
        }

        showToast(data.message, "success");

        resetFormState();

        await loadProducts();

    } catch (error) {

        console.error(error);

    } finally {

        submitBtn.disabled = false;

    }

});


/* ===============================
   Table Actions (Edit / Delete)
================================ */

productTableBody.addEventListener("click", async (e) => {

    const id = e.target.dataset.id;

    /* DELETE */

    if (e.target.classList.contains("btn-delete")) {

        if (!confirm("Delete this product?")) return;

        try {

            const response = await fetch(`${API_BASE_URL}/product/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!data.success) {
                showToast(data.message, "error");
                return;
            }

            showToast(data.message, "success");

            await loadProducts();

        } catch (error) {

            console.error(error);

        }

    }

    /* EDIT */

    if (e.target.classList.contains("btn-edit")) {

        try {

            const response = await fetch(`${API_BASE_URL}/product/${id}`);

            const result = await response.json();
            console.log(result)

            if (!result.success) {
                showToast(result.message, "error");
                return;
            }

            const product = result.data;

            document.querySelector("#name").value = product.name;
            document.querySelector("#price").value = product.price;
            document.querySelector("#quantity").value = product.quantity;

            editProductId = product._id;

            submitBtn.textContent = "Update Product";

            cancelBtn.style.display = "block";

            window.scrollTo({ top: 0, behavior: "smooth" });

        } catch (error) {

            console.error(error);

        }

    }

});


/* ===============================
   Search
================================ */

searchInput.addEventListener("input", (e) => {

    const value = e.target.value.trim();

    loadProducts(value);

});


/* ===============================
   Cancel Edit
================================ */

cancelBtn.addEventListener("click", resetFormState);


/* ===============================
   Init
================================ */

loadProducts();