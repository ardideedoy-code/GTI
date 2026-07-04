/**
 * MasterPriceList.gs
 * Backend logic for Master Price List module.
 */

const mplDB = new DatabaseService(CONFIG.SHEETS.MASTER_PRICELIST);

/**
 * Fetch all Master Price List records.
 */
function getMasterPriceListData() {
  return mplDB.getAll();
}

/**
 * Save (Insert or Update) Master Price List record.
 */
function saveMasterPriceList(data) {
  if (!data.kodeBarang) {
    return { success: false, message: 'Kode Barang harus diisi.' };
  }

  const existing = mplDB.findOne('Kode Barang', data.kodeBarang);

  // Convert string inputs to numeric for calculations
  data.hargaCNY = Helpers.parseRupiah(data.hargaCNY);
  data.kurs = parseFloat(data.kurs) || 0;
  data.margin = Helpers.parseRupiah(data.margin);
  data.hargaJual = Helpers.parseRupiah(data.hargaJual);
  data.hargaRupiah = data.hargaCNY * data.kurs; // Re-calculate just to be sure

  if (data._rowIndex) {
    if (existing && existing._rowIndex != data._rowIndex) {
      return { success: false, message: 'Kode Barang sudah digunakan.' };
    }
    const res = mplDB.update(data._rowIndex, {
      'Kode Barang': data.kodeBarang,
      'Nama Barang': data.namaBarang,
      'Harga CNY': data.hargaCNY,
      'Kurs': data.kurs,
      'Harga Rupiah': data.hargaRupiah,
      'Margin': data.margin,
      'Harga Jual': data.hargaJual,
      'Tanggal Berlaku': data.tanggalBerlaku || new Date().toISOString().split('T')[0],
      'Status': data.status
    });
    logActivity('Master Price List', 'Update', `Update Price List barang ${data.kodeBarang}`, 'Admin');
    return res;
  } else {
    if (existing) {
      return { success: false, message: 'Kode Barang sudah ada di Price List!' };
    }
    const res = mplDB.insert({
      'Kode Barang': data.kodeBarang,
      'Nama Barang': data.namaBarang,
      'Harga CNY': data.hargaCNY,
      'Kurs': data.kurs,
      'Harga Rupiah': data.hargaRupiah,
      'Margin': data.margin,
      'Harga Jual': data.hargaJual,
      'Tanggal Berlaku': data.tanggalBerlaku || new Date().toISOString().split('T')[0],
      'Status': data.status
    });
    logActivity('Master Price List', 'Insert', `Tambah Price List barang ${data.kodeBarang}`, 'Admin');
    return res;
  }
}

/**
 * Delete a Master Price List record.
 */
function deleteMasterPriceList(rowIndex) {
  const res = mplDB.remove(rowIndex);
  if (res.success) {
    logActivity('Master Price List', 'Delete', `Hapus Price List di baris ${rowIndex}`, 'Admin');
  }
  return res;
}

/**
 * Fetch current Kurs from API (e.g. CNY to IDR).
 */
function fetchKursAPI() {
  try {
    const url = CONFIG.EXCHANGE_RATE_API_URL + "?apikey=" + CONFIG.EXCHANGE_RATE_API_KEY;
    const response = UrlFetchApp.fetch(url);
    const json = JSON.parse(response.getContentText());
    if (json.rates && json.rates.IDR) {
      return { success: true, kurs: json.rates.IDR };
    } else {
      return { success: false, message: 'Gagal mendapatkan data kurs IDR.' };
    }
  } catch (e) {
    return { success: false, message: e.message };
  }
}
