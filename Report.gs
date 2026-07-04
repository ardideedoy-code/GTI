/**
 * Report.gs
 * Backend logic for reports and dashboard data.
 */

function getDashboardMetrics() {
  const cache = CacheService.getScriptCache();
  let cached = cache.get('DASHBOARD_DATA');
  if (cached) return JSON.parse(cached);

  let kasBank = kasDB.getAll();
  let sales = salesHeadDB.getAll();
  let purchase = purcHeadDB.getAll();
  let stock = stockDB.getAll();
  
  let totalAsset = 0; // simplified
  let kas = 0;
  let bank = 0;
  
  kasBank.forEach(k => {
    let val = parseFloat(k['Nominal']) || 0;
    if (k['Tipe'] === 'Kas Masuk') kas += val;
    else if (k['Tipe'] === 'Kas Keluar') kas -= val;
    // Real implementation would parse Bank vs Kas exactly
  });

  let totalPenjualan = 0;
  let piutang = 0;
  sales.forEach(s => {
    let gt = parseFloat(s['Grand Total']) || 0;
    if (s['Status'] === 'Posted') {
      totalPenjualan += gt;
      piutang += gt; // simplified logic, assuming unpaid
    }
  });

  let totalPembelian = 0;
  let hutang = 0;
  purchase.forEach(p => {
    let gt = parseFloat(p['Grand Total']) || 0;
    if (p['Status'] === 'Posted') {
      totalPembelian += gt;
      hutang += gt; // simplified
    }
  });

  let data = {
    totalAsset: kas + piutang,
    totalInventory: stock.length, // count of items for now
    totalPenjualan: totalPenjualan,
    totalPembelian: totalPembelian,
    kas: kas,
    bank: bank,
    piutang: piutang,
    hutang: hutang
  };

  cache.put('DASHBOARD_DATA', JSON.stringify(data), CONFIG.CACHE_EXPIRATION_SECONDS);
  return data;
}

function getReportData(module) {
  if (module === 'Sales') return salesHeadDB.getAll();
  if (module === 'Purchase') return purcHeadDB.getAll();
  if (module === 'Stock') return stockDB.getAll();
  if (module === 'Cash') return kasDB.getAll();
  return [];
}
