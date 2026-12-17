function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function exportInvoiceJSON(inv) {
    if (!inv) return;
    downloadFile(`faktura_${inv.number}.json`, JSON.stringify(inv, null, 2), 'application/json');
}

function exportInvoiceCSV(inv) {
    if (!inv) return;
    let csv = "\uFEFFFaktura №;Sana;Sotuvchi;Xaridor;Mahsulot;Miqdor;Narx;Jami\n";
    inv.items.forEach(it => {
        csv += `${inv.number};${inv.date};"${inv.seller}";"${inv.buyer}";"${it.name}";${it.qty};${it.price};${it.total}\n`;
    });
    csv += `;;;;;QQS (${inv.vatRate}%);;${inv.vatAmount}\n`;
    csv += `;;;;;UMUMIY SUMMA;;${inv.grandTotal}\n`;
    downloadFile(`faktura_${inv.number}.csv`, csv, 'text/csv;charset=utf-8;');
}