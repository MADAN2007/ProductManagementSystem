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

window.addEventListener('DOMContentLoaded', () => {
    deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    productModal = new bootstrap.Modal(document.getElementById('productModal'));
    document.getElementById('addBtn').addEventListener('click', () => { resetForm(); productModal.show(); });
    document.getElementById('sortQuantity').addEventListener('change', displayProducts);
    loadProducts();
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!validProductName(productNameInput.value)) { productNameInput.setCustomValidity('Enter a valid product name.'); productNameInput.reportValidity(); return; }
    const payload = {
        productName: productNameInput.value.trim(),
        category: categoryInput.value.trim(),

        price: Number(priceInput.value),
        quantity: Number(quantityInput.value)
    };

    if (!validProductName(payload.productName) || !payload.category || priceInput.value === '' || quantityInput.value === '' || !Number.isFinite(payload.price) || !Number.isInteger(payload.quantity) || payload.price <= 0 || payload.price > 99999999.99 || payload.quantity < 0 || payload.quantity > 2147483647) {
        showAlert('Please enter valid product details. Price must be > 0 and quantity must be >= 0.', 'danger');
        return;
    }

    const id = productIdInput.value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API}/${id}` : API;

    saveBtn.disabled = true;
    try {
        const saved = await request(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        showAlert(id ? 'Product updated successfully.' : `Product #${saved.productId} added successfully.`, 'success');
        productModal.hide();
        resetForm();
        try { await refreshView(); } catch (error) { showAlert('Saved, but refresh failed: '+error.message, 'warning'); }
    } catch (error) {
        showAlert(error.message, 'danger');
    } finally { saveBtn.disabled = false; }
});

document.getElementById('refreshBtn').addEventListener('click', () => { document.getElementById('minPrice').value=''; document.getElementById('categoryFilter').value=''; document.getElementById('topLimit').value=5; document.getElementById('sortQuantity').value='none'; loadProducts(); });
cancelEditBtn.addEventListener('click', resetForm);

document.getElementById('priceReportBtn').addEventListener('click', async () => {
    const value = document.getElementById('minPrice').value;
    if (value === '' || Number(value) < 0) {
        currentProducts = []; displayProducts(); showAlert('Enter a minimum price of 0 or greater.', 'warning');
        return;
    }
    await runReport(`${API}/reports/price?minPrice=${encodeURIComponent(value)}`, `Products with price ≥ ₹${Number(value).toFixed(2)}`);
});

document.getElementById('categoryReportBtn').addEventListener('click', async () => {
    const category = document.getElementById('categoryFilter').value.trim();
    if (!category) {
        showAlert('Enter a category.', 'warning');
        return;
    }
    await runReport(`${API}/reports/category?category=${encodeURIComponent(category)}`, `Category: ${category}`);
});

document.getElementById('topStockBtn').addEventListener('click', async () => {
    const limit = Number(document.getElementById('topLimit').value);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        showAlert('Top-stock limit must be between 1 and 100.', 'warning');
        return;
    }
    await runReport(`${API}/reports/top-stock?limit=${limit}`, `Top ${limit} Products by Quantity`);
});

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (!deleteId) return;
    try {
        await request(`${API}/${deleteId}`, { method: 'DELETE' }, false);
        deleteModal.hide();
        showAlert('Product deleted successfully.', 'success');
        deleteId = null;
        await refreshView();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
});

async function loadProducts() {
    try {
        const products = await request(API);
        activeReport = null;
        document.getElementById('searchProducts').value='';
        reportTitle.textContent = 'All Products';
        currentProducts = products;
        catalog = products;
        displayProducts();
    } catch (error) {
        showAlert(`Could not load products: ${error.message}`, 'danger');
    }
}

