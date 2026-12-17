const INV_KEY = 'ef_invoices';
let activeInvoice = null;

function getInvoices() {
    return JSON.parse(localStorage.getItem(INV_KEY) || '[]');
}

function saveInvoices(list) {
    localStorage.setItem(INV_KEY, JSON.stringify(list));
}

function fmt(n) {
    return Number(n || 0).toLocaleString('uz-UZ');
}

function addItemRow(name = '', qty = 1, price = 0) {
    const box = document.getElementById('items-box');
    const div = document.createElement('div');
    div.className = 'item-row';
    div.innerHTML = `
        <input type="text" class="i-name" placeholder="Mahsulot nomi" value="${name}" required>
        <input type="number" step="0.01" class="i-qty" value="${qty}" oninput="calcTotals()" required>
        <input type="number" step="0.01" class="i-price" value="${price}" oninput="calcTotals()" required>
        <button type="button" class="btn btn-danger btn-sm" onclick="removeItemRow(this)">×</button>
    `;
    box.appendChild(div);
    calcTotals();
}

function removeItemRow(btn) {
    if (document.querySelectorAll('.item-row').length > 1) {
        btn.parentElement.remove();
        calcTotals();
    }
}

function calcTotals() {
    let sub = 0;
    document.querySelectorAll('.item-row').forEach(r => {
        const q = parseFloat(r.querySelector('.i-qty').value) || 0;
        const p = parseFloat(r.querySelector('.i-price').value) || 0;
        sub += q * p;
    });
    const rate = parseFloat(document.getElementById('vat-rate').value) || 0;
    const vat = sub * (rate / 100);
    document.getElementById('live-sub').innerText = fmt(sub);
    document.getElementById('live-vat').innerText = fmt(vat);
    document.getElementById('live-grand').innerText = fmt(sub + vat);
}

function renderStatsAndList() {
    const list = getInvoices();
    const totalSum = list.reduce((s, x) => s + Number(x.grandTotal || 0), 0);
    const totalVat = list.reduce((s, x) => s + Number(x.vatAmount || 0), 0);

    document.getElementById('st-count').innerText = list.length;
    document.getElementById('st-total').innerText = fmt(totalSum) + " so'm";
    document.getElementById('st-vat').innerText = fmt(totalVat) + " so'm";

    const box = document.getElementById('invoice-list');
    if (!list.length) {
        box.innerHTML = `<p class="meta" style="text-align:center; padding:24px 0;" data-i18n="empty">Hozircha faktura yaratilmagan.</p>`;
        setLang(getLang());
        return;
    }

    box.innerHTML = list.map(inv => `
        <div class="list-item">
            <div>
                <strong>№ ${inv.number}</strong> <span class="meta">${inv.date}</span>
                <div class="meta">${inv.seller} → ${inv.buyer}</div>
                <div class="price-tag">${fmt(inv.grandTotal)} so'm</div>
            </div>
            <div style="display:flex; gap:6px;">
                <button class="btn btn-secondary btn-sm" onclick="viewInvoice('${inv.id}')">👁</button>
                <button class="btn btn-secondary btn-sm" onclick="editInvoice('${inv.id}')">✏️</button>
                <button class="btn btn-danger btn-sm" onclick="deleteInvoice('${inv.id}')">🗑</button>
            </div>
        </div>
    `).join('');
}

function showMain() {
    document.getElementById('dash-main').classList.remove('hidden');
    document.getElementById('print-view').classList.add('hidden');
    renderStatsAndList();
}

