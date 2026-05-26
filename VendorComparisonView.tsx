/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User Roles defined in requirements
export type UserRole = "Admin" | "QS" | "Purchasing";

export interface UserSession {
  username: string;
  role: UserRole;
  isLoggedIn: boolean;
}

// Material Database Item
export interface Material {
  id: string; // e.g. MAT-0001
  kategori: string;
  subKategori: string;
  namaMaterial: string;
  spesifikasi: string;
  satuan: string;
  harga: number;
  vendor: string;
  timestamp: string;
}

// Upah Column Database Item
export interface Upah {
  id: string; // e.g. UPH-0001
  namaUpah: string;
  satuan: string;
  harga: number;
  timestamp: string;
}

// Alat Database Item
export interface Alat {
  id: string; // e.g. ALT-0001
  kategori: string;
  namaAlat: string;
  spesifikasi: string;
  satuan: string;
  harga: number;
  vendor: string;
  timestamp: string;
}

// Item composite inside an AHSP Work breakdown
export interface AHSPItemRef {
  type: "material" | "upah" | "alat";
  refId: string; // references Material.id, Upah.id, or Alat.id
  koefisien: number;
}

// AHSP (Analisa Harga Satuan Pekerjaan)
export interface AHSP {
  id: string; // e.g. AHS-0001
  namaPekerjaan: string;
  jenis: string; // e.g. Pekerjaan Tanah, Pekerjaan Beton
  satuan: string; // e.g. m3, m2, m'
  overheadPersen: number; // e.g. 10 atau 15%
  items: AHSPItemRef[];
  timestamp: string;
}

// Detailed resolved AHSP item for calculation/display
export interface ResolvedAHSPItem {
  type: "material" | "upah" | "alat";
  refId: string;
  nama: string;
  satuan: string;
  harga: number;
  koefisien: number;
  jumlah: number; // koefisien * harga
}

// Resolved complete AHSP details
export interface ResolvedAHSP {
  id: string;
  namaPekerjaan: string;
  jenis: string;
  satuan: string;
  overheadPersen: number;
  items: ResolvedAHSPItem[];
  subtotalUpah: number;
  subtotalMaterial: number;
  subtotalAlat: number;
  totalSebelumOverhead: number;
  nilaiOverhead: number;
  hargaSatuanTotal: number;
  timestamp: string;
}

// RAB (Rencana Anggaran Biaya) - Project level calculations
export interface RAB {
  id: string; // e.g. RAB-0001
  namaPekerjaan: string; // custom work name or resolved AHSP name
  ahspId?: string; // option to link to an existing AHSP
  volume: number;
  satuan: string;
  hargaSatuan: number;
  total: number; // volume * hargaSatuan
  notes?: string; // optional site-specific remarks or justifications
  paguEstimasi?: number; // optional initial project estimation threshold for this item
  timestamp: string;
}

// Integration configuration
export interface ServiceConfig {
  appsScriptUrl: string; // user can provide their own deployed URL
  useLocalDatabase: boolean; // toggle to fall back to LocalStorage
}

// Vendor Database Item
export interface Vendor {
  id: string; // e.g. VND-0001
  namaVendor: string;
  noHp: string;
  alamat: string;
  email: string;
  kategori: string; // e.g. Bahan Semen, Besi, Pasir/Agregat, Kayu, Mesin, General
  status: "Aktif" | "Non-Aktif";
  timestamp: string;
}
