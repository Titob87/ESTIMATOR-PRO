/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Material, Upah, Alat, AHSP, RAB, Vendor } from "./types";

export const INITIAL_MATERIALS: Material[] = [
  {
    id: "MAT-0001",
    kategori: "Bahan Perekat",
    subKategori: "Semen Portland",
    namaMaterial: "Semen PCC 50kg",
    spesifikasi: "Semen Gresik / Tiga Roda",
    satuan: "zak",
    harga: 72000,
    vendor: "Depo Bangunan Selaras",
    timestamp: "2026-05-24T12:00:00Z"
  },
  {
    id: "MAT-0002",
    kategori: "Bahan Agregat",
    subKategori: "Pasir Beton",
    namaMaterial: "Pasir Pasang Lumajang",
    spesifikasi: "Grade A bebas lumpur",
    satuan: "m3",
    harga: 310000,
    vendor: "Cahaya Pasir Mandiri",
    timestamp: "2026-05-24T12:05:00Z"
  },
  {
    id: "MAT-0003",
    kategori: "Bahan Pasangan",
    subKategori: "Bata Merah",
    namaMaterial: "Bata Merah Press",
    spesifikasi: "Ukuran standard 20x10x5 cm",
    satuan: "bh",
    harga: 950,
    vendor: "PD. Sumber Makmur",
    timestamp: "2026-05-24T12:10:00Z"
  },
  {
    id: "MAT-0004",
    kategori: "Bahan Agregat",
    subKategori: "Kerikil / Split",
    namaMaterial: "Batu Pecah Split 2/3",
    spesifikasi: "Pecah Mesin (Crusher)",
    satuan: "m3",
    harga: 285000,
    vendor: "Cahaya Pasir Mandiri",
    timestamp: "2026-05-24T12:15:00Z"
  },
  {
    id: "MAT-0005",
    kategori: "Bahan Besi",
    subKategori: "Besi Beton",
    namaMaterial: "Besi Beton Polos D10",
    spesifikasi: "Panjang 12m SNI Kusuma",
    satuan: "btg",
    harga: 89000,
    vendor: "Toko Besi Baja Abadi",
    timestamp: "2026-05-24T12:20:00Z"
  },
  {
    id: "MAT-0006",
    kategori: "Bahan Besi",
    subKategori: "Kawat Beton",
    namaMaterial: "Kawat Bendrat",
    spesifikasi: "Kawat Ikat Beton Soft",
    satuan: "kg",
    harga: 21500,
    vendor: "Toko Besi Baja Abadi",
    timestamp: "2026-05-24T12:25:00Z"
  },
  {
    id: "MAT-0007",
    kategori: "Bahan Kayu",
    subKategori: "Kayu Bekisting",
    namaMaterial: "Kayu Meranti Usuk 4/6",
    spesifikasi: "Panjang 4m, Grade Konstruksi",
    satuan: "m3",
    harga: 3400000,
    vendor: "UD. Rimba Sejahtera",
    timestamp: "2026-05-24T12:30:00Z"
  },
  {
    id: "MAT-0008",
    kategori: "Bahan Kayu",
    subKategori: "Plywood",
    namaMaterial: "Plywood 9mm",
    spesifikasi: "Ukuran 122x244 cm Grade Semi",
    satuan: "lbr",
    harga: 115000,
    vendor: "UD. Rimba Sejahtera",
    timestamp: "2026-05-24T12:35:00Z"
  },
  {
    id: "MAT-0009",
    kategori: "Bahan finishing",
    subKategori: "Cat Tembok",
    namaMaterial: "Cat Dulux Weathershield 20L",
    spesifikasi: "Warna standard eksterior",
    satuan: "pail",
    harga: 1650000,
    vendor: "Warna Agung Retail",
    timestamp: "2026-05-24T12:40:00Z"
  },
  {
    id: "MAT-0010",
    kategori: "Bahan Perekat",
    subKategori: "Semen Portland",
    namaMaterial: "Semen PCC 50kg",
    spesifikasi: "Semen Gresik / Tiga Roda",
    satuan: "zak",
    harga: 74000,
    vendor: "PD. Sumber Makmur",
    timestamp: "2026-05-24T12:42:00Z"
  },
  {
    id: "MAT-0011",
    kategori: "Bahan Perekat",
    subKategori: "Semen Portland",
    namaMaterial: "Semen PCC 50kg",
    spesifikasi: "Semen Gresik / Tiga Roda",
    satuan: "zak",
    harga: 69500,
    vendor: "Cahaya Pasir Mandiri",
    timestamp: "2026-05-24T12:43:00Z"
  },
  {
    id: "MAT-0012",
    kategori: "Bahan Besi",
    subKategori: "Besi Beton",
    namaMaterial: "Besi Beton Polos D10",
    spesifikasi: "Panjang 12m SNI Kusuma",
    satuan: "btg",
    harga: 92000,
    vendor: "PD. Sumber Makmur",
    timestamp: "2026-05-24T12:44:00Z"
  },
  {
    id: "MAT-0013",
    kategori: "Bahan Besi",
    subKategori: "Besi Beton",
    namaMaterial: "Besi Beton Polos D10",
    spesifikasi: "Panjang 12m SNI Kusuma",
    satuan: "btg",
    harga: 87000,
    vendor: "Depo Bangunan Selaras",
    timestamp: "2026-05-24T12:45:00Z"
  },
  {
    id: "MAT-0014",
    kategori: "Bahan Kayu",
    subKategori: "Plywood",
    namaMaterial: "Plywood 9mm",
    spesifikasi: "Ukuran 122x244 cm Grade Semi",
    satuan: "lbr",
    harga: 118000,
    vendor: "Depo Bangunan Selaras",
    timestamp: "2026-05-24T12:46:00Z"
  },
  {
    id: "MAT-0015",
    kategori: "Bahan Kayu",
    subKategori: "Plywood",
    namaMaterial: "Plywood 9mm",
    spesifikasi: "Ukuran 122x244 cm Grade Semi",
    satuan: "lbr",
    harga: 112000,
    vendor: "PD. Sumber Makmur",
    timestamp: "2026-05-24T12:47:00Z"
  },
  {
    id: "MAT-0016",
    kategori: "Bahan Agregat",
    subKategori: "Pasir Beton",
    namaMaterial: "Pasir Pasang Lumajang",
    spesifikasi: "Grade A bebas lumpur",
    satuan: "m3",
    harga: 325000,
    vendor: "Depo Bangunan Selaras",
    timestamp: "2026-05-24T12:48:00Z"
  }
];

