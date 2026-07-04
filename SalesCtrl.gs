/**
 * Sales.gs
 * Backend logic for Sales transactions (Header & Detail).
 */

const salesHeadDB = new DatabaseService(CONFIG.SHEETS.SALES_HEADER);
const salesDetDB = new DatabaseService(CONFIG.SHEETS.SALES_DETAIL);

function getSalesData() { return salesHeadDB.getAll(); }

function getSalesDetailData(invoice) {
  return salesDetDB.getAll().filter(r => r['Invoice'] === invoice);
}

function saveSalesHeader(data) {
  if (!data.invoice) return { success: false, message: 'Invoice wajib diisi.' };
  let payload = {
    'Invoice': data.invoice,
    'Tanggal': data.tanggal,
    'Customer': data.customer,
    'Subtotal': data.subtotal,
    'Diskon': data.diskon,
    'PPN': data.ppn,
    'Grand Total': data.grandTotal,
    'Status': data.status
  };
  
  const existing = salesHeadDB.findOne('Invoice', data.invoice);
  if (data._rowIndex) {
    if (existing && existing._rowIndex != data._rowIndex) return { success: false, message: 'Invoice sudah digunakan.' };
    return salesHeadDB.update(data._rowIndex, payload);
  } else {
    if (existing) return { success: false, message: 'Invoice sudah ada!' };
    return salesHeadDB.insert(payload);
  }
}

function saveSalesDetail(details, invoice) {
  const existingDet = salesDetDB.getAll();
  for (let i = existingDet.length - 1; i >= 0; i--) {
    if (existingDet[i]['Invoice'] === invoice) salesDetDB.remove(existingDet[i]._rowIndex);
  }
  
  details.forEach(d => {
    salesDetDB.insert({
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

function postSales(rowIndex, invoice) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const header = salesHeadDB.getAll().find(r => r._rowIndex === rowIndex);
    if (header['Status'] === 'Posted') return { success: false, message: 'Sudah di-posting' };
    
    const details = getSalesDetailData(invoice);
    
    details.forEach(d => {
      mutasiDB.insert({
        'Tanggal': header['Tanggal'],
        'Referensi': invoice,
        'Tipe': 'OUT (Penjualan)',
        'Kode Barang': d['Kode Barang'],
        'Qty': -Math.abs(d['Qty']),
        'Harga': d['Harga']
      });
      updateInventory(d['Kode Barang'], -Math.abs(d['Qty']), 'OUT');
    });
    
    salesHeadDB.update(rowIndex, Object.assign({}, header, {'Status': 'Posted'}));
    logCashBank(header['Tanggal'], invoice, 'Piutang', header['Grand Total'], 'Penjualan ke ' + header['Customer']);
    
    logActivity('Sales', 'Posting', `Posting Invoice ${invoice}`, 'Admin');
    return { success: true, message: 'Transaksi berhasil di-posting.' };
  } catch (e) {
    return { success: false, message: e.message };
  } finally {
    lock.releaseLock();
  }
}
