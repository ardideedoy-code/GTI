/**
 * MasterSupplier.gs
 * Backend logic for Supplier module.
 */

const supplierDB = new DatabaseService(CONFIG.SHEETS.SUPPLIER);

function getSupplierData() { return supplierDB.getAll(); }

function saveSupplier(data) {
  if (!data.kode) return { success: false, message: 'Kode Supplier wajib diisi.' };
  const existing = supplierDB.findOne('Kode', data.kode);
  
  let payload = {
    'Kode': data.kode,
    'Nama': data.nama,
    'Alamat': data.alamat,
    'PIC': data.pic,
    'Telepon': data.telepon,
    'Email': data.email,
    'NPWP': data.npwp,
    'Bank': data.bank,
    'Rekening': data.rekening,
    'Status': data.status
  };

  if (data._rowIndex) {
    if (existing && existing._rowIndex != data._rowIndex) return { success: false, message: 'Kode sudah digunakan.' };
    return supplierDB.update(data._rowIndex, payload);
  } else {
    if (existing) return { success: false, message: 'Kode sudah ada!' };
    return supplierDB.insert(payload);
  }
}

function deleteSupplier(rowIndex) {
  return supplierDB.remove(rowIndex);
}
