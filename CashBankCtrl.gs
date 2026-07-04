/**
 * CashBank.gs
 * Backend logic for Kas & Bank.
 */

const kasDB = new DatabaseService(CONFIG.SHEETS.KAS_BANK);

function getCashBankData() { return kasDB.getAll(); }

function logCashBank(tanggal, referensi, tipe, nominal, keterangan) {
  kasDB.insert({
    'Tanggal': tanggal,
    'Referensi': referensi,
    'Tipe': tipe,
    'Nominal': nominal,
    'Keterangan': keterangan,
    'Status': 'Aktif'
  });
}

function saveCashBank(data) {
  let payload = {
    'Tanggal': data.tanggal,
    'Referensi': data.referensi || 'MANUAL-' + new Date().getTime(),
    'Tipe': data.tipe, // Kas Masuk, Kas Keluar, dll.
    'Nominal': Helpers.parseRupiah(data.nominal),
    'Keterangan': data.keterangan,
    'Status': 'Aktif'
  };

  if (data._rowIndex) {
    return kasDB.update(data._rowIndex, payload);
  } else {
    return kasDB.insert(payload);
  }
}

function deleteCashBank(rowIndex) {
  return kasDB.remove(rowIndex);
}