function displayProducts() {
    const q = norm(document.getElementById("searchProducts").value);
    const products = currentProducts.filter(p=>norm([p.productId,p.productName,p.category].join(" ")).includes(q));
    const sort = document.getElementById('sortQuantity').value;
    if (sort !== 'none') products.sort((a,b) => sort === 'asc' ? a.quantity-b.quantity : b.quantity-a.quantity);
    totalProducts.textContent = products.length;
    renderProducts(products);
    renderOverview();
}
async function refreshView() {
    const report = activeReport;
    catalog = await request(API);
   
    if (report && report.low) {
        currentProducts = await request(API+'/reports/low-stock');
    } else if (report && report.url !== API) {
        currentProducts = await request(report.url);
    } else {
        currentProducts = catalog;
    }
    reportTitle.textContent = report ? (report.low ? 'Low-stock products' : report.title) : 'All Products';
    displayProducts();
}
function renderProducts(products) {
 productTableBody.innerHTML = products.length ? products.map(p=>{
 const qty=Number(p.quantity), id=Number(p.productId);
 const status=qty===0?'Out of Stock':qty<10?'Low Stock':'In Stock';
 return `<tr><td>#${id}</td><td><strong>${escapeHtml(p.productName)}</strong></td><td>${escapeHtml(p.category)}</td><td>${money(p.price)}</td><td>${qty}</td><td><span class="badge ${qty===0?'text-bg-danger':qty<10?'text-bg-warning':'text-bg-success'}">${status}</span></td><td><div class="product-actions"><button class="subtle-btn" data-edit-id="${id}">Edit</button><button class="subtle-btn delete-btn" data-delete-id="${id}" data-name="${escapeHtml(p.productName)}">Delete</button></div></td></tr>`;
 }).join('') : '<tr><td colspan="7" class="empty-state">No matching products found.</td></tr>';
}
function money(v){return Number(v).toLocaleString('en-IN',{style:'currency',currency:'INR'});}
function renderOverview(){
 const low=catalog.filter(p=>Number(p.quantity)<10), stocked=catalog.filter(p=>Number(p.quantity)>0).length, healthy=catalog.length-low.length;
 const counts=Object.create(null); catalog.forEach(p=>{counts[p.category]=(counts[p.category]||0)+1;});
 const top=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
 const set=(id,v)=>document.getElementById(id).textContent=v;
 set('heroTitle',`You have ${stocked} product${stocked===1?'':'s'} in stock`); set('stockPill',`${stocked} products in stock`); set('metricTotal',catalog.length); set('metricLow',low.length); set('metricStock',catalog.reduce((sum,p)=>sum+Number(p.quantity),0)); set('metricValue',money(catalog.reduce((sum,p)=>sum+Number(p.price)*Number(p.quantity),0))); set('alertCount',`${low.length} products are currently below the 10-unit minimum threshold.`);
 const pct=catalog.length?Math.round(healthy/catalog.length*100):0;set('healthText',`${pct}% adequately stocked`);document.getElementById('healthBar').style.width=pct+'%';
 const mini=(p,isLow)=>`<article class="insight-card"><strong>${escapeHtml(p.productName)}</strong><small>Stock: ${Number(p.quantity)} units ${isLow?'left':'available'}</small><span class="mini-badge ${isLow?'low':''}">${isLow?'Low Stock':'Top Stock'}</span></article>`;
 document.getElementById('lowList').innerHTML=low.sort((a,b)=>a.quantity-b.quantity).slice(0,3).map(p=>mini(p,true)).join('')||'<p class="empty-state">No low-stock products.</p>';
 document.getElementById('topList').innerHTML=[...catalog].sort((a,b)=>b.quantity-a.quantity).slice(0,4).map(p=>mini(p,false)).join('')||'<p class="empty-state">No inventory yet.</p>';
}
function setActiveNav(id) {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}
async function showLow(){
    try {
        catalog = await request(API);
        activeReport = {low:true}; currentProducts = await request(API+'/reports/low-stock');
        reportTitle.textContent = 'Low-stock products'; document.getElementById('searchProducts').value='';
        document.getElementById('reportsPanel').hidden=true; setActiveNav('navLow'); displayProducts();
        document.getElementById('inventory').scrollIntoView({behavior:'smooth'});
    } catch(e) { showAlert(e.message,'danger'); }
}
async function openReports(){
    const panel = document.getElementById('reportsPanel');
    panel.hidden = false; setActiveNav('navReports');
    try {
        catalog = await request(API); currentProducts = catalog;
        activeReport = {url:API,title:'All Products Report'};
        reportTitle.textContent = activeReport.title;
        document.getElementById('searchProducts').value=''; displayProducts();
        panel.scrollIntoView({behavior:'smooth',block:'start'});
    } catch(e) { showAlert('Unable to load reports: '+e.message,'danger'); }
}
for(const id of ['navReports','viewReports']) document.getElementById(id).addEventListener('click',openReports);
for(const id of ['navLow','reviewStock','seeLow','lowReportBtn']) document.getElementById(id).addEventListener('click',showLow);
document.getElementById('navAdd').addEventListener('click',()=>document.getElementById('addBtn').click());
async function showDashboard(){ document.getElementById('reportsPanel').hidden=true; setActiveNav('navDashboard'); await loadProducts(); }
document.getElementById('navDashboard').addEventListener('click',async()=>{await showDashboard();window.scrollTo({top:0,behavior:'smooth'});});
document.getElementById('closeReports').addEventListener('click',showDashboard);
document.getElementById('searchProducts').addEventListener('input',displayProducts);
document.getElementById('seeTop').addEventListener('click',()=>runReport(API+'/reports/top-stock?limit=20','Top stocked products'));
async function editProduct(id) {
    try {
        const product = await request(`${API}/${id}`);
        resetForm();
        productIdInput.value = product.productId;
        productNameInput.value = product.productName;
        categoryInput.value = product.category;

        priceInput.value = product.price;
        quantityInput.value = product.quantity;
        formTitle.textContent = `Edit Product #${product.productId}`;
        saveBtn.textContent = 'Update';
    
        document.getElementById('formAlert').innerHTML = '';
        productModal.show();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

function askDelete(id, name) {
    deleteId = id;
    document.getElementById('deleteProductName').textContent = name;
    deleteModal.show();
}

async function runReport(url, title) {
    try {
        const products = await request(url);
        if (url === API) { catalog = products; }
        document.getElementById('searchProducts').value='';
        reportTitle.textContent = title;
        activeReport = {url, title};
        currentProducts = products;
        displayProducts();
        document.getElementById('inventory').scrollIntoView({behavior:'smooth',block:'start'});
    } catch (error) {
        showAlert('Report failed: '+error.message, 'danger');
    }
}

function resetForm() {
    form.reset();
    productNameInput.setCustomValidity(''); priceInput.setCustomValidity(''); quantityInput.setCustomValidity('');
    document.getElementById('nameRule').textContent = 'Letters, numbers and spaces only. No special characters.';
    document.getElementById('nameRule').classList.remove('invalid-name');
    productIdInput.value = '';
    formTitle.textContent = 'Add Product';
    saveBtn.textContent = 'Save Product';
    document.getElementById('formAlert').innerHTML = '';
}

function stockBadge(lowStock) {
    return lowStock
        ? '<span class="badge text-bg-danger">Low Stock</span>'
        : '<span class="badge text-bg-success">In Stock</span>';
}

async function request(url, options = {}, expectJson = true) {
    const response = await fetch(url, {cache: 'no-store', ...options});

    if (!response.ok) {
        let message = `Request failed (${response.status})`;
        try {
            const error = await response.json();
            if (error.validationErrors) {
                message = Object.values(error.validationErrors).join(' | ');
            } else if (error.message) {
                message = error.message;
            }
        } catch (_) {
            // Keep fallback message.
        }
        throw new Error(message);
    }

    if (!expectJson || response.status === 204) return null;
    return response.json();
}

function showAlert(message, type) {
    const target = document.getElementById('productModal').classList.contains('show') && type !== 'success' ? document.getElementById('formAlert') : alertBox;
    target.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${escapeHtml(message)}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
}

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function escapeJs(value) {
    return String(value).replaceAll('\\', '\\\\').replaceAll("'", "\\'");
}

productTableBody.addEventListener("click", e => { const b = e.target.closest("[data-delete-id]"); if (b) askDelete(Number(b.dataset.deleteId), b.dataset.name); });


function norm(v){return String(v??'').toLowerCase().trim();}
function validProductName(v){return /^[A-Za-z0-9 ]{1,100}$/.test(v)&&!!v.trim();}
productNameInput.addEventListener('input',()=>{
 productNameInput.value=productNameInput.value.replace(/[^A-Za-z0-9 ]/g,'').slice(0,100);
 productNameInput.setCustomValidity(validProductName(productNameInput.value)?'':'Enter a product name using letters, numbers and spaces.');
});
for(const [input,integer] of [[priceInput,false],[quantityInput,true]]){
 input.addEventListener('keydown',e=>{if(['-','+','e','E',...(integer?['.']:[])].includes(e.key))e.preventDefault();});
 input.addEventListener('input',()=>{const v=input.value,n=Number(v);input.setCustomValidity(v!==''&&Number.isFinite(n)&& (integer?n>=0&&Number.isInteger(n)&&n<=2147483647:n>=0.01&&n<=99999999.99&&/^\d+(\.\d{1,2})?$/.test(v))?'':integer?'Enter a nonnegative whole number.':'Enter a positive price with at most two decimal places.');});
}
productTableBody.addEventListener('click',e=>{const b=e.target.closest('[data-edit-id]');if(b)editProduct(Number(b.dataset.editId));});
