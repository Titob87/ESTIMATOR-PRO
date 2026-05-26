/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Material, Upah, Alat, AHSP, RAB, ServiceConfig, ResolvedAHSP, ResolvedAHSPItem, Vendor } from "../types";
import {
  INITIAL_MATERIALS,
  INITIAL_UPAH,
  INITIAL_ALAT,
  INITIAL_AHSP,
  INITIAL_RAB,
  INITIAL_VENDORS
} from "../mockData";

const LS_CONFIG_KEY = "ahs_rab_service_config";
const LS_MATERIALS_KEY = "ahs_rab_materials";
const LS_UPAH_KEY = "ahs_rab_upah";
const LS_ALAT_KEY = "ahs_rab_alat";
const LS_AHSP_KEY = "ahs_rab_ahsp";
const LS_RAB_KEY = "ahs_rab_rab";
const LS_VENDORS_KEY = "ahs_rab_vendors";

// Helper to delay simulation
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Get service config
export function getServiceConfig(): ServiceConfig {
  const saved = localStorage.getItem(LS_CONFIG_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  return {
    appsScriptUrl: "",
    useLocalDatabase: true
  };
}

// Save service config
export function saveServiceConfig(config: ServiceConfig) {
  localStorage.setItem(LS_CONFIG_KEY, JSON.stringify(config));
}

// Ensure local storage has seed data if empty
export function initLocalStorageSeed() {
  if (!localStorage.getItem(LS_MATERIALS_KEY)) {
    localStorage.setItem(LS_MATERIALS_KEY, JSON.stringify(INITIAL_MATERIALS));
  }
  if (!localStorage.getItem(LS_UPAH_KEY)) {
    localStorage.setItem(LS_UPAH_KEY, JSON.stringify(INITIAL_UPAH));
  }
  if (!localStorage.getItem(LS_ALAT_KEY)) {
    localStorage.setItem(LS_ALAT_KEY, JSON.stringify(INITIAL_ALAT));
  }
  if (!localStorage.getItem(LS_AHSP_KEY)) {
    localStorage.setItem(LS_AHSP_KEY, JSON.stringify(INITIAL_AHSP));
  }
  if (!localStorage.getItem(LS_RAB_KEY)) {
    localStorage.setItem(LS_RAB_KEY, JSON.stringify(INITIAL_RAB));
  }
  if (!localStorage.getItem(LS_VENDORS_KEY)) {
    localStorage.setItem(LS_VENDORS_KEY, JSON.stringify(INITIAL_VENDORS));
  }
}


// --- Dynamic API Fetchers & Local Fallbacks ---

// 1. Fetch entire Database state
export async function fetchFullDatabase(): Promise<{
  materials: Material[];
  wages: Upah[];
  tools: Alat[];
  ahsp: AHSP[];
  rab: RAB[];
  vendors: Vendor[];
}> {
  const config = getServiceConfig();

  // If connected to a real Apps Script Web App
  if (!config.useLocalDatabase && config.appsScriptUrl) {
    try {
      const response = await fetch(`${config.appsScriptUrl}?action=get_all`, {
        method: "GET",
        mode: "cors"
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }
      const json = await response.json();
      if (json.status === "success") {
        return {
          materials: json.materials || [],
          wages: json.wages || [],
          tools: json.tools || [],
          ahsp: json.ahsp || [],
          rab: json.rab || [],
          vendors: json.vendors || []
        };
      } else {
        throw new Error(json.message || "Failed to fetch from sheet");
      }
    } catch (err: any) {
      console.warn("Apps Script API error, falling back to local database:", err);
      // Fall through to local storage but throw error if user strictly wants Apps Script
      throw new Error(`Koneksi Google Apps Script Gagal: ${err.message}. Pastikan Web App sudah dideploy sebagai 'Anyone' dan URL sudah benar.`);
    }
  }

  // Local Storage Execution
  await delay(350); // simulate realistic latency
  initLocalStorageSeed();
  return {
    materials: JSON.parse(localStorage.getItem(LS_MATERIALS_KEY) || "[]"),
    wages: JSON.parse(localStorage.getItem(LS_UPAH_KEY) || "[]"),
    tools: JSON.parse(localStorage.getItem(LS_ALAT_KEY) || "[]"),
    ahsp: JSON.parse(localStorage.getItem(LS_AHSP_KEY) || "[]"),
    rab: JSON.parse(localStorage.getItem(LS_RAB_KEY) || "[]"),
    vendors: JSON.parse(localStorage.getItem(LS_VENDORS_KEY) || "[]")
  };
}

// 2. Add / Post a Record
export async function saveRecord(
  sheetName: "DATABASE_MATERIAL" | "DATABASE_UPAH" | "DATABASE_ALAT" | "AHSP" | "RAB" | "DATABASE_VENDOR",
  payload: any
): Promise<any> {
  const config = getServiceConfig();

  if (!config.useLocalDatabase && config.appsScriptUrl) {
    try {
      const response = await fetch(config.appsScriptUrl, {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: "create",
          sheetName,
          payload
        })
      });
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      const json = await response.json();
      if (json.status === "success") {
        return json.data;
      } else {
        throw new Error(json.message || "Failed to write to GAS");
      }
    } catch (err: any) {
      throw new Error(`Gagal menyimpan ke Google Spreadsheet: ${err.message}`);
    }
  }

  // Local Storage Implementation
  await delay(250);
  initLocalStorageSeed();
  
  let key = "";
  let prefix = "";
  if (sheetName === "DATABASE_MATERIAL") { key = LS_MATERIALS_KEY; prefix = "MAT-"; }
  else if (sheetName === "DATABASE_UPAH") { key = LS_UPAH_KEY; prefix = "UPH-"; }
  else if (sheetName === "DATABASE_ALAT") { key = LS_ALAT_KEY; prefix = "ALT-"; }
  else if (sheetName === "AHSP") { key = LS_AHSP_KEY; prefix = "AHS-"; }
  else if (sheetName === "RAB") { key = LS_RAB_KEY; prefix = "RAB-"; }
  else if (sheetName === "DATABASE_VENDOR") { key = LS_VENDORS_KEY; prefix = "VND-"; }

  const list = JSON.parse(localStorage.getItem(key) || "[]");
  
  // Calculate next auto increment ID
  let maxNum = 0;
  list.forEach((item: any) => {
    if (item.id && item.id.startsWith(prefix)) {
      const numPart = parseInt(item.id.substring(prefix.length), 10);
      if (!isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  });

  const nextI = maxNum + 1;
  const padded = ("0000" + nextI).slice(-4);
  const newId = prefix + padded;

  const newItem = {
    ...payload,
    id: newId,
    timestamp: new Date().toISOString()
  };

  list.push(newItem);

  // Auto Sort if modifying Materials
  if (sheetName === "DATABASE_MATERIAL") {
    // Sort logic by Category, SubCategory, then Name
    list.sort((a: Material, b: Material) => {
      const catComp = a.kategori.localeCompare(b.kategori);
      if (catComp !== 0) return catComp;
      const subComp = a.subKategori.localeCompare(b.subKategori);
      if (subComp !== 0) return subComp;
      return a.namaMaterial.localeCompare(b.namaMaterial);
    });
  } else if (sheetName === "DATABASE_VENDOR") {
    list.sort((a: Vendor, b: Vendor) => a.namaVendor.localeCompare(b.namaVendor));
  }

  localStorage.setItem(key, JSON.stringify(list));
  return newItem;
}

// 3. Update Record
export async function updateRecord(
  sheetName: "DATABASE_MATERIAL" | "DATABASE_UPAH" | "DATABASE_ALAT" | "AHSP" | "RAB" | "DATABASE_VENDOR",
  payload: any
): Promise<any> {
  const config = getServiceConfig();

  if (!config.useLocalDatabase && config.appsScriptUrl) {
    try {
      const response = await fetch(config.appsScriptUrl, {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: "update",
          sheetName,
          payload
        })
      });
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      const json = await response.json();
      if (json.status === "success") {
        return json.data;
      } else {
        throw new Error(json.message || "Failed to update record on GAS");
      }
    } catch (err: any) {
      throw new Error(`Gagal mengupdate Google Spreadsheet: ${err.message}`);
    }
  }

  // Local Storage Implementation
  await delay(250);
  initLocalStorageSeed();

  let key = "";
  if (sheetName === "DATABASE_MATERIAL") key = LS_MATERIALS_KEY;
  else if (sheetName === "DATABASE_UPAH") key = LS_UPAH_KEY;
  else if (sheetName === "DATABASE_ALAT") key = LS_ALAT_KEY;
  else if (sheetName === "AHSP") key = LS_AHSP_KEY;
  else if (sheetName === "RAB") key = LS_RAB_KEY;
  else if (sheetName === "DATABASE_VENDOR") key = LS_VENDORS_KEY;

  const list = JSON.parse(localStorage.getItem(key) || "[]");
  const index = list.findIndex((x: any) => x.id === payload.id);

  if (index === -1) {
    throw new Error(`Data dengan ID ${payload.id} tidak ditemukan.`);
  }

  const updatedItem = {
    ...list[index],
    ...payload,
    timestamp: new Date().toISOString()
  };

  list[index] = updatedItem;

  // Auto Sort if modifying Materials
  if (sheetName === "DATABASE_MATERIAL") {
    list.sort((a: Material, b: Material) => {
      const catComp = a.kategori.localeCompare(b.kategori);
      if (catComp !== 0) return catComp;
      const subComp = a.subKategori.localeCompare(b.subKategori);
      if (subComp !== 0) return subComp;
      return a.namaMaterial.localeCompare(b.namaMaterial);
    });
  } else if (sheetName === "DATABASE_VENDOR") {
    list.sort((a: Vendor, b: Vendor) => a.namaVendor.localeCompare(b.namaVendor));
  }

  localStorage.setItem(key, JSON.stringify(list));
  return updatedItem;
}

