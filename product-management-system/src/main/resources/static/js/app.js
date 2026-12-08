
const API = '/api/v1/products';

const form = document.getElementById('productForm');
const productIdInput = document.getElementById('productId');
const productNameInput = document.getElementById('productName');
const categoryInput = document.getElementById('category');
const priceInput = document.getElementById('price');
const quantityInput = document.getElementById('quantity');
const formTitle = document.getElementById('formTitle');
const saveBtn = document.getElementById('saveBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const productTableBody = document.getElementById('productTableBody');
const reportTitle = document.getElementById('reportTitle');
const totalProducts = document.getElementById('totalProducts');
const alertBox = document.getElementById('alertBox');

let deleteId = null;
let deleteModal = null;
let productModal;
let currentProducts = [];
let catalog = [];
let activeReport = null;


// ========================================
// PRODUCT CATEGORY RULES
// ========================================

const categoryRules = {

    "Stationery": [
        "book", "books", "notebook", "notebooks",
        "pen", "pens", "pencil", "pencils",
        "eraser", "scale", "ruler", "paper",
        "marker", "stapler", "diary", "register",
        "exercise book", "school book",
        "sketch book", "writing pad"
    ],

    "Electronics": [
        "mobile", "mobile phone", "phone",
        "smartphone", "laptop", "television",
        "tv", "camera", "tablet", "smartwatch",
        "headphones", "speaker"
    ],

    "Computer Accessories": [
        "keyboard", "mouse", "pendrive",
        "pen drive", "monitor", "usb cable",
        "webcam", "mouse pad", "printer", "charger"
    ],

    "Furniture": [
        "chair", "table", "sofa", "bed",
        "desk", "cupboard", "office chair",
        "office table", "wardrobe"
    ],

    "Home Appliances": [
        "refrigerator", "fridge", "mixer",
        "washing machine", "fan", "microwave",
        "oven", "iron", "kettle", "air conditioner"
    ],

    "Clothing": [
        "shirt", "t shirt", "jeans", "dress",
        "trousers", "saree", "jacket",
        "kurta", "shorts"
    ],

    "Groceries": [
        "rice", "sugar", "oil", "salt",
        "wheat", "flour", "milk", "tea",
        "coffee", "dal"
    ],

    "Sports": [
        "football", "volleyball", "basketball",
        "cricket bat", "cricket ball",
        "tennis ball", "tennis racket",
        "shuttlecock", "bat", "badminton racket",
        "soccer ball", "rugby ball"
    ],

    "Books": [
        "novel", "dictionary", "textbook",
        "story book", "comic book", "encyclopedia"
    ],

    "Beauty and Personal Care": [
        "shampoo", "soap", "face wash",
        "conditioner", "moisturizer",
        "toothpaste", "sunscreen", "lipstick"
    ],

    "Toys": [
        "teddy bear", "doll", "toy car",
        "puzzle", "building blocks"
    ]

};


const categoryOptions = Array.from(
    categoryInput.options
).map(option => ({
    value: option.value,
    label: option.textContent
}));


// ========================================
// INITIALIZE APPLICATION
// ========================================

window.addEventListener('DOMContentLoaded', () => {

    deleteModal = new bootstrap.Modal(
        document.getElementById('deleteModal')
    );

    productModal = new bootstrap.Modal(
        document.getElementById('productModal')
    );

    document.getElementById('addBtn')
        .addEventListener('click', () => {

            resetForm();
            productModal.show();

        });

    document.getElementById('sortQuantity')
        .addEventListener('change', displayProducts);

    loadProducts();

});


// ========================================
// PRODUCT NAME VALIDATION
// ========================================

function norm(value) {

    return String(value ?? '')
        .toLowerCase()
        .trim();

}

function validProductName(value) {

    return /^[A-Za-z ]{1,100}$/.test(value)
        && value.trim().length > 0;

}

productNameInput.addEventListener('keydown', event => {

    if (
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !/^[A-Za-z ]$/.test(event.key)
    ) {

        event.preventDefault();

        document.getElementById('nameRule')
            .textContent =
            'Numbers and special characters are not allowed.';

        document.getElementById('nameRule')
            .classList.add('invalid-name');

    }

});

productNameInput.addEventListener('input', () => {

    const value = productNameInput.value;
    const valid = validProductName(value);

    productNameInput.setCustomValidity(

        valid || !value

            ? ''

            : 'Only letters and spaces are allowed.'

    );

    const rule = document.getElementById('nameRule');

    rule.textContent = valid || !value

        ? 'Letters and spaces only. No numbers or special characters.'

        : 'Invalid product name. Remove numbers and special characters.';

    rule.classList.toggle(
        'invalid-name',
        !!value && !valid
    );

    updateCategoryOptions();

});


// ========================================
// AUTOMATIC CATEGORY MATCHING
// ========================================

function expectedCategory(name) {

    const normalized = name
        .trim()
        .toLowerCase()
        .replace(/ +/g, ' ');

    return Object.keys(categoryRules).find(category =>

        categoryRules[category].includes(normalized)

    );

}

function validateCategory() {

    const expected = expectedCategory(
        productNameInput.value
    );

    let message = '';

    if (!expected) {

        message =
            'Product is not in the category list. Enter a registered product name.';

    } else if (categoryInput.value !== expected) {

        message =
            'This product must use category: ' + expected;

    }

    categoryInput.setCustomValidity(message);

    const help = document.getElementById('categoryRule');

    if (help) {

        help.textContent = productNameInput.value.trim()

            ? (message || 'Matched category: ' + expected)

            : '';

        help.style.color = message

            ? '#dc2626'

            : '#15803d';

    }

    return !message;

}

function updateCategoryOptions() {

    const expected = expectedCategory(
        productNameInput.value
    );

    categoryInput.replaceChildren();

    for (const option of categoryOptions) {

        if (
            !option.value ||
            option.value === expected ||
            !productNameInput.value.trim()
        ) {

            categoryInput.add(

                new Option(option.label, option.value)

            );

        }

    }

    categoryInput.value = expected || '';

    validateCategory();

}

categoryInput.addEventListener(
    'change',
    validateCategory
);


// ========================================
// PRICE AND QUANTITY VALIDATION
// ========================================

for (const [input, integer] of [
    [priceInput, false],
    [quantityInput, true]
]) {

    input.addEventListener('keydown', event => {

        const blockedKeys = [
            '-',
            '+',
            'e',
            'E',
            ...(integer ? ['.'] : [])
        ];

        if (blockedKeys.includes(event.key)) {

            event.preventDefault();

        }

    });

    input.addEventListener('input', () => {

        const value = input.value;
        const number = Number(value);

        const valid =

            value !== '' &&

            Number.isFinite(number) &&

            (
                integer

                    ? Number.isInteger(number) &&
                      number >= 1 &&
                      number <= 50

                    : number >= 0.01 &&
                      number <= 99999999.99 &&
                      /^\d+(\.\d{1,2})?$/.test(value)
            );

        input.setCustomValidity(

            valid || !value

                ? ''

                : integer

                    ? 'Quantity must be a whole number from 1 to 50.'

                    : 'Enter a positive price with at most two decimal places.'

        );

    });

}


// ========================================
// ADD AND UPDATE PRODUCT
// ========================================

form.addEventListener('submit', async event => {

    event.preventDefault();

    const name = productNameInput.value.trim();

    const category = categoryInput.value.trim();

    const price = Number(priceInput.value);

    const quantity = Number(quantityInput.value);

    if (!validProductName(name)) {

        showAlert(

            'Product name must contain only letters and spaces.',

            'danger'

        );

        return;

    }

    if (!validateCategory()) {

        categoryInput.reportValidity();

        return;

    }

    if (
        priceInput.value === '' ||
        !Number.isFinite(price) ||
        price < 0.01 ||
        price > 99999999.99 ||
        !/^\d+(\.\d{1,2})?$/.test(priceInput.value)
    ) {

        showAlert(

            'Price must be greater than zero with at most two decimal places.',

            'danger'

        );

        return;

    }

    if (
        quantityInput.value === '' ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 50
    ) {

        showAlert(

            'Quantity must be a whole number between 1 and 50.',

            'danger'

        );

        return;

    }

    const payload = {

        productName: name,

        category: category,

        price: price,

        quantity: quantity

    };

    const id = productIdInput.value;

    const method = id ? 'PUT' : 'POST';

    const url = id ? `${API}/${id}` : API;

    saveBtn.disabled = true;

    try {

        const saved = await request(url, {

            method: method,

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(payload)

        });

        showAlert(

            id

                ? 'Product updated successfully.'

                : `Product #${saved.productId} added successfully.`,

            'success'

        );

        productModal.hide();

        resetForm();

        try {

            await refreshView();

        } catch (error) {

            showAlert(

                'Product saved, but refresh failed: ' +
                error.message,

                'warning'

            );

        }

    } catch (error) {

        showAlert(error.message, 'danger');

    } finally {

        saveBtn.disabled = false;

    }

});


// ========================================
// LOAD ALL PRODUCTS
// ========================================

async function loadProducts() {

    try {

        const products = await request(API);

        activeReport = null;

        document.getElementById('searchProducts')
            .value = '';

        reportTitle.textContent = 'All Products';

        currentProducts = products;

        catalog = products;

        displayProducts();

    } catch (error) {

        showAlert(

            'Could not load products: ' + error.message,

            'danger'

        );

    }

}


// ========================================
// MINIMUM PRICE REPORT
// ========================================

document.getElementById('priceReportBtn')
    .addEventListener('click', async () => {

        const value = document.getElementById('minPrice')
            .value;

        const minPrice = Number(value);

        if (
            value.trim() === '' ||
            !Number.isFinite(minPrice) ||
            minPrice < 0
        ) {

            activeReport = {

                invalid: true,

                title: 'Invalid Minimum Price'

            };

            reportTitle.textContent = activeReport.title;

            currentProducts = [];

            displayProducts();

            showAlert(

                'Minimum price must be 0 or greater.',

                'danger'

            );

            return;

        }

        alertBox.innerHTML = '';

        await runReport(

            `${API}/reports/price?minPrice=${encodeURIComponent(value)}`,

            `Products with price ≥ ₹${minPrice.toFixed(2)}`

        );

    });


// ========================================
// CATEGORY REPORT
// ========================================

document.getElementById('categoryReportBtn')
    .addEventListener('click', async () => {

        const category = document
            .getElementById('categoryFilter')
            .value.trim();

        if (!category) {

            showAlert(

                'Please select a category.',

                'warning'

            );

            return;

        }

        alertBox.innerHTML = '';

        await runReport(

            `${API}/reports/category?category=${encodeURIComponent(category)}`,

            `Category: ${category}`

        );

    });


// ========================================
// TOP STOCK REPORT
// ========================================

document.getElementById('topStockBtn')
    .addEventListener('click', async () => {

        const limit = Number(

            document.getElementById('topLimit').value

        );

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {

            showAlert(

                'Top-stock limit must be between 1 and 100.',

                'warning'

            );

            return;

        }

        alertBox.innerHTML = '';

        await runReport(

            `${API}/reports/top-stock?limit=${limit}`,

            `Top ${limit} Products by Quantity`

        );

    });


// ========================================
// EXECUTE REPORT
// ========================================

async function runReport(url, title) {

    const pending = { url, title };

    activeReport = pending;

    try {

        const products = await request(url);

        if (activeReport !== pending) return;

        if (url === API) {

            catalog = products;

        }

        document.getElementById('searchProducts')
            .value = '';

        reportTitle.textContent = title;

        currentProducts = products;

        displayProducts();

        document.getElementById('inventory')
            .scrollIntoView({

                behavior: 'smooth',

                block: 'start'

            });

    } catch (error) {

        if (activeReport !== pending) return;

        currentProducts = [];

        activeReport = {

            invalid: true,

            title: 'Report Failed'

        };

        reportTitle.textContent = activeReport.title;

        displayProducts();

        showAlert(

            'Report failed: ' + error.message,

            'danger'

        );

    }

}


// ========================================
// REFRESH AFTER ADD, EDIT OR DELETE
// ========================================

async function refreshView() {

    catalog = await request(API);

    const report = activeReport;

    if (report && report.invalid) {

        currentProducts = [];

    } else if (report && report.low) {

        const products = await request(

            API + '/reports/low-stock'

        );

        if (activeReport !== report) return;

        currentProducts = products;

    } else if (report && report.url !== API) {

        const products = await request(report.url);

        if (activeReport !== report) return;

        currentProducts = products;

    } else {

        currentProducts = catalog;

    }

    reportTitle.textContent = report

        ? (
            report.low

                ? 'Low-stock products'

                : report.title
        )

        : 'All Products';

    displayProducts();

}


// ========================================
// SEARCH AND SORT
// ========================================

function displayProducts() {

    const q = norm(

        document.getElementById('searchProducts').value

    );

    const products = currentProducts.filter(product =>

        norm([

            product.productId,

            product.productName,

            product.category

        ].join(' ')).includes(q)

    );

    const sort = document.getElementById('sortQuantity')
        .value;

    if (sort !== 'none') {

        products.sort((a, b) =>

            sort === 'asc'

                ? a.quantity - b.quantity

                : b.quantity - a.quantity

        );

    }

    totalProducts.textContent = products.length;

    renderProducts(products);

    renderOverview();

}


// ========================================
// RENDER PRODUCT TABLE
// ========================================

function renderProducts(products) {

    if (activeReport && activeReport.invalid) {

        productTableBody.innerHTML = `

            <tr>

                <td colspan="7"
                    class="empty-state">

                    No products displayed.
                    Enter valid report criteria.

                </td>

            </tr>

        `;

        return;

    }

    if (!products.length) {

        productTableBody.innerHTML = `

            <tr>

                <td colspan="7"
                    class="empty-state">

                    No matching products found.

                </td>

            </tr>

        `;

        return;

    }

    productTableBody.innerHTML = products.map(p => {

        const qty = Number(p.quantity);

        const id = Number(p.productId);

        const status = qty === 0

            ? 'Out of Stock'

            : qty < 10

                ? 'Low Stock'

                : 'In Stock';

        const badgeClass = qty === 0

            ? 'text-bg-danger'

            : qty < 10

                ? 'text-bg-warning'

                : 'text-bg-success';

        return `

            <tr>

                <td>#${id}</td>

                <td>

                    <strong>

                        ${escapeHtml(p.productName)}

                    </strong>

                </td>

                <td>

                    ${escapeHtml(p.category)}

                </td>

                <td>

                    ${money(p.price)}

                </td>

                <td>${qty}</td>

                <td>

                    <span class="badge ${badgeClass}">

                        ${status}

                    </span>

                </td>

                <td>

                    <div class="product-actions">

                        <button class="subtle-btn"
                                data-edit-id="${id}">

                            Edit

                        </button>

                        <button class="subtle-btn delete-btn"
                                data-delete-id="${id}"
                                data-name="${escapeHtml(p.productName)}">

                            Delete

                        </button>

                    </div>

                </td>

            </tr>

        `;

    }).join('');

}


// ========================================
// DASHBOARD STATISTICS
// ========================================

function renderOverview() {

    const low = catalog.filter(

        p => Number(p.quantity) < 10

    );

    const stocked = catalog.filter(

        p => Number(p.quantity) > 0

    ).length;

    const healthy = catalog.length - low.length;

    const set = (id, value) => {

        document.getElementById(id)
            .textContent = value;

    };

    set(

        'heroTitle',

        `You have ${stocked} product${stocked === 1 ? '' : 's'} in stock`

    );

    set(

        'stockPill',

        `${stocked} products in stock`

    );

    set('metricTotal', catalog.length);

    set('metricLow', low.length);

    set(

        'metricStock',

        catalog.reduce(

            (sum, p) => sum + Number(p.quantity),

            0

        )

    );

    set(

        'metricValue',

        money(catalog.reduce(

            (sum, p) =>

                sum + Number(p.price) *
                      Number(p.quantity),

            0

        ))

    );

    set(

        'alertCount',

        `${low.length} products are currently below the 10-unit minimum threshold.`

    );

    const pct = catalog.length

        ? Math.round(healthy / catalog.length * 100)

        : 0;

    set(

        'healthText',

        `${pct}% adequately stocked`

    );

    document.getElementById('healthBar')
        .style.width = pct + '%';


    const mini = (p, isLow) => `

        <article class="insight-card">

            <strong>

                ${escapeHtml(p.productName)}

            </strong>

            <small>

                Stock: ${Number(p.quantity)} units

                ${isLow ? 'left' : 'available'}

            </small>

            <span class="mini-badge ${isLow ? 'low' : ''}">

                ${isLow ? 'Low Stock' : 'Top Stock'}

            </span>

        </article>

    `;

    document.getElementById('lowList')
        .innerHTML = low

        .sort((a, b) => a.quantity - b.quantity)

        .slice(0, 3)

        .map(p => mini(p, true))

        .join('')

        || '<p class="empty-state">No low-stock products.</p>';

    document.getElementById('topList')
        .innerHTML = [...catalog]

        .sort((a, b) => b.quantity - a.quantity)

        .slice(0, 4)

        .map(p => mini(p, false))

        .join('')

        || '<p class="empty-state">No inventory yet.</p>';

}


// ========================================
// LOW STOCK REPORT
// ========================================

async function showLow() {

    const pending = { low: true };

    activeReport = pending;

    try {

        const all = await request(API);

        const products = await request(

            API + '/reports/low-stock'

        );

        if (activeReport !== pending) return;

        catalog = all;

        currentProducts = products;

        reportTitle.textContent = 'Low-stock products';

        document.getElementById('searchProducts')
            .value = '';

        document.getElementById('reportsPanel')
            .hidden = true;

        alertBox.innerHTML = '';

        setActiveNav('navLow');

        displayProducts();

        document.getElementById('inventory')
            .scrollIntoView({

                behavior: 'smooth'

            });

    } catch (error) {

        showAlert(error.message, 'danger');

    }

}


// ========================================
// OPEN REPORTS
// ========================================

async function openReports() {

    const panel = document.getElementById('reportsPanel');

    panel.hidden = false;

    setActiveNav('navReports');

    alertBox.innerHTML = '';

    const pending = {

        url: API,

        title: 'All Products Report'

    };

    activeReport = pending;

    try {

        const products = await request(API);

        if (activeReport !== pending) return;

        catalog = products;

        currentProducts = catalog;

        reportTitle.textContent = pending.title;

        document.getElementById('searchProducts')
            .value = '';

        displayProducts();

        panel.scrollIntoView({

            behavior: 'smooth',

            block: 'start'

        });

    } catch (error) {

        showAlert(

            'Unable to load reports: ' + error.message,

            'danger'

        );

    }

}


// ========================================
// SIDEBAR NAVIGATION
// ========================================

function setActiveNav(id) {

    document.querySelectorAll('.nav-item')
        .forEach(button => {

            button.classList.remove('active');

        });

    document.getElementById(id)
        .classList.add('active');

}

for (const id of ['navReports', 'viewReports']) {

    document.getElementById(id)
        .addEventListener('click', openReports);

}

for (const id of [
    'navLow',
    'reviewStock',
    'seeLow',
    'lowReportBtn'
]) {

    document.getElementById(id)
        .addEventListener('click', showLow);

}

document.getElementById('navAdd')
    .addEventListener('click', () => {

        document.getElementById('addBtn').click();

    });

async function showDashboard() {

    document.getElementById('reportsPanel')
        .hidden = true;

    alertBox.innerHTML = '';

    setActiveNav('navDashboard');

    await loadProducts();

}

document.getElementById('navDashboard')
    .addEventListener('click', async () => {

        await showDashboard();

        window.scrollTo({

            top: 0,

            behavior: 'smooth'

        });

    });

document.getElementById('closeReports')
    .addEventListener('click', showDashboard);

document.getElementById('searchProducts')
    .addEventListener('input', displayProducts);

document.getElementById('seeTop')
    .addEventListener('click', () => {

        runReport(

            API + '/reports/top-stock?limit=20',

            'Top stocked products'

        );

    });


// ========================================
// CLEAR FILTERS
// ========================================

document.getElementById('refreshBtn')
    .addEventListener('click', () => {

        document.getElementById('minPrice').value = '';

        document.getElementById('categoryFilter').value = '';

        document.getElementById('topLimit').value = 5;

        document.getElementById('sortQuantity').value = 'none';

        alertBox.innerHTML = '';

        loadProducts();

    });


// ========================================
// EDIT PRODUCT
// ========================================

async function editProduct(id) {

    try {

        const product = await request(`${API}/${id}`);

        resetForm();

        productIdInput.value = product.productId;

        productNameInput.value = product.productName;

        updateCategoryOptions();

        categoryInput.value = product.category;

        validateCategory();

        priceInput.value = product.price;

        quantityInput.value = product.quantity;

        formTitle.textContent =

            `Edit Product #${product.productId}`;

        saveBtn.textContent = 'Update Product';

        document.getElementById('formAlert')
            .innerHTML = '';

        productModal.show();

    } catch (error) {

        showAlert(error.message, 'danger');

    }

}


// ========================================
// EDIT AND DELETE BUTTON EVENTS
// ========================================

productTableBody.addEventListener('click', event => {

    const editButton = event.target.closest(

        '[data-edit-id]'

    );

    if (editButton) {

        editProduct(

            Number(editButton.dataset.editId)

        );

        return;

    }

    const deleteButton = event.target.closest(

        '[data-delete-id]'

    );

    if (deleteButton) {

        askDelete(

            Number(deleteButton.dataset.deleteId),

            deleteButton.dataset.name

        );

    }

});


// ========================================
// DELETE CONFIRMATION
// ========================================

function askDelete(id, name) {

    deleteId = id;

    document.getElementById('deleteProductName')
        .textContent = name;

    deleteModal.show();

}

document.getElementById('confirmDeleteBtn')
    .addEventListener('click', async () => {

        if (!deleteId) return;

        const button = document.getElementById(

            'confirmDeleteBtn'

        );

        button.disabled = true;

        try {

            await request(

                `${API}/${deleteId}`,

                { method: 'DELETE' },

                false

            );

            deleteModal.hide();

            deleteId = null;

            showAlert(

                'Product deleted successfully.',

                'success'

            );

            await refreshView();

        } catch (error) {

            showAlert(error.message, 'danger');

        } finally {

            button.disabled = false;

        }

    });


// ========================================
// RESET PRODUCT FORM
// ========================================

function resetForm() {

    form.reset();

    productIdInput.value = '';

    productNameInput.setCustomValidity('');

    categoryInput.setCustomValidity('');

    priceInput.setCustomValidity('');

    quantityInput.setCustomValidity('');

    updateCategoryOptions();

    document.getElementById('nameRule')
        .textContent =

        'Letters and spaces only. No numbers or special characters.';

    document.getElementById('nameRule')
        .classList.remove('invalid-name');

    document.getElementById('categoryRule')
        .textContent = '';

    formTitle.textContent = 'Add Product';

    saveBtn.textContent = 'Save Product';

    document.getElementById('formAlert')
        .innerHTML = '';

}

cancelEditBtn.addEventListener(

    'click',

    resetForm

);


// ========================================
// REST API REQUEST
// ========================================

async function request(

    url,

    options = {},

    expectJson = true

) {

    const response = await fetch(url, {

        cache: 'no-store',

        ...options

    });

    if (!response.ok) {

        let message =

            `Request failed (${response.status})`;

        try {

            const error = await response.json();

            if (error.validationErrors) {

                message = Object.values(

                    error.validationErrors

                ).join(' | ');

            } else if (error.message) {

                message = error.message;

            }

        } catch (_) {

            // Keep default error message.

        }

        throw new Error(message);

    }

    if (!expectJson || response.status === 204) {

        return null;

    }

    return response.json();

}


// ========================================
// ALERT MESSAGES
// ========================================

function showAlert(message, type) {

    const target = document

        .getElementById('productModal')

        .classList.contains('show')

        && type !== 'success'

            ? document.getElementById('formAlert')

            : alertBox;

    target.innerHTML = `

        <div class="alert alert-${type}
                    alert-dismissible fade show"
             role="alert">

            ${escapeHtml(message)}

            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert"
                    aria-label="Close">

            </button>

        </div>

    `;

}


// ========================================
// CURRENCY FORMAT
// ========================================

function money(value) {

    return Number(value).toLocaleString('en-IN', {

        style: 'currency',

        currency: 'INR'

    });

}


// ========================================
// HTML SECURITY
// ========================================

function escapeHtml(value) {

    return String(value ?? '')

        .replaceAll('&', '&amp;')

        .replaceAll('<', '&lt;')

        .replaceAll('>', '&gt;')

        .replaceAll('"', '&quot;')

        .replaceAll("'", '&#039;');

}
