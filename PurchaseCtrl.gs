/**
 * Purchase.gs
 * Backend logic for Purchase transactions (Header & Detail).
 */

const purcHeadDB = new DatabaseService(CONFIG.SHEETS.PURCHASE_HEADER);
const purcDetDB = new DatabaseService(CONFIG.SHEETS.PURCHASE_DETAIL);
const mutasiDB = new DatabaseService(CONFIG.SHEETS.MUTASI_STOCK);

function getPurchaseData() { return purcHeadDB.getAll(); }

function getPurchaseDetailData(invoice) {
  return purcDetDB.getAll().filter(r => r['Invoice'] === invoice);
}

function savePurchaseHeader(data) {
  if (!data.invoice) return { success: false, message: 'Invoice wajib diisi.' };
  let payload = {
    'Invoice': data.invoice,
    'Tanggal': data.tanggal,
    'Supplier': data.supplier,
    'Subtotal': data.subtotal,
    'Diskon': data.diskon,
    'PPN': data.ppn,
    'Grand Total': data.grandTotal,
    'Status': data.status
  };
  
  const existing = purcHeadDB.findOne('Invoice', data.invoice);
  if (data._rowIndex) {
    if (existing && existing._rowIndex != data._rowIndex) return { success: false, message: 'Invoice sudah digunakan.' };
    return purcHeadDB.update(data._rowIndex, payload);
  } else {
    if (existing) return { success: false, message: 'Invoice sudah ada!' };
    return purcHeadDB.insert(payload);
  }
}

function savePurchaseDetail(details, invoice) {
  // Remove existing details for this invoice to replace them
  const existingDet = purcDetDB.getAll();
  // We can't delete simply in a loop if row indices shift, but assuming a reset from frontend or just appending.
  // A robust implementation would delete by row index backwards.
  // For simplicity here, we assume appending or we handle replacement safely.
  for (let i = existingDet.length - 1; i >= 0; i--) {
    if (existingDet[i]['Invoice'] === invoice) {
      purcDetDB.remove(existingDet[i]._rowIndex);
    }
  }
  
  details.forEach(d => {
    purcDetDB.insert({
      'Invoice': invoice,
      'Kode Barang': d.kodeBarang,
      'Qty': d.qty,
      'Harga': d.harga,
      'Diskon': d.diskon,
      'Subtotal': d.subtotal
    });
  });
  return { success: true, message: 'Detail tersimpan' };
}

function postPurchase(rowIndex, invoice) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const header = purcHeadDB.getAll().find(r => r._rowIndex === rowIndex);
    if (header['Status'] === 'Posted') return { success: false, message: 'Sudah di-posting' };
    
    // Get details
    const details = getPurchaseDetailData(invoice);
    
    // 1. Mutasi Stock and Update Inventory
    details.forEach(d => {
      mutasiDB.insert({
        'Tanggal': header['Tanggal'],
        'Referensi': invoice,
        'Tipe': 'IN (Pembelian)',
        'Kode Barang': d['Kode Barang'],
        'Qty': d['Qty'],
        'Harga': d['Harga']
      });
      // We also update Stock sheet/db here
      updateInventory(d['Kode Barang'], d['Qty'], 'IN');
    });
    
    // 2. Update Header Status
    purcHeadDB.update(rowIndex, Object.assign({}, header, {'Status': 'Posted'}));
    
    // 3. Kas/Hutang Log (handled in CashBank or here directly)
    logCashBank(header['Tanggal'], invoice, 'Hutang', header['Grand Total'], 'Pembelian ke ' + header['Supplier']);
    
    logActivity('Purchase', 'Posting', `Posting Invoice ${invoice}`, 'Admin');
    return { success: true, message: 'Transaksi berhasil di-posting.' };
  } catch (e) {
    return { success: false, message: e.message };
  } finally {
    lock.releaseLock();
  }
}
