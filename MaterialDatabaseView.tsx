/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Material, Upah, Alat, AHSP, ResolvedAHSP, AHSPItemRef, UserRole } from "../types";
import { resolveAHSP } from "../services/apiService";
import {
  Layers,
  Calculator,
  Plus,
  Trash2,
  ListPlus,
  Save,
  Search,
  Eye,
  Percent,
  HardHat,
  Wrench,
  Activity,
  ChevronDown,
  Info,
  Building,
  RotateCcw,
  FileSpreadsheet,
  Pencil
} from "lucide-react";

interface AHSPAutomationViewProps {
  materials: Material[];
  wages: Upah[];
  tools: Alat[];
  ahspList: AHSP[];
  resolvedAhspList: ResolvedAHSP[];
  role: UserRole;
  onAddAHSP: (ahsp: Omit<AHSP, "id" | "timestamp">) => Promise<any>;
  onUpdateAHSP: (ahsp: AHSP) => Promise<any>;
  onDeleteAHSP: (id: string) => Promise<any>;
  triggerToast: (msg: string, type: "success" | "error" | "info") => void;
  requestDeleteConfirm: (itemName: string, message: string, onConfirm: () => void) => void;
}

export default function AHSPAutomationView({
  materials,
  wages,
  tools,
  ahspList,
  resolvedAhspList,
  role,
  onAddAHSP,
  onUpdateAHSP,
  onDeleteAHSP,
  triggerToast,
  requestDeleteConfirm
}: AHSPAutomationViewProps) {
  // AHSP Builder States
  const [editingAhspId, setEditingAhspId] = useState<string | null>(null);
  const [workName, setWorkName] = useState("");
  const [workCategory, setWorkCategory] = useState("Pekerjaan Beton");
  const [workUnit, setWorkUnit] = useState("m3");
  const [overheadPercent, setOverheadPercent] = useState<number>(10);

  // Selected Items in construction list
  const [builderItems, setBuilderItems] = useState<AHSPItemRef[]>([]);

  // Item form inside builder
  const [selectedType, setSelectedType] = useState<"material" | "upah" | "alat">("material");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [itemCoefficient, setItemCoefficient] = useState<number>(1);

  // Searches in builder dropdown choice
  const [dropdownSearch, setDropdownSearch] = useState("");

  // History/Tables list search
  const [historySearch, setHistorySearch] = useState("");
  const [selectedHistoryAhsp, setSelectedHistoryAhsp] = useState<ResolvedAHSP | null>(null);

  // Roles permission check
  const isQSOrAdmin = useMemo(() => {
    return role === "QS" || role === "Admin";
  }, [role]);

  // Dropdown list matching the selected item type
  const selectableItems = useMemo(() => {
    const term = dropdownSearch.toLowerCase().trim();
    
    if (selectedType === "material") {
      let list = materials;
      if (term) {
        list = list.filter(m =>
          m.namaMaterial.toLowerCase().includes(term) ||
          m.kategori.toLowerCase().includes(term)
        );
      }
      return list.map(m => ({
        id: m.id,
        label: `[MAT] ${m.namaMaterial} (${m.satuan}) - Rp ${m.harga.toLocaleString("id-ID")}`,
        harga: m.harga,
        satuan: m.satuan,
        nama: m.namaMaterial
      }));
    } else if (selectedType === "upah") {
      let list = wages;
      if (term) {
        list = list.filter(w => w.namaUpah.toLowerCase().includes(term));
      }
      return list.map(w => ({
        id: w.id,
        label: `[UPH] ${w.namaUpah} (${w.satuan}) - Rp ${w.harga.toLocaleString("id-ID")}`,
        harga: w.harga,
        satuan: w.satuan,
        nama: w.namaUpah
      }));
    } else {
      let list = tools;
      if (term) {
        list = list.filter(t => t.namaAlat.toLowerCase().includes(term));
      }
      return list.map(t => ({
        id: t.id,
        label: `[ALT] ${t.namaAlat} (${t.satuan}) - Rp ${t.harga.toLocaleString("id-ID")}`,
        harga: t.harga,
        satuan: t.satuan,
        nama: t.namaAlat
      }));
    }
  }, [selectedType, materials, wages, tools, dropdownSearch]);

  // Default select first item if changed or on startup
  React.useEffect(() => {
    if (selectableItems.length > 0) {
      setSelectedItemId(selectableItems[0].id);
    } else {
      setSelectedItemId("");
    }
  }, [selectedType, dropdownSearch]);

  // Push items into current building workspace
  const handleAddItemToBuilder = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItemId) {
      triggerToast("Pilih item terlebih dahulu dari dropdown database.", "error");
      return;
    }

    if (itemCoefficient <= 0) {
      triggerToast("Koefisien harus lebih besar dari 0.", "error");
      return;
    }

    // Check duplicate
    const exists = builderItems.some(x => x.refId === selectedItemId && x.type === selectedType);
    if (exists) {
      triggerToast("Item tersebut sudah dimasukkan. Silakan sesuaikan koefisien di tabel.", "info");
      return;
    }

    const newItem: AHSPItemRef = {
      type: selectedType,
      refId: selectedItemId,
      koefisien: Number(itemCoefficient)
    };

    setBuilderItems(prev => [...prev, newItem]);
    setItemCoefficient(1);
    setDropdownSearch("");
    triggerToast("Item berhasil ditambahkan ke formulasi.", "success");
  };

  // Remove item from building workspace
  const handleRemoveBuilderItem = (refId: string) => {
    setBuilderItems(prev => prev.filter(x => x.refId !== refId));
  };

  // Live Calculation state for active forming AHSP
  const liveCalculation = useMemo(() => {
    const tempAHSP: AHSP = {
      id: "TEMP",
      namaPekerjaan: workName || "Formulasi Baru",
      jenis: workCategory,
      satuan: workUnit,
      overheadPersen: overheadPercent,
      items: builderItems,
      timestamp: ""
    };

    return resolveAHSP(tempAHSP, materials, wages, tools);
  }, [workName, workCategory, workUnit, overheadPercent, builderItems, materials, wages, tools]);

  // Clear/Reset entire builder workspace
  const handleResetBuilder = () => {
    setWorkName("");
    setWorkCategory("Pekerjaan Beton");
    setWorkUnit("m3");
    setOverheadPercent(10);
    setBuilderItems([]);
    setEditingAhspId(null);
    triggerToast("Formulir AHSP berhasil di-reset.", "info");
  };

  // Load AHSP to edit
  const handleLoadEditAHSP = (ahs: ResolvedAHSP) => {
    setEditingAhspId(ahs.id);
    setWorkName(ahs.namaPekerjaan);
    setWorkCategory(ahs.jenis);
    setWorkUnit(ahs.satuan);
    setOverheadPercent(ahs.overheadPersen);
    
    // Map items correctly
    const mappedItems: AHSPItemRef[] = ahs.items.map(it => ({
      type: it.type,
      refId: it.refId,
      koefisien: it.koefisien
    }));
    setBuilderItems(mappedItems);
    
    triggerToast(`Analisa "${ahs.namaPekerjaan}" (${ahs.id}) berhasil dimuat untuk diedit!`, "success");
    
    // Scroll to the builder workspace
    const element = document.getElementById("ahsp-workspace");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Save or update the constructed AHSP to persistent database
  const handleSaveAHSP = async () => {
    if (!isQSOrAdmin) {
      triggerToast("Akses Terbatas: Hanya role QS atau Admin yang dapat merancang AHSP.", "error");
      return;
    }

    if (!workName.trim()) {
      triggerToast("Nama analisis pekerjaan tidak boleh kosong.", "error");
      return;
    }

    if (builderItems.length === 0) {
      triggerToast("Peringatan: AHSP harus tersusun atas sedikitnya 1 item database (Material/Upah/Alat).", "error");
      return;
    }

    try {
      if (editingAhspId) {
        const payload: AHSP = {
          id: editingAhspId,
          namaPekerjaan: workName,
          jenis: workCategory,
          satuan: workUnit,
          overheadPersen: Number(overheadPercent),
          items: builderItems,
          timestamp: new Date().toISOString()
        };
        await onUpdateAHSP(payload);
        triggerToast(`Analisis AHSP "${workName}" (${editingAhspId}) berhasil diperbarui!`, "success");
      } else {
        const payload = {
          namaPekerjaan: workName,
          jenis: workCategory,
          satuan: workUnit,
          overheadPersen: Number(overheadPercent),
          items: builderItems
        };
        await onAddAHSP(payload);
        triggerToast(`Analisis AHSP "${workName}" berhasil disimpan ke sistem!`, "success");
      }
      handleResetBuilder();
    } catch (err: any) {
      triggerToast(`Gagal menyimpan AHSP: ${err.message}`, "error");
    }
  };

  // Delete an existing AHSP from database
  const handleDeleteAHSP = async (id: string, name: string) => {
    if (!isQSOrAdmin) {
      triggerToast("Otoritas Dibatasi: Anda tidak diperbolehkan menghapus AHSP.", "error");
      return;
    }

    requestDeleteConfirm(
      name,
      `Tindakan ini menghapus Analisa Harga Satuan Pekerjaan (AHSP) dari sistem database. Item RAB yang merujuk pada analisis ini mungkin tidak dapat meregenerasi rincian biaya secara otomatis.`,
      async () => {
        try {
          await onDeleteAHSP(id);
          if (selectedHistoryAhsp?.id === id) {
            setSelectedHistoryAhsp(null);
          }
          triggerToast("AHSP berhasil dihapus.", "info");
        } catch (err: any) {
          triggerToast(`Gagal menghapus AHSP: ${err.message}`, "error");
        }
      }
    );
  };

  // Real-time Filtering inside AHSP list
  const filteredAhspList = useMemo(() => {
    const term = historySearch.toLowerCase().trim();
    if (!term) return resolvedAhspList;
    return resolvedAhspList.filter(ahs =>
      ahs.id.toLowerCase().includes(term) ||
      ahs.namaPekerjaan.toLowerCase().includes(term) ||
      ahs.jenis.toLowerCase().includes(term)
    );
  }, [resolvedAhspList, historySearch]);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="space-y-6">
      {/* Visual Role Warning if not QS or Admin */}
      {!isQSOrAdmin && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-rose-800 text-xs flex gap-3 shadow-xs">
          <Info className="w-5 h-5 text-rose-600 shrink-0" />
          <div>
            <p className="font-bold">Akses Penulisan Dibatasi: Role Anda saat ini adalah {role}</p>
            <p className="mt-0.5">Sesuai aturan sistem konstruksi, perancang Analisis Harga Satuan Pekerjaan (AHSP) didelegasikan eksklusif kepada **QS (Quantity Surveyor)** atau **Admin**. Anda hanya dapat melihat data rujukan.</p>
          </div>
        </div>
      )}

      {/* Main Grid: Left Column (Builder Form) & Right Column (Calculations / History) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="ahsp-workspace">
        
        {/* LEFT COLUMN: Workspace Builder (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl shadow-xs border border-slate-100 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-indigo-600 animate-pulse" />
                {editingAhspId ? `Koreksi Formulasi ${editingAhspId}` : "Perancangan Formulasi AHSP Baru"}
              </h2>
              <p className="text-xs text-slate-400">
                {editingAhspId ? "Ubah komposisi rincian koefisien bahan, upah kerja, dan biaya penyewaan alat" : "Susun takaran koefisien material, tenaga kerja, dan peralatan lapangan"}
              </p>
              {editingAhspId && (
                <div className="mt-1.5 flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg px-2.5 py-1 text-[10px] w-fit font-bold animate-fade-in">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                  MODE EDIT AKTIF: {editingAhspId}
                </div>
              )}
            </div>
            <button
              onClick={handleResetBuilder}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] uppercase font-bold tracking-wider text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear All
            </button>
          </div>

          {/* Form bagian atas: Deskripsi Pekerjaan */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-6">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nama Pekerjaan (Aktivitas Proyek) *</label>
              <input
                type="text"
                value={workName}
                disabled={!isQSOrAdmin}
                onChange={(e) => setWorkName(e.target.value)}
                placeholder="e.g. 1 m3 Galian Tanah / 1 m2 Plesteran Beton"
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Jenis Sektor *</label>
              <select
                value={workCategory}
                disabled={!isQSOrAdmin}
                onChange={(e) => setWorkCategory(e.target.value)}
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
              >
                <option value="Pekerjaan Tanah">Pekerjaan Tanah</option>
                <option value="Pekerjaan Pondasi">Pekerjaan Pondasi</option>
                <option value="Pekerjaan Beton">Pekerjaan Beton</option>
                <option value="Pekerjaan Pasangan">Pekerjaan Pasangan</option>
                <option value="Pekerjaan Atap">Pekerjaan Atap</option>
                <option value="Pekerjaan Finishing">Pekerjaan Finishing</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Satuan Hasil *</label>
              <input
                type="text"
                value={workUnit}
                disabled={!isQSOrAdmin}
                onChange={(e) => setWorkUnit(e.target.value)}
                placeholder="e.g. m3, m2, m', kg"
                className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
              />
            </div>
          </div>

          {/* Bagian Input Item (Material, Upah, Alat) */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-3">
              <ListPlus className="w-4 h-4 text-emerald-600" />
              Masukkan Item Database ke Formulasi
            </h3>

            <form onSubmit={handleAddItemToBuilder} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              {/* Type Switcher */}
              <div className="sm:col-span-3">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Sub-Database</label>
                <select
                  value={selectedType}
                  disabled={!isQSOrAdmin}
                  onChange={(e) => {
                    setSelectedType(e.target.value as any);
                    setDropdownSearch("");
                  }}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="material">Material Bahan</option>
                  <option value="upah">Tarif Upah</option>
                  <option value="alat">Tarif Sewa Alat</option>
                </select>
              </div>

              {/* Autocomplete Finder Dropdown */}
              <div className="sm:col-span-5 relative">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Pilih Item {selectedType}</label>
                <input
                  type="text"
                  value={dropdownSearch}
                  disabled={!isQSOrAdmin}
                  onChange={(e) => setDropdownSearch(e.target.value)}
                  placeholder="Ketik untuk memfilter database..."
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />

                <select
                  value={selectedItemId}
                  disabled={!isQSOrAdmin}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white mt-1 max-h-32 focus:outline-none"
                >
                  {selectableItems.length === 0 ? (
                    <option value="">Database Kosong/Tidak Cocok</option>
                  ) : (
                    selectableItems.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Coefficient input */}
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Koefisien SNI</label>
                <input
                  type="number"
                  step="any"
                  value={itemCoefficient || ""}
                  disabled={!isQSOrAdmin}
                  onChange={(e) => setItemCoefficient(Number(e.target.value))}
                  placeholder="e.g. 0.75"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                />
              </div>

              {/* Add trigger */}
              <div className="sm:col-span-2 text-right">
                <button
                  type="submit"
                  disabled={!isQSOrAdmin}
                  className="w-full flex items-center justify-center gap-1 px-3 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition-colors rounded-lg shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Masukkan
                </button>
              </div>
            </form>
          </div>

          {/* Builder active items breakdown table */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-700">Tabel Rincian Bahan, Tenaga, & Alat Lapangan</h3>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-semibold">
                {builderItems.length} unsur terpilih
              </span>
            </div>

            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-100">
                    <th className="px-4 py-2.5">Klasifikasi</th>
                    <th className="px-4 py-2.5">Deskripsi Unsur</th>
                    <th className="px-4 py-2.5 text-center">Unit</th>
                    <th className="px-4 py-2.5 text-right">Koefisien</th>
                    <th className="px-4 py-2.5 text-right">Tarif Dasar</th>
                    <th className="px-4 py-2.5 text-right">Jumlah (Rp)</th>
                    {isQSOrAdmin && <th className="px-4 py-2.5 text-center">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {liveCalculation.items.map((it) => (
                    <tr key={it.refId} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                          it.type === "material"
                            ? "bg-sky-50 text-sky-700"
                            : it.type === "upah"
                            ? "bg-purple-50 text-purple-700"
                            : "bg-amber-50 text-amber-700"
                        }`}>
                          {it.type}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        {it.nama}
                        <span className="text-[10px] text-slate-400 block font-mono">{it.refId}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center text-slate-500">{it.satuan}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-800 font-bold">{it.koefisien}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-500">{formatRupiah(it.harga)}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate-900 font-bold">{formatRupiah(it.jumlah)}</td>
                      {isQSOrAdmin && (
                        <td className="px-4 py-2.5 text-center">
                          <button
                            onClick={() => handleRemoveBuilderItem(it.refId)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus baris unsur"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}

                  {builderItems.length === 0 && (
                    <tr>
                      <td colSpan={isQSOrAdmin ? 7 : 6} className="px-4 py-12 text-center text-slate-400 bg-slate-50/20">
                        <Calculator className="w-7 h-7 mx-auto text-slate-300 mb-1" />
                        <p className="text-xs font-semibold">Workspace Formulasi Masih Kosong</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Sejauh ini chưa ada material, tenaga kerja, maupun alat yang dimasukkan.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Calculation Output & History list (5 Cols) */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          
          {/* Section 1: Live Calculations Dashboard */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                Live Subtotal Kalkulator
              </span>
              <h3 className="text-lg font-bold mt-2 font-mono truncate">{workName || "Analisis Tanpa Nama"}</h3>
              <p className="text-[11px] text-slate-400">{workCategory} &bull; Output / {workUnit}</p>
            </div>

            {/* Calculations Panel */}
            <div className="my-6 space-y-2.5 text-xs font-sans">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal Material Pekerjaan:</span>
                <span className="font-mono">{formatRupiah(liveCalculation.subtotalMaterial)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Subtotal Upah Lapangan:</span>
                <span className="font-mono">{formatRupiah(liveCalculation.subtotalUpah)}</span>
              </div>
              <div className="flex justify-between text-slate-300 border-b border-slate-800 pb-2">
                <span>Subtotal Sewa Alat Bantu:</span>
                <span className="font-mono">{formatRupiah(liveCalculation.subtotalAlat)}</span>
              </div>
              <div className="flex justify-between text-slate-400 my-1 font-bold">
                <span>Total Murni Sebelum Overhead:</span>
                <span className="font-mono text-slate-300">{formatRupiah(liveCalculation.totalSebelumOverhead)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300 gap-2">
                <span className="flex items-center gap-1 font-semibold">
                  Overhead Kontraktor / Keuntungan:
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-slate-800 border border-slate-700 rounded-md px-1.5 py-0.5">
                    <input
                      type="number"
                      value={overheadPercent}
                      disabled={!isQSOrAdmin}
                      onChange={(e) => setOverheadPercent(Math.max(0, Number(e.target.value)))}
                      className="w-10 bg-transparent text-center font-mono font-bold font-sans text-[11px] focus:outline-none"
                    />
                    <Percent className="w-3 h-3 text-slate-400" />
                  </div>
                  <span className="font-mono text-slate-400">({formatRupiah(liveCalculation.nilaiOverhead)})</span>
                </div>
              </div>
            </div>

            {/* GRAND TOTAL ROW */}
            <div className="p-4 bg-indigo-950 border border-indigo-900 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Harga Satuan Pekerjaan (AHS)</p>
                <p className="text-xl font-black font-mono text-indigo-300">{formatRupiah(liveCalculation.hargaSatuanTotal)}</p>
              </div>
              <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2 py-1 rounded font-bold">
                per {workUnit}
              </span>
            </div>

            {/* Save AHSP button action */}
            {isQSOrAdmin ? (
              <div className="flex flex-col gap-2 mt-4">
                <button
                  onClick={handleSaveAHSP}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.01] transition-all py-3 rounded-xl font-bold text-xs cursor-pointer shadow-lg hover:shadow-indigo-600/30"
                >
                  <Save className="w-4 h-4" /> {editingAhspId ? `Perbarui & Simpan Analisa` : "Simpan Analisa (AHSP) ke Cloud Database"}
                </button>
                {editingAhspId && (
                  <button
                    onClick={handleResetBuilder}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700/80 transition-colors border border-slate-700 rounded-xl text-slate-300 font-semibold text-xs cursor-pointer"
                  >
                    Batal Edit (Buat Baru)
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 p-3 rounded-xl bg-slate-800 text-slate-400 text-center text-[10px] font-sans border border-slate-700/50">
                Beralihlah ke role Quantity Surveyor (QS) untuk menyimpan rancangan AHSP ini.
              </div>
            )}
          </div>

          {/* Section 2: Historic compiled AHSPs (Active system database list) */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 space-y-4 flex-1">
            <div className="flex justify-between items-center pb-2">
              <div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-white">Database AHSP SNI Aktif</h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500">Total {resolvedAhspList.length} item formulasi tersimpan</p>
              </div>
              <Activity className="w-4 h-4 text-slate-400" />
            </div>

            {/* Small finder */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Cari analisis pekerjaan..."
                className="w-full pl-8 pr-4 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-100 rounded-lg text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* AHSP Scroll list */}
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {filteredAhspList.map(ahs => (
                <div
                  key={ahs.id}
                  className={`p-3 rounded-xl border transition-all cursor-pointer text-xs flex justify-between items-center ${
                    selectedHistoryAhsp?.id === ahs.id
                      ? "bg-slate-50 dark:bg-slate-800 border-indigo-500 shadow-3xs"
                      : "bg-white dark:bg-slate-900/45 border-slate-100 dark:border-slate-800 hover:border-slate-205 dark:hover:border-slate-700"
                  }`}
                  onClick={() => setSelectedHistoryAhsp(ahs)}
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-indigo-700 dark:text-indigo-400 text-[10px] font-mono leading-none mb-1">{ahs.id}</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-100 truncate leading-tight">{ahs.namaPekerjaan}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span className="px-1.5 rounded bg-purple-50 dark:bg-purple-955/30 text-purple-700 dark:text-purple-400 font-semibold text-[9px] uppercase">{ahs.jenis}</span>
                      &bull; {ahs.items.length} unsur &bull; Jual per {ahs.satuan}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-bold text-indigo-600">{formatRupiah(ahs.hargaSatuanTotal)}</span>
                    {isQSOrAdmin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLoadEditAHSP(ahs);
                        }}
                        className="p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded cursor-pointer"
                        title="Edit analisa"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAHSP(ahs.id, ahs.namaPekerjaan);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                      title="Hapus analisis"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {filteredAhspList.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-400 bg-slate-50 rounded-xl">
                  Tidak ada data AHSP
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* DETAILED AHSP PREVIEW POPUP / DRAWER */}
      {selectedHistoryAhsp && (
        <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800 p-6 rounded-2xl space-y-4" id="ahsp-detail-print">
          <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-305 text-[9px] py-0.5 px-2 rounded-md font-bold uppercase font-mono mr-2">
                Format Cetak SNI
              </span>
              <span className="text-xs font-mono font-bold text-slate-500">ID ANALISIS: {selectedHistoryAhsp.id}</span>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1">{selectedHistoryAhsp.namaPekerjaan}</h3>
              <p className="text-xs text-slate-505 dark:text-slate-400">Klasifikasi Sektor: {selectedHistoryAhsp.jenis} &bull; Output: 1 {selectedHistoryAhsp.satuan}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
              >
                Cetak Analisa
              </button>
              <button
                onClick={() => setSelectedHistoryAhsp(null)}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700"
              >
                Tutup Review
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/70 text-[10px] uppercase font-bold text-slate-600 border-b border-slate-200">
                  <th className="px-5 py-3">No</th>
                  <th className="px-5 py-3">Komponen Bahan / Tenaga / Alat</th>
                  <th className="px-5 py-3 text-center">Satuan</th>
                  <th className="px-5 py-3 text-right">Koefisien</th>
                  <th className="px-5 py-3 text-right">Harga Satuan (Rp)</th>
                  <th className="px-5 py-3 text-right">Sub-Jumlah (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {/* 1. Wages / Tenaga Kerja */}
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-2 font-bold font-mono">A.</td>
                  <td colSpan={5} className="px-5 py-2 font-bold uppercase text-[10px] text-slate-500 tracking-wider">Tenaga Kerja</td>
                </tr>
                {selectedHistoryAhsp.items.filter(x => x.type === "upah").map((it, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/20">
                    <td className="px-5 py-2 text-slate-400 text-center">{idx + 1}</td>
                    <td className="px-5 py-2 text-slate-700 font-semibold">{it.nama}</td>
                    <td className="px-5 py-2 text-slate-500 text-center">{it.satuan}</td>
                    <td className="px-5 py-2 text-right font-mono font-medium">{it.koefisien.toFixed(4)}</td>
                    <td className="px-5 py-2 text-right font-mono text-slate-500">{formatRupiah(it.harga)}</td>
                    <td className="px-5 py-2 text-right font-mono font-bold text-slate-800">{formatRupiah(it.jumlah)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={5} className="px-5 py-2 text-right font-bold text-[10px] uppercase bg-slate-50/20 text-slate-500">Jumlah Tenaga Kerja (A)</td>
                  <td className="px-5 py-2 text-right font-mono font-extrabold text-slate-800 bg-slate-50/20">{formatRupiah(selectedHistoryAhsp.subtotalUpah)}</td>
                </tr>

                {/* 2. Materials / Bahan Baku */}
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-2 font-bold font-mono">B.</td>
                  <td colSpan={5} className="px-5 py-2 font-bold uppercase text-[10px] text-slate-500 tracking-wider">Bahan Baku Konstruksi</td>
                </tr>
                {selectedHistoryAhsp.items.filter(x => x.type === "material").map((it, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/20">
                    <td className="px-5 py-2 text-slate-400 text-center">{idx + 1}</td>
                    <td className="px-5 py-2 text-slate-700 font-semibold">{it.nama}</td>
                    <td className="px-5 py-2 text-slate-500 text-center">{it.satuan}</td>
                    <td className="px-5 py-2 text-right font-mono font-medium">{it.koefisien.toFixed(4)}</td>
                    <td className="px-5 py-2 text-right font-mono text-slate-500">{formatRupiah(it.harga)}</td>
                    <td className="px-5 py-2 text-right font-mono font-bold text-slate-800">{formatRupiah(it.jumlah)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={5} className="px-5 py-2 text-right font-bold text-[10px] uppercase bg-slate-50/20 text-slate-500">Jumlah Bahan Baku (B)</td>
                  <td className="px-5 py-2 text-right font-mono font-extrabold text-slate-800 bg-slate-50/20">{formatRupiah(selectedHistoryAhsp.subtotalMaterial)}</td>
                </tr>

                {/* 3. Tools / Alat Kerja */}
                <tr className="bg-slate-50/50">
                  <td className="px-5 py-2 font-bold font-mono">C.</td>
                  <td colSpan={5} className="px-5 py-2 font-bold uppercase text-[10px] text-slate-500 tracking-wider">Peralatan Lapangan</td>
                </tr>
                {selectedHistoryAhsp.items.filter(x => x.type === "alat").map((it, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/20">
                    <td className="px-5 py-2 text-slate-400 text-center">{idx + 1}</td>
                    <td className="px-5 py-2 text-slate-700 font-semibold">{it.nama}</td>
                    <td className="px-5 py-2 text-slate-500 text-center">{it.satuan}</td>
                    <td className="px-5 py-2 text-right font-mono font-medium">{it.koefisien.toFixed(4)}</td>
                    <td className="px-5 py-2 text-right font-mono text-slate-500">{formatRupiah(it.harga)}</td>
                    <td className="px-5 py-2 text-right font-mono font-bold text-slate-800">{formatRupiah(it.jumlah)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={5} className="px-5 py-2 text-right font-bold text-[10px] uppercase bg-slate-50/20 text-slate-500">Jumlah Peralatan (C)</td>
                  <td className="px-5 py-2 text-right font-mono font-extrabold text-slate-800 bg-slate-50/20">{formatRupiah(selectedHistoryAhsp.subtotalAlat)}</td>
                </tr>

                {/* 4. Rekap */}
                <tr className="bg-indigo-50/30">
                  <td colSpan={5} className="px-5 py-2.5 text-right font-bold text-slate-700">Total Harga Satuan Unsur (A + B + C):</td>
                  <td className="px-5 py-2.5 text-right font-mono font-bold text-indigo-700">{formatRupiah(selectedHistoryAhsp.totalSebelumOverhead)}</td>
                </tr>
                <tr className="bg-indigo-50/30">
                  <td colSpan={5} className="px-5 py-2.5 text-right font-bold text-slate-700">Overhead Persen ({selectedHistoryAhsp.overheadPersen}%):</td>
                  <td className="px-5 py-2.5 text-right font-mono font-bold text-slate-500">({formatRupiah(selectedHistoryAhsp.nilaiOverhead)})</td>
                </tr>
                <tr className="bg-indigo-100/40 text-sm">
                  <td colSpan={5} className="px-5 py-3 text-right font-black text-indigo-950 uppercase">Harga Satuan Pekerjaan (AHS):</td>
                  <td className="px-5 py-3 text-right font-mono font-black text-indigo-600 underline decoration-double">{formatRupiah(selectedHistoryAhsp.hargaSatuanTotal)} / {selectedHistoryAhsp.satuan}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
