/**
 * Inventory.gs
 * Backend logic for Inventory, Mutasi Stock, and Stock Calculations.
 */

const stockDB = new DatabaseService(CONFIG.SHEETS.STOCK);

/**
 * Updates inventory based on transaction (Purchase = IN, Sales = OUT).
 * @param {string} kodeBarang 
 * @param {number} qty 
 * @param {string} type 'IN' or 'OUT'
 */
function updateInventory(kodeBarang, qty, type) {
  // Try to find the record in STOCK sheet
  const existing = stockDB.findOne('Kode Barang', kodeBarang);
  
  if (existing) {
    let currentQty = parseFloat(existing['Qty Saat Ini']) || 0;
    // Note: qty from Sales is already negative if we passed it that way, 
    // or we can adjust logic based on type. In postSales, I passed -Math.abs(qty).
    let newQty = currentQty + qty;
    
    stockDB.update(existing._rowIndex, {
      'Qty Saat Ini': newQty,
      'Last Update': new Date().toISOString()
    });
  } else {
    // If it doesn't exist, create new stock record
    stockDB.insert({
      'Kode Barang': kodeBarang,
      'Qty Saat Ini': qty,
      'Stock Minimum': 0,
      'Stock Maksimum': 0,
      'Last Update': new Date().toISOString()
    });
  }
}

/**
 * Recalculate all stock based on Mutasi Stock.
 */
function recalculateInventory() {
  const allMutasi = mutasiDB.getAll();
  const stocks = {};
  
  allMutasi.forEach(m => {
    let kb = m['Kode Barang'];
    let q = parseFloat(m['Qty']) || 0;
    if (!stocks[kb]) stocks[kb] = 0;
    stocks[kb] += q;
  });
  
  const existingStocks = stockDB.getAll();
  // Clear and rewrite or just update
  existingStocks.forEach(s => {
    let kb = s['Kode Barang'];
    if (stocks[kb] !== undefined) {
      stockDB.update(s._rowIndex, Object.assign({}, s, {'Qty Saat Ini': stocks[kb]}));
      delete stocks[kb];
    } else {
      stockDB.update(s._rowIndex, Object.assign({}, s, {'Qty Saat Ini': 0}));
    }
  });
  
  // For new ones found in mutasi but not in stock
  for (let kb in stocks) {
    stockDB.insert({
      'Kode Barang': kb,
      'Qty Saat Ini': stocks[kb],
      'Stock Minimum': 0,
      'Stock Maksimum': 0,
      'Last Update': new Date().toISOString()
    });
  }
}
