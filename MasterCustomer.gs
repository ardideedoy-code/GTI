/**
 * MasterCustomer.gs
 * Backend logic for Customer module.
 */

const custDB = new DatabaseService(CONFIG.SHEETS.CUSTOMER);

function getCustomerData() { return custDB.getAll(); }

function saveCustomer(data) {
  if (!data.kode) return { success: false, message: 'Kode Customer wajib diisi.' };
  const existing = custDB.findOne('Kode', data.kode);
  
  let payload = {
    'Kode': data.kode,
    'Nama': data.nama,
    'Alamat': data.alamat,
    'PIC': data.pic,
    'Telepon': data.telepon,
    'Email': data.email,
    'NPWP': data.npwp,
    'Status': data.status
  };

  if (data._rowIndex) {
    if (existing && existing._rowIndex != data._rowIndex) return { success: false, message: 'Kode sudah digunakan.' };
    return custDB.update(data._rowIndex, payload);
  } else {
    if (existing) return { success: false, message: 'Kode sudah ada!' };
    return custDB.insert(payload);
  }
}

function deleteCustomer(rowIndex) {
  return custDB.remove(rowIndex);
}
