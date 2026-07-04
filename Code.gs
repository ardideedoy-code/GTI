/**
 * Code.gs
 * Entry point for the Google Apps Script Web App.
 */

/**
 * Handles HTTP GET requests to serve the web application.
 */
function doGet(e) {
  // Use routing if necessary based on parameters (e.g. ?page=masterbarang)
  const page = e.parameter.page || 'Dashboard';
  
  // Default to Index layout. The Index will load the specific page content.
  const template = HtmlService.createTemplateFromFile('Index');
  template.page = page;
  
  return template.evaluate()
    .setTitle('ERP System')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Router function used by Index.html to load page content dynamically.
 * @param {string} pageName 
 */
function getPageContent(pageName) {
  try {
    return HtmlService.createHtmlOutputFromFile(pageName).getContent();
  } catch (e) {
    return '<h2>Page not found</h2><p>The requested page "' + pageName + '" does not exist.</p>';
  }
}

/**
 * Get dashboard data.
 * This is an example placeholder to fetch initial dashboard data.
 */
function getDashboardData() {
  // Example dummy data, actual implementation will fetch from Report.gs / DB
  return {
    totalAsset: 125000000,
    totalInventory: 45000000,
    totalPenjualan: 80000000,
    totalPembelian: 60000000,
    kas: 15000000,
    bank: 85000000,
    piutang: 25000000,
    hutang: 10000000
  };
}
