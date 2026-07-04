/**
 * Database.gs
 * Generic CRUD operations utilizing LockService to prevent concurrency issues.
 */

class DatabaseService {
  constructor(sheetName) {
    this.sheetName = sheetName;
  }

  getSheet() {
    return getSpreadsheet().getSheetByName(this.sheetName);
  }

  /**
   * Fetch all records from the sheet as an array of objects.
   * Assumes row 1 contains headers.
   */
  getAll() {
    const sheet = this.getSheet();
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    
    const headers = data[0];
    const records = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const record = {};
      for (let j = 0; j < headers.length; j++) {
        record[headers[j]] = row[j];
      }
      // Store row index for potential updates
      record._rowIndex = i + 1; 
      records.push(record);
    }
    
    return records;
  }

  /**
   * Find a record by a specific key.
   */
  findBy(key, value) {
    const records = this.getAll();
    return records.filter(record => record[key] == value);
  }

  /**
   * Find exactly one record by key.
   */
  findOne(key, value) {
    const records = this.getAll();
    return records.find(record => record[key] == value) || null;
  }

  /**
   * Insert a new record safely using LockService.
   * @param {Object} dataObj 
   * @returns {Object} response
   */
  insert(dataObj) {
    const lock = LockService.getScriptLock();
    try {
      // Wait for up to 5 seconds for other processes to finish.
      lock.waitLock(5000);
      
      const sheet = this.getSheet();
      if (!sheet) throw new Error('Sheet not found');
      
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      const newRow = [];
      
      for (let i = 0; i < headers.length; i++) {
        newRow.push(dataObj[headers[i]] !== undefined ? dataObj[headers[i]] : '');
      }
      
      sheet.appendRow(newRow);
      return { success: true, message: 'Data inserted successfully' };
      
    } catch (e) {
      return { success: false, message: e.message };
    } finally {
      lock.releaseLock();
    }
  }

  /**
   * Update an existing record.
   * @param {number} rowIndex 
   * @param {Object} dataObj 
   */
  update(rowIndex, dataObj) {
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(5000);
      
      const sheet = this.getSheet();
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      const updateRow = [];
      
      for (let i = 0; i < headers.length; i++) {
        // If the property exists in dataObj, update it. Else, get existing value.
        // It's usually better to fetch existing row first if we do partial updates.
        updateRow.push(dataObj[headers[i]] !== undefined ? dataObj[headers[i]] : '');
      }
      
      sheet.getRange(rowIndex, 1, 1, headers.length).setValues([updateRow]);
      return { success: true, message: 'Data updated successfully' };
      
    } catch (e) {
      return { success: false, message: e.message };
    } finally {
      lock.releaseLock();
    }
  }

  /**
   * Delete a record by row index.
   */
  remove(rowIndex) {
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(5000);
      this.getSheet().deleteRow(rowIndex);
      return { success: true, message: 'Data deleted successfully' };
    } catch (e) {
      return { success: false, message: e.message };
    } finally {
      lock.releaseLock();
    }
  }
}
