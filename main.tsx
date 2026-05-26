/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const GOOGLE_APPS_SCRIPT_DEVELOPER_CODE = {
  Code_gs: `/**
 * Core Google Apps Script Endpoint
 * Construction Management & AHSP Database System API Boilerplate
 * File: Code.gs
 */
const SPREADSHEET_ID = "MASUKKAN_ID_SPREADSHEET_ANDA_DISINI";

function getActiveSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID !== "MASUKKAN_ID_SPREADSHEET_ANDA_DISINI") {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Handle GET Requests
 * Query data for Dashboard, Materials, Wages, Equipment, AHSPs, and RAB
 */
function doGet(e) {
  const result = {};
  const action = e?.parameter?.action || "get_all";
  
  try {
    const ss = getActiveSpreadsheet();
    
    if (action === "get_all" || action === "dashboard") {
      result.materials = readSheetData(ss, "DATABASE_MATERIAL");
      result.wages = readSheetData(ss, "DATABASE_UPAH");
      result.tools = readSheetData(ss, "DATABASE_ALAT");
      result.ahsp = readSheetData(ss, "AHSP");
      result.rab = readSheetData(ss, "RAB");
      result.status = "success";
    } else if (action === "material") {
      result.data = readSheetData(ss, "DATABASE_MATERIAL");
      result.status = "success";
    } else if (action === "upah") {
      result.data = readSheetData(ss, "DATABASE_UPAH");
      result.status = "success";
    } else if (action === "alat") {
      result.data = readSheetData(ss, "DATABASE_ALAT");
      result.status = "success";
    } else if (action === "ahsp") {
      result.data = readSheetData(ss, "AHSP");
      result.status = "success";
    } else if (action === "rab") {
      result.data = readSheetData(ss, "RAB");
      result.status = "success";
    } else {
      throw new Error("Action not supported: " + action);
    }
  } catch (error) {
    result.status = "error";
    result.message = error.toString();
  }
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Handle POST Requests (Create, Update, Delete operations via routing parameter)
 * Using LockService to prevent race conditions during concurrent Quantity Surveyor entries
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  const maxWaitMs = 15000;
  const response = { status: "pending" };
  
  try {
    if (lock.tryLock(maxWaitMs)) {
      const postData = JSON.parse(e.postData.contents);
      const action = postData.action; // create | update | delete
      const sheetName = postData.sheetName; // DATABASE_MATERIAL | DATABASE_UPAH | DATABASE_ALAT | AHSP | RAB
      const payload = postData.payload;
      
      const ss = getActiveSpreadsheet();
      
      if (action === "create") {
        response.data = createRecord(ss, sheetName, payload);
        response.status = "success";
      } else if (action === "update") {
        response.data = updateRecord(ss, sheetName, payload);
        response.status = "success";
      } else if (action === "delete") {
        response.data = deleteRecord(ss, sheetName, payload.id);
        response.status = "success";
      } else {
        throw new Error("Action not supported: " + action);
      }
      
      // Auto sort specific sheets if modified
      if (sheetName === "DATABASE_MATERIAL") {
        autoSortMaterial(ss);
      }
      
      SpreadsheetApp.flush();
    } else {
      throw new Error("Timeout waiting for spreadsheet lock. Please try again.");
    }
  } catch (error) {
    response.status = "error";
    response.message = error.toString();
  } finally {
    lock.releaseLock();
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}
`,

  Material_gs: `/**
 * CRUD Operations for Materials database
 * File: Material.gs
 */

function createRecord(ss, sheetName, payload) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error("Sheet not found: " + sheetName);
  
  const headers = getSheetHeaders(sheet);
  const nextId = generateNextAutoId(sheet, sheetName);
  
  payload.id = nextId;
  payload.timestamp = new Date().toISOString();
  
  const rowData = [];
  for (let i = 0; i < headers.length; i++) {
    const key = convertHeaderToKey(headers[i]);
    rowData.push(payload[key] !== undefined ? payload[key] : "");
  }
  
  sheet.appendRow(rowData);
  return payload;
}

function updateRecord(ss, sheetName, payload) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error("Sheet not found: " + sheetName);
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idIndex = headers.indexOf("ID");
  
  if (idIndex === -1) throw new Error("ID column not found in sheet: " + sheetName);
  
  let targetRowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][idIndex] === payload.id) {
      targetRowIndex = i + 1; // 1-indexed Sheet Row
      break;
    }
  }
  
  if (targetRowIndex === -1) throw new Error("Record ID not found: " + payload.id);
  
  payload.timestamp = new Date().toISOString();
  
  const range = sheet.getRange(targetRowIndex, 1, 1, headers.length);
  const rowValue = [];
  
  for (let i = 0; i < headers.length; i++) {
    const key = convertHeaderToKey(headers[i]);
    rowValue.push(payload[key] !== undefined ? payload[key] : data[targetRowIndex - 1][i]);
  }
  
  range.setValues([rowValue]);
  return payload;
}

function deleteRecord(ss, sheetName, id) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error("Sheet not found: " + sheetName);
  
  const data = sheet.getDataRange().getValues();
  const idIndex = data[0].indexOf("ID");
  
  if (idIndex === -1) throw new Error("ID column not found in sheet: " + sheetName);
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][idIndex] === id) {
      sheet.deleteRow(i + 1);
      return { id: id, deleted: true };
    }
  }
  throw new Error("Record ID not found for deletion: " + id);
}
`,

  AHSP_gs: `/**
 * Operations for AHSP and Material Sorting
 * File: AHSP.gs
 */

function autoSortMaterial(ss) {
  const sheet = ss.getSheetByName("DATABASE_MATERIAL");
  if (!sheet) return;
  
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  if (lastRow <= 1) return;
  
  const headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  const catIdx = headers.indexOf("Kategori") + 1;
  const subCatIdx = headers.indexOf("Sub Kategori") + 1;
  const nameIdx = headers.indexOf("Nama Material") + 1;
  
  const range = sheet.getRange(2, 1, lastRow - 1, lastColumn);
  
  const sortColumns = [];
  if (catIdx > 0) sortColumns.push({ column: catIdx, ascending: true });
  if (subCatIdx > 0) sortColumns.push({ column: subCatIdx, ascending: true });
  if (nameIdx > 0) sortColumns.push({ column: nameIdx, ascending: true });
  
  if (sortColumns.length > 0) {
    range.sort(sortColumns);
  }
}
`,

  Helper_gs: `/**
 * Shared Helper Functions
 * File: Helper.gs
 */

function readSheetData(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  
  const rawValues = sheet.getDataRange().getValues();
  const headers = rawValues[0];
  const formattedData = [];
  
  for (let i = 1; i < rawValues.length; i++) {
    const row = rawValues[i];
    const item = {};
    for (let j = 0; j < headers.length; j++) {
      const key = convertHeaderToKey(headers[j]);
      // Detect numbers vs strings, dates
      item[key] = row[j];
    }
    formattedData.push(item);
  }
  
  return formattedData;
}

function getSheetHeaders(sheet) {
  const range = sheet.getRange(1, 1, 1, sheet.getLastColumn());
  return range.getValues()[0];
}

function convertHeaderToKey(header) {
  // Convert spreadsheet column header (e.g. "Nama Material") to camel case or lowercase key ("namaMaterial")
  if (header === "ID") return "id";
  if (header === "Kategori") return "kategori";
  if (header === "Sub Kategori") return "subKategori";
  if (header === "Nama Material") return "namaMaterial";
  if (header === "Spesifikasi") return "spesifikasi";
  if (header === "Satuan") return "satuan";
  if (header === "Harga") return "harga";
  if (header === "Vendor") return "vendor";
  if (header === "Timestamp") return "timestamp";
  
  if (header === "Nama Upah") return "namaUpah";
  if (header === "Nama Alat") return "namaAlat";
  if (header === "Nama Pekerjaan") return "namaPekerjaan";
  if (header === "Jenis") return "jenis";
  if (header === "Volume") return "volume";
  if (header === "Harga Satuan") return "hargaSatuan";
  if (header === "Total") return "total";
  
  // Dynamic JSON parsing for compound items (like AHSP complex items lists)
  if (header === "Items") return "items";
  if (header === "Overhead") return "overheadPersen";
  
  // Default clean format
  return header.toString().toLowerCase().replace(/\\s+(.)/g, (match, group) => group.toUpperCase());
}

function generateNextAutoId(sheet, sheetName) {
  const lastRow = sheet.getLastRow();
  let prefix = "MAT-";
  if (sheetName === "DATABASE_UPAH") prefix = "UPH-";
  if (sheetName === "DATABASE_ALAT") prefix = "ALT-";
  if (sheetName === "AHSP") prefix = "AHS-";
  if (sheetName === "RAB") prefix = "RAB-";
  
  if (lastRow <= 1) {
    return prefix + "0001";
  }
  
  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  let maxNum = 0;
  
  for (let i = 0; i < values.length; i++) {
    const rawVal = values[i][0].toString();
    if (rawVal.startsWith(prefix)) {
      const numPart = parseInt(rawVal.substring(prefix.length), 10);
      if (!isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  }
  
  const nextNum = maxNum + 1;
  const paddedNum = ("0000" + nextNum).slice(-4);
  return prefix + paddedNum;
}
`
};
