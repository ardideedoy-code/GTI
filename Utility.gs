/**
 * Utility.gs
 * Helper functions for generating IDs, formatting numbers, dates, etc.
 */

/**
 * Generates a unique ID based on a prefix.
 * @param {string} prefix - e.g., 'BRG', 'INV'
 * @returns {string} The generated ID
 */
function generateId(prefix) {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Formats a number to Rupiah format.
 * @param {number} value
 * @returns {string} Formatted string e.g., '1.000,00'
 */
function formatRupiah(value) {
  if (value === null || value === undefined || isNaN(value)) return '0,00';
  
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    minimumFractionDigits: CONFIG.DECIMAL_PLACES,
    maximumFractionDigits: CONFIG.DECIMAL_PLACES
  });
  
  return formatter.format(value);
}

/**
 * Formats a number to 4 decimal places for weight or exchange rates.
 * @param {number} value 
 * @returns {string} Formatted string e.g., '0.2500'
 */
function formatFourDecimals(value) {
  if (value === null || value === undefined || isNaN(value)) return '0.0000';
  
  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'decimal',
    minimumFractionDigits: 4,
    maximumFractionDigits: 4
  });
  
  return formatter.format(value);
}

/**
 * Include HTML partials.
 * @param {string} filename 
 * @returns {string} Evaluated HTML content
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Simple logger for activities.
 */
function logActivity(module, action, description, user) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.LOG_ACTIVITY);
  if (sheet) {
    sheet.appendRow([new Date(), module, action, description, user]);
  }
}
