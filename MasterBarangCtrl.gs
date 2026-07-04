/**
 * MasterBarang.gs
 * Backend logic for Master Barang module.
 */

const mbDB = new DatabaseService(CONFIG.SHEETS.MASTER_BARANG);

/**
 * Fetch all Master Barang records.
 */
function getMasterBarangData() {
  return mbDB.getAll();
}

/**
 * Save (Insert or Update) Master Barang record.
 */
function saveMasterBarang(data) {
  // Simple validation
  if (!data.kodeBarang || !data.namaBarang) {
    return { success: false, message: 'Kode Barang dan Nama Barang harus diisi.' };
  }
  
  // Format numeric values
  data.beratSatuan = Helpers.parseRupiah(data.beratSatuan); // Helper used on client, here we assume it's sent as number/string
  
  // Check for duplicate Kode Barang
  const existing = mbDB.findOne('Kode Barang', data.kodeBarang);
  
  if (data._rowIndex) {
    // Update
    if (existing && existing._rowIndex != data._rowIndex) {
      return { success: false, message: 'Kode Barang sudah digunakan.' };
    }
    
    const res = mbDB.update(data._rowIndex, {
      'Kode Barang': data.kodeBarang,
      'Nama Barang': data.namaBarang,
      'Jenis Barang': data.jenisBarang,
      'Kategori': data.kategori,
      'Satuan': data.satuan,
      'Berat Satuan': data.beratSatuan,
      'Harga Pokok': data.hargaPokok || 0,
      'Status': data.status,
      'Keterangan': data.keterangan
    });
    
    logActivity('Master Barang', 'Update', `Update barang ${data.kodeBarang}`, 'Admin');
    return res;
  } else {
    // Insert
    if (existing) {
      return { success: false, message: 'Kode Barang sudah ada!' };
    }
    
    const res = mbDB.insert({
      'Kode Barang': data.kodeBarang,
      'Nama Barang': data.namaBarang,
      'Jenis Barang': data.jenisBarang,
      'Kategori': data.kategori,
      'Satuan': data.satuan,
      'Berat Satuan': data.beratSatuan,
      'Harga Pokok': data.hargaPokok || 0,
      'Status': data.status,
      'Keterangan': data.keterangan
    });
    
    logActivity('Master Barang', 'Insert', `Tambah barang ${data.kodeBarang}`, 'Admin');
    return res;
  }
}

/**
 * Delete a Master Barang record.
 */
function deleteMasterBarang(rowIndex) {
  const res = mbDB.remove(rowIndex);
  if (res.success) {
    logActivity('Master Barang', 'Delete', `Hapus barang di baris ${rowIndex}`, 'Admin');
  }
  return res;
}