// 4. Delete Record
export async function deleteRecord(
  sheetName: "DATABASE_MATERIAL" | "DATABASE_UPAH" | "DATABASE_ALAT" | "AHSP" | "RAB" | "DATABASE_VENDOR",
  id: string
): Promise<string> {
  const config = getServiceConfig();

  if (!config.useLocalDatabase && config.appsScriptUrl) {
    try {
      const response = await fetch(config.appsScriptUrl, {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: "delete",
          sheetName,
          payload: { id }
        })
      });
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      const json = await response.json();
      if (json.status === "success") {
        return id;
      } else {
        throw new Error(json.message || "Failed to delete record from GAS");
      }
    } catch (err: any) {
      throw new Error(`Gagal menghapus dari Google Spreadsheet: ${err.message}`);
    }
  }

  // Local Storage Implementation
  await delay(250);
  initLocalStorageSeed();

  let key = "";
  if (sheetName === "DATABASE_MATERIAL") key = LS_MATERIALS_KEY;
  else if (sheetName === "DATABASE_UPAH") key = LS_UPAH_KEY;
  else if (sheetName === "DATABASE_ALAT") key = LS_ALAT_KEY;
  else if (sheetName === "AHSP") key = LS_AHSP_KEY;
  else if (sheetName === "RAB") key = LS_RAB_KEY;
  else if (sheetName === "DATABASE_VENDOR") key = LS_VENDORS_KEY;

  const list = JSON.parse(localStorage.getItem(key) || "[]");
  const filtered = list.filter((x: any) => x.id !== id);

  if (list.length === filtered.length) {
    throw new Error(`Data dengan ID ${id} tidak ditemukan.`);
  }

  localStorage.setItem(key, JSON.stringify(filtered));
  return id;
}