export const INITIAL_UPAH: Upah[] = [
  {
    id: "UPH-0001",
    namaUpah: "Pekerja Terampil",
    satuan: "hari",
    harga: 110000,
    timestamp: "2026-05-24T13:00:00Z"
  },
  {
    id: "UPH-0002",
    namaUpah: "Tukang Batu",
    satuan: "hari",
    harga: 135000,
    timestamp: "2026-05-24T13:05:00Z"
  },
  {
    id: "UPH-0003",
    namaUpah: "Tukang Kayu",
    satuan: "hari",
    harga: 135000,
    timestamp: "2026-05-24T13:10:00Z"
  },
  {
    id: "UPH-0004",
    namaUpah: "Tukang Besi",
    satuan: "hari",
    harga: 140000,
    timestamp: "2026-05-24T13:15:00Z"
  },
  {
    id: "UPH-0005",
    namaUpah: "Kepala Tukang",
    satuan: "hari",
    harga: 155000,
    timestamp: "2026-05-24T13:20:00Z"
  },
  {
    id: "UPH-0006",
    namaUpah: "Mandor Proyek",
    satuan: "hari",
    harga: 165000,
    timestamp: "2026-05-24T13:25:00Z"
  }
];

export const INITIAL_ALAT: Alat[] = [
  {
    id: "ALT-0001",
    kategori: "Alat Bantu Konstruksi",
    namaAlat: "Concrete Mixer (Molen)",
    spesifikasi: "Kapasitas 350 Liter, Engine Dongfeng 8 HP",
    satuan: "hari",
    harga: 350000,
    vendor: "CV. Heavy Equipment Indo",
    timestamp: "2026-05-24T14:00:00Z"
  },
  {
    id: "ALT-0002",
    kategori: "Alat Berat Excavation",
    namaAlat: "Excavator Mini PC 50",
    spesifikasi: "Bucket Capacity 0.15 m3, Operational Weight 4.5 Ton",
    satuan: "jam",
    harga: 220000,
    vendor: "PT. United Tractors Mandiri",
    timestamp: "2026-05-24T14:05:00Z"
  },
  {
    id: "ALT-0003",
    kategori: "Alat Pemadat Tanah",
    namaAlat: "Stamper Kodok (Vibratory Rammer)",
    spesifikasi: "Impact Force 10 kN, Petrol Engine Honda GX160",
    satuan: "hari",
    harga: 180000,
    vendor: "CV. Sarana Teknik Utama",
    timestamp: "2026-05-24T14:10:00Z"
  },
  {
    id: "ALT-0004",
    kategori: "Alat Penyedia Daya / Power",
    namaAlat: "Genset 5 KVA",
    spesifikasi: "Rated Output 5 kVA, Silent Type, Fuel Gasoline",
    satuan: "hari",
    harga: 150000,
    vendor: "CV. Sarana Teknik Utama",
    timestamp: "2026-05-24T14:15:00Z"
  }
];

