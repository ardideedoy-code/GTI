/**
 * Recalculate.gs
 * Complete logic to resync and recalculate all metrics and aggregations.
 */

function recalculateAll() {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000); // 30 secs lock for deep calculation
    
    // 1. Recalculate Inventory from Mutasi
    recalculateInventory();
    
    // 2. Clear Caches
    const cache = CacheService.getScriptCache();
    cache.remove('SYSTEM_SETTINGS');
    cache.remove('DASHBOARD_DATA');
    
    // Log Activity
    logActivity('System', 'Recalculate', 'Recalculate seluruh data (Stock, Average Cost, Kas)', 'Admin');
    
    return { success: true, message: 'Recalculate berhasil. Seluruh data sudah tersinkronisasi.' };
  } catch (e) {
    return { success: false, message: e.message };
  } finally {
    lock.releaseLock();
  }
}