function viewInvoice(id) {
    const inv = getInvoices().find(x => x.id === id);
    if (!inv) return;
    activeInvoice = inv;

    document.getElementById('v-num').innerText = inv.number;
    document.getElementById('v-date').innerText = inv.date;
    document.getElementById('v-seller').innerText = inv.seller;
    document.getElementById('v-seller-inn').innerText = inv.sellerInn;
    document.getElementById('v-buyer').innerText = inv.buyer;
    document.getElementById('v-buyer-inn').innerText = inv.buyerInn;
    document.getElementById('v-items').innerHTML = inv.items.map((it, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${it.name}</td>
            <td>${fmt(it.qty)}</td>
            <td>${fmt(it.price)}</td>
            <td><strong>${fmt(it.total)}</strong></td>
        </tr>
    `).join('');
    document.getElementById('v-sub').innerText = fmt(inv.subtotal) + " so'm";
    document.getElementById('v-vat').innerText = fmt(inv.vatAmount) + ` so'm (${inv.vatRate}%)`;
    document.getElementById('v-grand').innerText = fmt(inv.grandTotal) + " so'm";

    const qrData = encodeURIComponent(`HF:${inv.number}|${inv.date}|${inv.sellerInn}|${inv.grandTotal}`);
    document.getElementById('v-qr').src = `https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${qrData}`;

    document.getElementById('dash-main').classList.add('hidden');
    document.getElementById('print-view').classList.remove('hidden');
}

function editInvoice(id) {
    const inv = getInvoices().find(x => x.id === id);
    if (!inv) return;
    showMain();
    document.getElementById('edit-id').value = inv.id;
    document.getElementById('number').value = inv.number;
    document.getElementById('date').value = inv.date;
    document.getElementById('vat-rate').value = inv.vatRate;
    document.getElementById('seller').value = inv.seller;
    document.getElementById('seller-inn').value = inv.sellerInn;
    document.getElementById('buyer').value = inv.buyer;
    document.getElementById('buyer-inn').value = inv.buyerInn;
    document.getElementById('items-box').innerHTML = '';
    inv.items.forEach(it => addItemRow(it.name, it.qty, it.price));
}

function deleteInvoice(id) {
    if (!confirm("Ushbu fakturani o'chirmoqchimisiz?")) return;
    saveInvoices(getInvoices().filter(x => x.id !== id));
    renderStatsAndList();
}

function resetForm() {
    document.getElementById('edit-id').value = '';
    document.getElementById('invoice-form').reset();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
    document.getElementById('number').value = 'HF-' + Math.floor(100 + Math.random() * 900);
    const user = getCurrentUser();
    if (user) {
        document.getElementById('seller').value = user.company || '';
        document.getElementById('seller-inn').value = user.inn || '';
    }
    document.getElementById('items-box').innerHTML = '';
    addItemRow();
}

document.addEventListener('DOMContentLoaded', () => {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    document.getElementById('user-name').innerText =
        [user.firstName, user.lastName].filter(Boolean).join(' ') || user.company || user.email;

    resetForm();
    renderStatsAndList();

    document.getElementById('invoice-form').addEventListener('submit', e => {
        e.preventDefault();
        const items = [];
        let subtotal = 0;
        document.querySelectorAll('.item-row').forEach(r => {
            const name = r.querySelector('.i-name').value.trim();
            const qty = parseFloat(r.querySelector('.i-qty').value) || 0;
            const price = parseFloat(r.querySelector('.i-price').value) || 0;
            if (name) {
                const total = qty * price;
                subtotal += total;
                items.push({ name, qty, price, total });
            }
        });
        const vatRate = parseFloat(document.getElementById('vat-rate').value) || 0;
        const vatAmount = subtotal * (vatRate / 100);
        const editId = document.getElementById('edit-id').value;

        const inv = {
            id: editId || 'INV-' + Date.now(),
            number: document.getElementById('number').value.trim(),
            date: document.getElementById('date').value,
            seller: document.getElementById('seller').value.trim(),
            sellerInn: document.getElementById('seller-inn').value.trim(),
            buyer: document.getElementById('buyer').value.trim(),
            buyerInn: document.getElementById('buyer-inn').value.trim(),
            vatRate,
            items,
            subtotal,
            vatAmount,
            grandTotal: subtotal + vatAmount
        };

        let list = getInvoices();
        if (editId) list = list.map(x => x.id === editId ? inv : x);
        else list.unshift(inv);
        saveInvoices(list);
        resetForm();
        viewInvoice(inv.id);
    });
});