export const INITIAL_AHSP: AHSP[] = [
  {
    id: "AHS-0001",
    namaPekerjaan: "1 m2 Pasangan Dinding Bata Merah tebal 1/2 bata, Campuran 1SP:4PP",
    jenis: "Pekerjaan Pasangan",
    satuan: "m2",
    overheadPersen: 10,
    items: [
      { type: "material", refId: "MAT-0003", koefisien: 70 },       // Bata Merah
      { type: "material", refId: "MAT-0001", koefisien: 0.23 },      // Semen (11.5 kg / 50kg = 0.23 zak)
      { type: "material", refId: "MAT-0002", koefisien: 0.043 },     // Pasir Pasang
      { type: "upah", refId: "UPH-0001", koefisien: 0.3 },           // Pekerja
      { type: "upah", refId: "UPH-0002", koefisien: 0.1 },           // Tukang Batu
      { type: "upah", refId: "UPH-0005", koefisien: 0.01 },          // Kepala Tukang
      { type: "upah", refId: "UPH-0006", koefisien: 0.015 }          // Mandor
    ],
    timestamp: "2026-05-24T15:00:00Z"
  },
  {
    id: "AHS-0002",
    namaPekerjaan: "1 m3 Galian Tanah Biasa Kedalaman s.d. 1 meter",
    jenis: "Pekerjaan Tanah",
    satuan: "m3",
    overheadPersen: 10,
    items: [
      { type: "upah", refId: "UPH-0001", koefisien: 0.75 },          // Pekerja
      { type: "upah", refId: "UPH-0006", koefisien: 0.025 }          // Mandor
    ],
    timestamp: "2026-05-24T15:10:00Z"
  },
  {
    id: "AHS-0003",
    namaPekerjaan: "1 m3 Beton Mutu f'c = 19.3 MPa (K-225) manual, slump 12cm",
    jenis: "Pekerjaan Beton",
    satuan: "m3",
    overheadPersen: 10,
    items: [
      { type: "material", refId: "MAT-0001", koefisien: 7.42 },      // Semen (371 kg = 7.42 zak)
      { type: "material", refId: "MAT-0002", koefisien: 0.5 },       // Pasir Beton 0.5 m3
      { type: "material", refId: "MAT-0004", koefisien: 0.74 },      // Split 0.74 m3
      { type: "upah", refId: "UPH-0001", koefisien: 1.65 },          // Pekerja
      { type: "upah", refId: "UPH-0002", koefisien: 0.275 },         // Tukang Batu
      { type: "upah", refId: "UPH-0005", koefisien: 0.028 },         // Kepala Tukang
      { type: "upah", refId: "UPH-0006", koefisien: 0.083 },         // Mandor
      { type: "alat", refId: "ALT-0001", koefisien: 0.15 }           // Molen Mixer
    ],
    timestamp: "2026-05-24T15:20:00Z"
  }
];