// --- Formula Helper for AHSP Resolution ---

export function resolveAHSP(
  ahsp: AHSP,
  materials: Material[],
  wages: Upah[],
  tools: Alat[]
): ResolvedAHSP {
  const resolvedItems: ResolvedAHSPItem[] = [];
  let subtotalUpah = 0;
  let subtotalMaterial = 0;
  let subtotalAlat = 0;

  ahsp.items.forEach(item => {
    let nama = "";
    let satuan = "";
    let harga = 0;

    if (item.type === "material") {
      const match = materials.find(m => m.id === item.refId);
      if (match) {
        nama = match.namaMaterial;
        satuan = match.satuan;
        harga = match.harga;
        const jumlah = item.koefisien * harga;
        subtotalMaterial += jumlah;
        resolvedItems.push({
          type: "material",
          refId: item.refId,
          nama,
          satuan,
          harga,
          koefisien: item.koefisien,
          jumlah
        });
      }
    } else if (item.type === "upah") {
      const match = wages.find(w => w.id === item.refId);
      if (match) {
        nama = match.namaUpah;
        satuan = match.satuan;
        harga = match.harga;
        const jumlah = item.koefisien * harga;
        subtotalUpah += jumlah;
        resolvedItems.push({
          type: "upah",
          refId: item.refId,
          nama,
          satuan,
          harga,
          koefisien: item.koefisien,
          jumlah
        });
      }
    } else if (item.type === "alat") {
      const match = tools.find(t => t.id === item.refId);
      if (match) {
        nama = match.namaAlat;
        satuan = match.satuan;
        harga = match.harga;
        const jumlah = item.koefisien * harga;
        subtotalAlat += jumlah;
        resolvedItems.push({
          type: "alat",
          refId: item.refId,
          nama,
          satuan,
          harga,
          koefisien: item.koefisien,
          jumlah
        });
      }
    }
  });

  const totalSebelumOverhead = subtotalUpah + subtotalMaterial + subtotalAlat;
  const nilaiOverhead = totalSebelumOverhead * (ahsp.overheadPersen / 100);
  const hargaSatuanTotal = totalSebelumOverhead + nilaiOverhead;

  return {
    id: ahsp.id,
    namaPekerjaan: ahsp.namaPekerjaan,
    jenis: ahsp.jenis,
    satuan: ahsp.satuan,
    overheadPersen: ahsp.overheadPersen,
    items: resolvedItems,
    subtotalUpah,
    subtotalMaterial,
    subtotalAlat,
    totalSebelumOverhead,
    nilaiOverhead,
    hargaSatuanTotal,
    timestamp: ahsp.timestamp
  };
}
