/**
 * Config.gs
 * Contains global application settings, constants, and Sheet Names.
 */

const CONFIG = {
  // Replace with the target Spreadsheet ID if you use a standalone script, 
  // or leave as '' if the script is bound to the Spreadsheet.
  SPREADSHEET_ID: '1DeCJSl_apADzaREVyHmugigbSF12Uqb4itwGaF5O-NY', 
  
  // Sheet Names
  SHEETS: {
    CONFIG: 'CONFIG',
    MASTER_BARANG: 'MASTER_BARANG',
    MASTER_PRICELIST: 'MASTER_PRICELIST',
    SUPPLIER: 'SUPPLIER',
    CUSTOMER: 'CUSTOMER',
    PURCHASE_HEADER: 'PURCHASE_HEADER',
    PURCHASE_DETAIL: 'PURCHASE_DETAIL',
    SALES_HEADER: 'SALES_HEADER',
    SALES_DETAIL: 'SALES_DETAIL',
    KAS_BANK: 'KAS_BANK',
    MUTASI_STOCK: 'MUTASI_STOCK',
    STOCK: 'STOCK',
    LOG_ACTIVITY: 'LOG_ACTIVITY',
    SETTING: 'SETTING'
  },

  // Cache configuration
  CACHE_EXPIRATION_SECONDS: 1800, // 30 minutes
  
  // Number Formatting
  DECIMAL_PLACES: 2,
  DECIMAL_SEPARATOR: ',',
  THOUSAND_SEPARATOR: '.',
  
  // API settings
  EXCHANGE_RATE_API_KEY: 'era_live_vbH2bAz8LoGebHTCyJlC2ekc9qnCU27w',
  // Assuming ExchangeRate-API endpoint with API Key. Adjust if it is a different service.
  EXCHANGE_RATE_API_URL: 'https://open.er-api.com/v6/latest/CNY' 
};

/**
 * Gets the active spreadsheet.
 */
function getSpreadsheet() {
  if (CONFIG.SPREADSHEET_ID) {
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Gets the system settings from the SETTING sheet.
 * Returns as an object.
 */
function getSystemSettings() {
  const cache = CacheService.getScriptCache();
  const cachedSettings = cache.get('SYSTEM_SETTINGS');
  
  if (cachedSettings) {
    return JSON.parse(cachedSettings);
  }
  
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.SETTING);
  if (!sheet) return {};
  
  const data = sheet.getDataRange().getValues();
  const settings = {};
  
  // Assuming SETTING sheet has Key in col A (index 0) and Value in col B (index 1)
  for (let i = 1; i < data.length; i++) {
    const key = data[i][0];
    const value = data[i][1];
    if (key) {
      settings[key] = value;
    }
  }
  
  cache.put('SYSTEM_SETTINGS', JSON.stringify(settings), CONFIG.CACHE_EXPIRATION_SECONDS);
  
  return settings;
}