export const INITIAL_RAB: RAB[] = [
  {
    id: "RAB-0001",
    namaPekerjaan: "Pekerjaan Galian Tanah Fondasi Utama",
    ahspId: "AHS-0002",
    volume: 45,
    satuan: "m3",
    hargaSatuan: 95562, // Calculated based on AHS-0002
    total: 4300290,
    paguEstimasi: 4000000,
    timestamp: "2026-05-24T16:00:00Z"
  },
  {
    id: "RAB-0002",
    namaPekerjaan: "Pekerjaan Dinding Pasangan Bata Merah Area Dalam",
    ahspId: "AHS-0001",
    volume: 180,
    satuan: "m2",
    hargaSatuan: 111160,
    total: 20008800,
    paguEstimasi: 22000000,
    timestamp: "2026-05-24T16:05:00Z"
  },
  {
    id: "RAB-0003",
    namaPekerjaan: "Pekerjaan Struktur Kolom & Sloof Beton K-225",
    ahspId: "AHS-0003",
    volume: 12,
    satuan: "m3",
    hargaSatuan: 1184135,
    total: 14209620,
    paguEstimasi: 13500000,
    timestamp: "2026-05-24T16:10:00Z"
  }
];

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: "VND-0001",
    namaVendor: "Depo Bangunan Selaras",
    noHp: "0812-3456-7890",
    alamat: "Jl. Raya Industri No. 45, Jakarta Barat",
    email: "sales@selarasdepo.com",
    kategori: "Bahan Perekat / Semen",
    status: "Aktif",
    timestamp: "2026-05-24T12:00:00Z"
  },
  {
    id: "VND-0002",
    namaVendor: "Cahaya Pasir Mandiri",
    noHp: "0819-8765-4321",
    alamat: "Kawasan Quarry Lumajang KM 4, Lumajang, Jawa Timur",
    email: "cahayapasir.lumajang@gmail.com",
    kategori: "Pasir dan Agregat",
    status: "Aktif",
    timestamp: "2026-05-24T12:00:00Z"
  },
  {
    id: "VND-0003",
    namaVendor: "PD. Sumber Makmur",
    noHp: "0855-2233-4455",
    alamat: "Jl. Cileungsi-Cianjur No. 12, Jawa Barat",
    email: "sumbermakmur_bata@yahoo.co.id",
    kategori: "Bata dan Material Pasangan",
    status: "Aktif",
    timestamp: "2026-05-24T12:00:00Z"
  },
  {
    id: "VND-0004",
    namaVendor: "Toko Besi Baja Abadi",
    noHp: "0811-9988-7766",
    alamat: "Kawasan Pergudangan Margomulyo Indah Blok C-5, Surabaya",
    email: "marketing@bajaabadi.co.id",
    kategori: "Besi, Baja, dan Kawat",
    status: "Aktif",
    timestamp: "2026-05-24T12:00:00Z"
  },
  {
    id: "VND-0005",
    namaVendor: "UD. Rimba Sejahtera",
    noHp: "0877-6655-4433",
    alamat: "Lingkar Timur KM 8, Pasuruan, Jawa Timur",
    email: "ud.rimbasejahtera@woodmail.id",
    kategori: "Kayu, Bekisting, dan Plywood",
    status: "Aktif",
    timestamp: "2026-05-24T12:00:00Z"
  },
  {
    id: "VND-0006",
    namaVendor: "Warna Agung Retail",
    noHp: "0812-5555-4422",
    alamat: "Jl. Gajah Mada No. 102, Jakarta Pusat",
    email: "info@warnaagungpaint.com",
    kategori: "Cat, Finishing, dan Sanitair",
    status: "Aktif",
    timestamp: "2026-05-24T12:00:00Z"
  }
];

