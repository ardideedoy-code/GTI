/**
 * SetupDatabase.gs
 * Jalankan fungsi "setupSpreadsheet" dari Editor Apps Script sekali saja 
 * untuk meng-generate seluruh sheet dan header otomatis.
 */

function setupSpreadsheet() {
  const ss = getSpreadsheet();
  
  const schema = {
    'CONFIG': ['Key', 'Value', 'Keterangan'],
    'MASTER_BARANG': ['Kode Barang', 'Nama Barang', 'Jenis Barang', 'Kategori', 'Satuan', 'Berat Satuan', 'Harga Pokok', 'Status', 'Keterangan'],
    'MASTER_PRICELIST': ['Kode Barang', 'Nama Barang', 'Harga CNY', 'Kurs', 'Harga Rupiah', 'Margin', 'Harga Jual', 'Tanggal Berlaku', 'Status'],
    'SUPPLIER': ['Kode', 'Nama', 'Alamat', 'PIC', 'Telepon', 'Email', 'NPWP', 'Bank', 'Rekening', 'Status'],
    'CUSTOMER': ['Kode', 'Nama', 'Alamat', 'PIC', 'Telepon', 'Email', 'NPWP', 'Status'],
    'PURCHASE_HEADER': ['Invoice', 'Tanggal', 'Supplier', 'Subtotal', 'Diskon', 'PPN', 'Grand Total', 'Status'],
    'PURCHASE_DETAIL': ['Invoice', 'Kode Barang', 'Qty', 'Harga', 'Diskon', 'Subtotal'],
    'SALES_HEADER': ['Invoice', 'Tanggal', 'Customer', 'Subtotal', 'Diskon', 'PPN', 'Grand Total', 'Status'],
    'SALES_DETAIL': ['Invoice', 'Kode Barang', 'Qty', 'Harga', 'Diskon', 'Subtotal'],
    'KAS_BANK': ['Tanggal', 'Referensi', 'Tipe', 'Nominal', 'Keterangan', 'Status'],
    'MUTASI_STOCK': ['Tanggal', 'Referensi', 'Tipe', 'Kode Barang', 'Qty', 'Harga'],
    'STOCK': ['Kode Barang', 'Qty Saat Ini', 'Stock Minimum', 'Stock Maksimum', 'Last Update'],
    'LOG_ACTIVITY': ['Timestamp', 'Module', 'Action', 'Description', 'User'],
    'SETTING': ['Key', 'Value', 'Keterangan']
  };

  for (let sheetName in schema) {
    let sheet = ss.getSheetByName(sheetName);
    
    // Jika sheet belum ada, buat baru
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    
    // Set Header
    const headers = schema[sheetName];
    // Clear baris 1 dan set dengan header baru
    sheet.getRange(1, 1, 1, sheet.getLastColumn() || 1).clearContent();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    
    // Percantik header (Bekukan baris pertama)
    sheet.setFrozenRows(1);
  }
  
  // Set default settings
  const settingSheet = ss.getSheetByName('SETTING');
  if (settingSheet && settingSheet.getLastRow() === 1) {
    const defaultSettings = [
      ['CompanyName', 'ERP Perusahaan', 'Nama Perusahaan'],
      ['CompanyAddress', 'Jakarta, Indonesia', 'Alamat'],
      ['CompanyEmail', 'admin@erp.com', 'Email Utama']
    ];
    settingSheet.getRange(2, 1, defaultSettings.length, 3).setValues(defaultSettings);
  }
}
