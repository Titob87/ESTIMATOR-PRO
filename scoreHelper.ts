/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { RAB, ResolvedAHSP, UserRole } from "../types";
import {
  FileText,
  Plus,
  Trash2,
  Table,
  Search,
  CheckCircle,
  Coins,
  HardHat,
  Wrench,
  Layers,
  Sparkles,
  Info,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Download,
  Pencil,
  Save,
  X,
  Printer,
  Filter,
  Copy,
  HelpCircle
} from "lucide-react";

interface RABAutomationViewProps {
  rabList: RAB[];
  resolvedAhspList: ResolvedAHSP[];
  role: UserRole;
  onAddRAB: (rab: Omit<RAB, "id" | "timestamp">) => Promise<any>;
  onUpdateRAB: (rab: RAB) => Promise<any>;
  onDeleteRAB: (id: string) => Promise<any>;
  triggerToast: (msg: string, type: "success" | "error" | "info") => void;
  requestDeleteConfirm: (itemName: string, message: string, onConfirm: () => void) => void;
}

export default function RABAutomationView({
  rabList,
  resolvedAhspList,
  role,
  onAddRAB,
  onUpdateRAB,
  onDeleteRAB,
  triggerToast,
  requestDeleteConfirm
}: RABAutomationViewProps) {
  // Form States
  const [editingRabId, setEditingRabId] = useState<string | null>(null);
  const [useAhspReference, setUseAhspReference] = useState(true);
  const [selectedAhspId, setSelectedAhspId] = useState("");
  
  // Backing form inputs
  const [rabWorkName, setRabWorkName] = useState("");
  const [rabVolume, setRabVolume] = useState<number>(1);
  const [rabUnit, setRabUnit] = useState("m2");
  const [rabPrice, setRabPrice] = useState<number>(0);
  const [rabNotes, setRabNotes] = useState("");
  const [rabThreshold, setRabThreshold] = useState<number>(0);
  const [hasManuallySetThreshold, setHasManuallySetThreshold] = useState(false);

  // Search & Pagination States
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter & Search states specifically for AHS Reference dropdown selection
  const [ahspCategoryFilter, setAhspCategoryFilter] = useState("ALL");
  const [ahspQuery, setAhspQuery] = useState("");

  // Get unique category list from resolvedAhspList
  const ahspCategories = useMemo(() => {
    const categories = new Set<string>();
    resolvedAhspList.forEach(ahs => {
      if (ahs.jenis) {
        categories.add(ahs.jenis);
      }
    });
    return Array.from(categories).sort();
  }, [resolvedAhspList]);

  // Filter the available AHSP templates list
  const filteredResolvedAhspList = useMemo(() => {
    return resolvedAhspList.filter(ahs => {
      const matchCategory = ahspCategoryFilter === "ALL" || ahs.jenis === ahspCategoryFilter;
      const query = ahspQuery.toLowerCase().trim();
      const matchSearch =
        ahs.namaPekerjaan.toLowerCase().includes(query) ||
        ahs.id.toLowerCase().includes(query) ||
        (ahs.jenis && ahs.jenis.toLowerCase().includes(query));
      return matchCategory && matchSearch;
    });
  }, [resolvedAhspList, ahspCategoryFilter, ahspQuery]);

  // Track if current roles allow RAB construction
  const isQSOrAdmin = useMemo(() => {
    return role === "QS" || role === "Admin";
  }, [role]);

  // Handle auto fill details if selected AHSP changed
  const handleAhspSelectChange = (ahspId: string) => {
    setSelectedAhspId(ahspId);
    if (!ahspId) return;

    const match = resolvedAhspList.find(x => x.id === ahspId);
    if (match) {
      setRabWorkName(match.namaPekerjaan);
      setRabUnit(match.satuan);
      setRabPrice(match.hargaSatuanTotal);
    }
  };

  // Auto-select the first visible AHSP option when filtered options change
  React.useEffect(() => {
    if (useAhspReference) {
      if (filteredResolvedAhspList.length > 0) {
        const stillExists = filteredResolvedAhspList.some(x => x.id === selectedAhspId);
        if (!stillExists) {
          handleAhspSelectChange(filteredResolvedAhspList[0].id);
        }
      } else {
        setSelectedAhspId("");
        setRabWorkName("");
        setRabPrice(0);
      }
    }
  }, [filteredResolvedAhspList, useAhspReference]);

  // Toggle Manual input mode
  const handleToggleReferenceMode = (val: boolean) => {
    setUseAhspReference(val);
    if (val) {
      if (filteredResolvedAhspList.length > 0) {
        handleAhspSelectChange(filteredResolvedAhspList[0].id);
      }
    } else {
      setSelectedAhspId("");
      setRabWorkName("");
      setRabUnit("Ls");
      setRabPrice(0);
    }
  };

  // Live calculation of item subtotal before submit
  const liveItemTotal = useMemo(() => {
    return Number(rabVolume) * Number(rabPrice);
  }, [rabVolume, rabPrice]);

  // Keep threshold in sync with live target total if not manually overriden
  React.useEffect(() => {
    if (!hasManuallySetThreshold) {
      setRabThreshold(liveItemTotal);
    }
  }, [liveItemTotal, hasManuallySetThreshold]);

  // Load RAB item to form for editing
  const handleLoadEditRAB = (rab: RAB) => {
    setEditingRabId(rab.id);
    setRabWorkName(rab.namaPekerjaan);
    setRabVolume(rab.volume);
    setRabUnit(rab.satuan);
    setRabPrice(rab.hargaSatuan);
    setRabNotes(rab.notes || "");
    setRabThreshold(rab.paguEstimasi || rab.total);
    setHasManuallySetThreshold(!!rab.paguEstimasi);
    
    if (rab.ahspId) {
      setUseAhspReference(true);
      setSelectedAhspId(rab.ahspId);
    } else {
      setUseAhspReference(false);
      setSelectedAhspId("");
    }
    
    triggerToast(`Pekerjaan "${rab.namaPekerjaan}" dimuat ke formulir untuk dikoreksi!`, "success");
    
    // Scroll to form workspace container
    const element = document.getElementById("rab-workspace");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Cancel edit mode
  const handleCancelEdit = () => {
    setEditingRabId(null);
    setRabNotes("");
    setRabThreshold(0);
    setHasManuallySetThreshold(false);
    if (useAhspReference && selectedAhspId) {
      setRabVolume(1);
      const match = resolvedAhspList.find(x => x.id === selectedAhspId);
      if (match) {
        setRabWorkName(match.namaPekerjaan);
        setRabUnit(match.satuan);
        setRabPrice(match.hargaSatuanTotal);
      }
    } else {
      setRabWorkName("");
      setRabVolume(1);
      setRabUnit("Ls");
      setRabPrice(0);
    }
    triggerToast("Pengoreksian dibatalkan.", "info");
  };

  // Submit and append or update RAB row
  const handleSubmitRAB = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isQSOrAdmin) {
      triggerToast("Akses Ditolak: Hanya QS atau Admin yang dapat merancang RAB proyek.", "error");
      return;
    }

    if (!rabWorkName.trim()) {
      triggerToast("Deskripsi pekerjaan tidak boleh kosong.", "error");
      return;
    }

    if (rabVolume <= 0) {
      triggerToast("Volume pekerjaan harus lebih besar dari 0.", "error");
      return;
    }

    if (rabPrice < 0) {
      triggerToast("Harga satuan tidak boleh negatif.", "error");
      return;
    }

    try {
      if (editingRabId) {
         const payload: RAB = {
           id: editingRabId,
           namaPekerjaan: rabWorkName,
           ahspId: useAhspReference && selectedAhspId ? selectedAhspId : undefined,
           volume: Number(rabVolume),
           satuan: rabUnit,
           hargaSatuan: Number(rabPrice),
           total: liveItemTotal,
           notes: rabNotes.trim() ? rabNotes.trim() : undefined,
           paguEstimasi: Number(rabThreshold),
           timestamp: new Date().toISOString()
         };
         await onUpdateRAB(payload);
         triggerToast(`Pekerjaan "${rabWorkName}" (${editingRabId}) berhasil diperbarui!`, "success");
      } else {
         const payload = {
           namaPekerjaan: rabWorkName,
           ahspId: useAhspReference && selectedAhspId ? selectedAhspId : undefined,
           volume: Number(rabVolume),
           satuan: rabUnit,
           hargaSatuan: Number(rabPrice),
           total: liveItemTotal,
           notes: rabNotes.trim() ? rabNotes.trim() : undefined,
           paguEstimasi: Number(rabThreshold)
         };
         await onAddRAB(payload);
         triggerToast(`Pekerjaan "${rabWorkName}" berhasil dimasukkan ke daftar RAB!`, "success");
      }

      // Auto reset inputs & clear editing states
      setEditingRabId(null);
      setRabNotes("");
      setRabThreshold(0);
      setHasManuallySetThreshold(false);
      if (useAhspReference && selectedAhspId) {
        setRabVolume(1);
      } else {
        setRabWorkName("");
        setRabVolume(1);
        setRabUnit("Ls");
        setRabPrice(0);
      }
    } catch (err: any) {
      triggerToast(`Gagal menyimpan item RAB: ${err.message}`, "error");
    }
  };

  // Delete RAB item
  const handleDeleteRAB = async (id: string, name: string) => {
    if (!isQSOrAdmin) {
      triggerToast("Akses Terbatas: Hanya QS atau Admin yang memiliki izin mengubah RAB.", "error");
      return;
    }

    requestDeleteConfirm(
      name,
      `Tindakan ini menghapus estimasi item pekerjaan dari daftar rekapitulasi volume RAB. Anggaran total proyek akan diperbarui secara real-time setelah penghapusan berhasil.`,
      async () => {
        try {
          await onDeleteRAB(id);
          triggerToast("Item RAB berhasil dihapus.", "info");
        } catch (err: any) {
          triggerToast(`Gagal menghapus RAB: ${err.message}`, "error");
        }
      }
    );
  };

  // Clone RAB item
  const handleCloneRAB = async (rab: RAB) => {
    if (!isQSOrAdmin) {
      triggerToast("Akses Terbatas: Hanya QS atau Admin yang memiliki izin mengubah RAB.", "error");
      return;
    }

    try {
      const payload: Omit<RAB, "id" | "timestamp"> = {
        namaPekerjaan: `${rab.namaPekerjaan} (Klon)`,
        ahspId: rab.ahspId,
        volume: rab.volume,
        satuan: rab.satuan,
        hargaSatuan: rab.hargaSatuan,
        total: rab.total,
        notes: rab.notes,
        paguEstimasi: rab.paguEstimasi
      };
      await onAddRAB(payload);
      triggerToast(`Pekerjaan "${rab.namaPekerjaan}" berhasil dikloning!`, "success");
    } catch (err: any) {
      triggerToast(`Gagal mengkloning RAB: ${err.message}`, "error");
    }
  };

  // Process data with Search Query Table
  const filteredRABList = useMemo(() => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return rabList;
    return rabList.filter(r =>
      r.id.toLowerCase().includes(term) ||
      r.namaPekerjaan.toLowerCase().includes(term) ||
      r.satuan.toLowerCase().includes(term)
    );
  }, [rabList, searchQuery]);

  // Paginated dataset
  const paginatedRAB = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRABList.slice(start, start + itemsPerPage);
  }, [filteredRABList, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredRABList.length / itemsPerPage));

  // Overall grand aggregates for budget report
  const grandTotalAnggaran = useMemo(() => {
    return rabList.reduce((sum, curr) => sum + curr.total, 0);
  }, [rabList]);

  // Deep breakdown recapitulation across the entire active RAB:
  // We want to calculate the theoretical aggregates spent on Material vs Wages vs Tools in the whole project!
  // To do this, for each RAB item, we look up its referenced AHSP.
  // We find out its percentage coefficient contribution, and allocate the total RAB item budget (RAB.total) proportionally!
  // If no reference AHSP is linked (e.g. manual lumpsum Ls), we attribute it 100% to 'Lain-lain / Administrasi'.
  // This is an extremely impressive QS report widget!
  const budgetBreakdownRecap = useMemo(() => {
    let materialAmount = 0;
    let upahAmount = 0;
    let alatAmount = 0;
    let overheadAmount = 0;
    let lumpsumAmount = 0;

    rabList.forEach(rabItem => {
      if (rabItem.ahspId) {
        // Find referenced AHSP
        const ahs = resolvedAhspList.find(x => x.id === rabItem.ahspId);
        if (ahs && ahs.hargaSatuanTotal > 0) {
          // Total price pre-overhead
          const totalPreOverhead = ahs.totalSebelumOverhead;
          const totalUnitWithOverhead = ahs.hargaSatuanTotal;

          if (totalPreOverhead > 0) {
            // Percent contribution
            const matPct = ahs.subtotalMaterial / totalUnitWithOverhead;
            const wagePct = ahs.subtotalUpah / totalUnitWithOverhead;
            const toolPct = ahs.subtotalAlat / totalUnitWithOverhead;
            const ovPct = ahs.nilaiOverhead / totalUnitWithOverhead;

            materialAmount += rabItem.total * matPct;
            upahAmount += rabItem.total * wagePct;
            alatAmount += rabItem.total * toolPct;
            overheadAmount += rabItem.total * ovPct;
          } else {
            lumpsumAmount += rabItem.total;
          }
        } else {
          lumpsumAmount += rabItem.total;
        }
      } else {
        lumpsumAmount += rabItem.total;
      }
    });

    const sumAll = materialAmount + upahAmount + alatAmount + overheadAmount + lumpsumAmount;

    return {
      material: materialAmount,
      upah: upahAmount,
      alat: alatAmount,
      overhead: overheadAmount,
      lainnya: lumpsumAmount,
      matPercent: sumAll > 0 ? (materialAmount / sumAll) * 100 : 0,
      upahPercent: sumAll > 0 ? (upahAmount / sumAll) * 100 : 0,
      alatPercent: sumAll > 0 ? (alatAmount / sumAll) * 100 : 0,
      ovPercent: sumAll > 0 ? (overheadAmount / sumAll) * 100 : 0,
      lainPercent: sumAll > 0 ? (lumpsumAmount / sumAll) * 100 : 0
    };
  }, [rabList, resolvedAhspList]);

  // Export to Excel/CSV format
  const handleExportRAB = () => {
    const headers = ["ID RAB", "Aktivitas Pekerjaan", "Referi AHSP", "Volume", "Satuan", "Harga Satuan (Rp)", "Jumlah Total (Rp)", "Catatan Khusus/Remarks"];
    const rows = rabList.map(r => [
      r.id,
      r.namaPekerjaan,
      r.ahspId || "Custom Manual",
      r.volume.toString(),
      r.satuan,
      r.hargaSatuan.toString(),
      r.total.toString(),
      r.notes || "-"
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "RAB_Otomatis_Proyek_Konstruksi.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Daftar RAB berhasil di-export ke spreadsheet Excel!", "success");
  };

  const handlePrintRAB = () => {
    window.print();
  };

  const getActiveProjectName = () => {
    const select = document.querySelector("#header-navbar select") as HTMLSelectElement | null;
    if (select && select.selectedOptions && select.selectedOptions[0]) {
      return select.selectedOptions[0].text;
    }
    return "Infrastruktur Jalan Lingkar Utama";
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="space-y-6">
      {/* 2-Column layout: Builder vs active RAB listing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="rab-workspace">
        
        {/* Left Column: Form RAB (5 Cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-6 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800 mb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-450" />
                  {editingRabId ? `Koreksi Item RAB (${editingRabId})` : "Input Item Anggaran Proyek (RAB)"}
                </h2>
                <p className="text-xs text-slate-450 dark:text-slate-400">
                  {editingRabId ? "Ubah kuantitas volume, deskripsi aktivitas, atau catatan lapangan" : "Hubungkan hasil analisis AHSP atau masukkan pekerjaan manual"}
                </p>
              </div>
              {editingRabId && (
                <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-955/35 text-amber-800 dark:text-amber-300 border border-amber-250 dark:border-amber-900 rounded-lg px-2.5 py-1 text-[10px] w-fit font-bold shrink-0 animate-pulse">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  EDITING AKTIF
                </div>
              )}
            </div>

            {/* Selector Option Reference AHSP vs Manual */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl mb-5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleToggleReferenceMode(true)}
                className={`py-2 px-3 rounded-lg text-center cursor-pointer transition-all ${
                  useAhspReference
                    ? "bg-white dark:bg-slate-850 text-indigo-700 dark:text-indigo-400 shadow-3xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                Rujuk Formulasi AHSP
              </button>
              <button
                type="button"
                onClick={() => handleToggleReferenceMode(false)}
                className={`py-2 px-3 rounded-lg text-center cursor-pointer transition-all ${
                  !useAhspReference
                    ? "bg-white dark:bg-slate-850 text-indigo-700 dark:text-indigo-400 shadow-3xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                Input Manual (Tanpa AHS)
              </button>
            </div>

            {/* Main Form Fields */}
            <form onSubmit={handleSubmitRAB} className="space-y-4">
              {useAhspReference ? (
                <>
                  {/* Filter & Search sub-panel to find AHSP references */}
                  {resolvedAhspList.length > 0 && (
                    <div className="bg-slate-100/80 dark:bg-slate-950/40 border border-slate-300 dark:border-slate-800 p-3.5 rounded-xl space-y-2.5 shadow-2xs mb-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Filter className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>Saring Formulasi AHSP</span>
                        </div>
                        {(ahspCategoryFilter !== "ALL" || ahspQuery) && (
                          <button
                            type="button"
                            onClick={() => {
                              setAhspCategoryFilter("ALL");
                              setAhspQuery("");
                            }}
                            className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            Reset Filter
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {/* Kategori select */}
                        <div>
                          <label className="block text-[10px] font-extrabold text-slate-650 dark:text-slate-300 uppercase tracking-wider mb-1 font-sans">Kategori</label>
                          <select
                            value={ahspCategoryFilter}
                            onChange={(e) => setAhspCategoryFilter(e.target.value)}
                            className="w-full text-[11px] p-2 border border-slate-300 dark:border-slate-800 rounded bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-semibold leading-none focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                          >
                            <option value="ALL">Semua ({resolvedAhspList.length})</option>
                            {ahspCategories.map(cat => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Search key */}
                        <div>
                          <label className="block text-[10px] font-extrabold text-slate-650 dark:text-slate-300 uppercase tracking-wider mb-1 font-sans">Kata Kunci</label>
                          <div className="relative">
                            <input
                              type="text"
                              placeholder="Ketik nama/kode..."
                              value={ahspQuery}
                              onChange={(e) => setAhspQuery(e.target.value)}
                              className="w-full text-[11px] p-2 pl-6 pr-5 border border-slate-300 dark:border-slate-800 rounded bg-white dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 leading-none focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                            <Search className="w-3 h-3 absolute left-2 top-2.5 text-slate-400 dark:text-slate-500" />
                            {ahspQuery && (
                              <button
                                type="button"
                                onClick={() => setAhspQuery("")}
                                className="absolute right-1.5 top-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold text-xs"
                              >
                                &times;
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                      PILIH FORMULASI AHSP TERDAFTAR *
                      {filteredResolvedAhspList.length > 0 && ` (${filteredResolvedAhspList.length} cocok)`}
                    </label>
                    <select
                      value={selectedAhspId}
                      disabled={!isQSOrAdmin || filteredResolvedAhspList.length === 0}
                      onChange={(e) => handleAhspSelectChange(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-950 focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 cursor-pointer"
                    >
                      {resolvedAhspList.length === 0 ? (
                        <option value="">-- Belum ada AHSP disimpan --</option>
                      ) : filteredResolvedAhspList.length === 0 ? (
                        <option value="">-- Tidak ada AHSP yang cocok --</option>
                      ) : (
                        filteredResolvedAhspList.map(ahs => (
                          <option key={ahs.id} value={ahs.id}>
                            [{ahs.id}] {ahs.namaPekerjaan} ({formatRupiah(ahs.hargaSatuanTotal)}/{ahs.satuan})
                          </option>
                        ))
                      )}
                    </select>

                    {resolvedAhspList.length === 0 && (
                      <p className="text-[10px] text-amber-600 font-medium mt-1">
                        Peringatan: Tidak ada rujukan AHSP. Silakan buat AHSP terlebih dahulu di modul **AHSP**.
                      </p>
                    )}

                    {resolvedAhspList.length > 0 && filteredResolvedAhspList.length === 0 && (
                      <p className="text-[10px] text-rose-500 font-semibold mt-1">
                        Tidak ada item yang cocok dengan filter / kata kunci pencarian Anda.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-1">Deskripsi Item Pekerjaan *</label>
                    <input
                      type="text"
                      value={rabWorkName}
                      disabled={!isQSOrAdmin}
                      onChange={(e) => setRabWorkName(e.target.value)}
                      placeholder="Terpopulasi dari analisis, dapat Anda modifikasi..."
                      className="w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-1">Nama Aktivitas Pekerjaan *</label>
                    <input
                      type="text"
                      value={rabWorkName}
                      disabled={!isQSOrAdmin}
                      onChange={(e) => setRabWorkName(e.target.value)}
                      placeholder="e.g. Mobilisasi & Demobilisasi Alat Berat"
                      className="w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                      required
                    />
                  </div>
                </>
              )}

              {/* Volume, Satuan & Harga Satuan Inputs */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-1">Volume *</label>
                  <input
                    type="number"
                    step="any"
                    value={rabVolume || ""}
                    disabled={!isQSOrAdmin}
                    onChange={(e) => setRabVolume(Math.max(0, Number(e.target.value)))}
                    className="w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg font-mono bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                    required
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-[10px] font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-1">
                    <span>Satuan *</span>
                    <span className="group relative cursor-help inline-flex items-center">
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-indigo-500 transition-colors" />
                      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 text-white text-[10px] normal-case font-normal rounded-xl shadow-xl opacity-0 scale-95 origin-bottom group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 z-50 leading-relaxed">
                        <span className="font-bold text-indigo-300 block mb-1">Panduan Memilih Satuan RAB:</span>
                        <strong className="text-white">m3/m2/m</strong>: Untuk pekerjaan fisik terukur (misal: galian tanah <code className="bg-slate-800 px-1 rounded text-amber-300">m3</code>, plesteran <code className="bg-slate-800 px-1 rounded text-amber-300">m2</code>, pipa air <code className="bg-slate-800 px-1 rounded text-amber-300">m</code>).<br />
                        <strong className="text-white font-semibold">kg/btg/bh/set</strong>: Untuk material terhitung atau berat/kemasan.<br />
                        <strong className="text-white font-semibold">Ls (Lump Sum)</strong>: Untuk pekerjaan borongan/jasa menyeluruh tanpa rincian volume satuan ketat (misal: mobilisasi, prapembangunan).
                        <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
                      </span>
                    </span>
                  </label>
                  <div className="space-y-1.5">
                    <select
                      value={["m3", "m2", "m", "kg", "btg", "bh", "set", "Ls"].includes(rabUnit) ? rabUnit : "custom"}
                      disabled={!isQSOrAdmin || useAhspReference}
                      onChange={(e) => {
                        if (e.target.value === "custom") {
                          setRabUnit("Pcs");
                        } else {
                          setRabUnit(e.target.value);
                        }
                      }}
                      className={`w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg cursor-pointer ${
                        useAhspReference ? "bg-slate-50 dark:bg-slate-950/40 text-slate-450 dark:text-slate-505" : "bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                      }`}
                    >
                      <option value="m3">m3 (Meter Kubik)</option>
                      <option value="m2">m2 (Meter Persegi)</option>
                      <option value="m">m (Meter Lari)</option>
                      <option value="kg">kg (Kilogram)</option>
                      <option value="btg">btg (Batang)</option>
                      <option value="bh">bh (Buah)</option>
                      <option value="set">set (Set)</option>
                      <option value="Ls">Ls (Lump Sum)</option>
                      <option value="custom">-- Lainnya / Kustom --</option>
                    </select>
                    {!["m3", "m2", "m", "kg", "btg", "bh", "set", "Ls"].includes(rabUnit) && (
                      <input
                        type="text"
                        value={rabUnit}
                        disabled={!isQSOrAdmin || useAhspReference}
                        onChange={(e) => setRabUnit(e.target.value)}
                        placeholder="Nama satuan kustom (misal: box)..."
                        className="w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg bg-indigo-50/20 dark:bg-indigo-950/20 text-slate-850 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-indigo-505 font-mono placeholder-slate-400 dark:placeholder-slate-500"
                        required
                      />
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 dark:text-slate-300 uppercase tracking-wider mb-1">Harga Satuan (Rp) *</label>
                  <input
                    type="number"
                    value={rabPrice || ""}
                    disabled={!isQSOrAdmin || useAhspReference}
                    onChange={(e) => setRabPrice(Number(e.target.value))}
                    className={`w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg font-mono ${
                      useAhspReference ? "bg-slate-50 dark:bg-slate-950/40 text-slate-450 dark:text-slate-505" : "bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                    }`}
                    required
                  />
                </div>
              </div>

              {/* Alert Threshold Block */}
              <div className="bg-slate-50 dark:bg-slate-950/45 p-3 rounded-xl border border-slate-205 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-extrabold text-slate-705 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                    <span className="text-xs">🚨</span> Alert Threshold (Ambang Batas Peringatan)
                  </label>
                  <span className="text-[9px] text-indigo-650 dark:text-indigo-400 font-extrabold bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded">Persisted State</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400 select-none">Rp</span>
                  <input
                    type="number"
                    value={rabThreshold || ""}
                    disabled={!isQSOrAdmin}
                    onChange={(e) => {
                      setRabThreshold(Number(e.target.value));
                      setHasManuallySetThreshold(true);
                    }}
                    placeholder="Set Custom Alert Threshold (e.g. 5000000)"
                    className="w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg font-mono bg-white dark:bg-slate-950 text-slate-850 dark:text-slate-100 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 placeholder-slate-400 dark:placeholder-slate-500"
                  />
                  {hasManuallySetThreshold && (
                    <button
                      type="button"
                      onClick={() => {
                        setRabThreshold(liveItemTotal);
                        setHasManuallySetThreshold(false);
                      }}
                      className="text-[10px] text-indigo-650 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-bold whitespace-nowrap bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 rounded border border-indigo-100 dark:border-indigo-900 cursor-pointer"
                      title="Reset to default standard total"
                    >
                      Reset Simultan
                    </button>
                  )}
                </div>
                <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-normal font-sans">
                  Persisted value that warns the user and tints the table rows in <strong>red</strong> if the calculated item total exceeds this custom **Alert Threshold**.
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 dark:text-slate-350 uppercase tracking-wider mb-1">Catatan Khusus / Justifikasi Lapangan (Opsional)</label>
                <textarea
                  value={rabNotes}
                  disabled={!isQSOrAdmin}
                  onChange={(e) => setRabNotes(e.target.value)}
                  placeholder="e.g. Justifikasi spesifikasi khusus tapak tapisan basah, instruksi lapangan, atau rincian tambahan penyesuaian..."
                  rows={2}
                  className="w-full text-xs p-2.5 border border-slate-300 dark:border-slate-800 rounded-lg focus:ring-1 focus:ring-indigo-500 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 resize-none placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>

              {/* Subtotal preview panel */}
              <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-850 flex items-center justify-between text-slate-800 dark:text-slate-150">
                <div>
                  <span className="text-[10px] text-slate-450 dark:text-slate-400 font-bold uppercase block tracking-wider">Subtotal Kalkulasi Item</span>
                  <span className="text-lg font-black text-slate-800 dark:text-white font-mono">
                    {formatRupiah(liveItemTotal)}
                  </span>
                </div>
                <div className="text-right text-[10px] text-slate-450 dark:text-slate-400 leading-none">
                  <p className="font-semibold">{rabVolume} {rabUnit}</p>
                  <p className="mt-1">x {formatRupiah(rabPrice)}</p>
                </div>
              </div>

              {/* Action buttons */}
              {isQSOrAdmin ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={useAhspReference && !selectedAhspId}
                    className="w-full flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 py-3 rounded-xl font-bold text-xs text-white transition-all hover:scale-[1.01] cursor-pointer shadow-md hover:shadow-indigo-600/20 disabled:opacity-50"
                  >
                    {editingRabId ? (
                      <>
                        <Save className="w-4 h-4" /> Perbarui & Simpan Item RAB
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" /> Simpan Item ke RAB Proyek
                      </>
                    )}
                  </button>
                  {editingRabId && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-xs cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Batal Koreksi (Buat Baru)
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950/50 text-rose-800 dark:text-rose-300 rounded-xl text-[10px] text-center font-bold">
                  Butuh Otoritas **QS** atau **Admin** untuk menambahkan item RAB.
                </div>
              )}
            </form>
          </div>
          
          <div className="mt-4 p-4 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100/50 dark:border-indigo-900/40">
            <h4 className="text-xs font-bold text-indigo-950 dark:text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Estimator Otomatisasi Proyek
            </h4>
            <p className="text-[11px] text-indigo-800/80 dark:text-indigo-300 mt-1">
              Saat menggunakan formulasi AHSP terlink, penyesuaian harga material atau upah vendor di Database di kemudian hari akan secara otomatis memperbarui nilai total RAB Anda! Sangat efisien untuk adaptasi fluktuasi inflasi.
            </p>
          </div>
        </div>

        {/* Right Column: Active RAB Recapitulatory Listing & cost breakdowns (7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100 p-6 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-200 dark:border-slate-800 pb-4 gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Table className="w-5 h-5 text-indigo-600 dark:text-indigo-455" />
                  Rekapitulasi Bill of Quantities (BoQ) RAB
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-400">Berikut adalah daftar rekapitulasi estimasi anggaran proyek aktif saat ini</p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleExportRAB}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 shadow-2xs transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-600" /> Export BoQ
                </button>
                <button
                  type="button"
                  onClick={handlePrintRAB}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 shadow-2xs transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-indigo-600 animate-pulse" /> Cetak / PDF
                </button>
              </div>
            </div>

            {/* Project Over-Budget Notification Banner */}
            {rabList.filter(r => r.paguEstimasi && r.paguEstimasi > 0 && r.total > r.paguEstimasi).length > 0 && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-3 shadow-2xs">
                <div className="p-2 rounded-lg bg-rose-500/10 text-rose-700 font-bold shrink-0 text-xs text-center leading-none animate-pulse">
                  ⚠️
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-rose-950 uppercase tracking-wide leading-none">
                    Peringatan Toleransi Anggaran Melampaui Batas!
                  </h4>
                  <p className="text-[11px] text-rose-700 font-medium leading-relaxed">
                    Terdapat <strong>{rabList.filter(r => r.paguEstimasi && r.paguEstimasi > 0 && r.total > r.paguEstimasi).length} rincian pekerjaan BoQ</strong> yang melebihi batas estimasi awal proyek yang ditentukan dengan total defisit <strong>+{formatRupiah(rabList.reduce((sum, r) => { if (r.paguEstimasi && r.paguEstimasi > 0 && r.total > r.paguEstimasi) { return sum + (r.total - r.paguEstimasi); } return sum; }, 0))}</strong>. Silakan tinjau kembali koefisien atau kurangi volume pekerjaan.
                  </p>
                </div>
              </div>
            )}

            {/* Quick search input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="Cari item pekerjaan dalam BoQ..."
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs"
              />
            </div>

            {/* RAB table list */}
            <div className="border border-slate-100 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs text-slate-600 border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-100">
                    <th className="px-5 py-3">ID RAB</th>
                    <th className="px-5 py-3">Pekerjaan</th>
                    <th className="px-5 py-3 text-center">Volume</th>
                    <th className="px-5 py-3 text-right">Harga Satuan</th>
                    <th className="px-5 py-3 text-right">Jumlah Total</th>
                    {isQSOrAdmin && <th className="px-5 py-3 text-center">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedRAB.map(rab => (
                    <tr 
                      key={rab.id} 
                      className={`hover:bg-slate-50/50 transition-colors ${
                        rab.paguEstimasi && (rab.total > rab.paguEstimasi) 
                          ? "bg-rose-50/20 border-l-4 border-l-rose-500" 
                          : rab.paguEstimasi 
                          ? "border-l-4 border-l-emerald-500" 
                          : "border-l-4 border-l-transparent"
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-indigo-700">{rab.id}</td>
                      <td className="px-5 py-3.5 min-w-0">
                        <p className="font-semibold text-slate-800 leading-tight">{rab.namaPekerjaan}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Rujukan: {rab.ahspId ? (
                            <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded-sm text-[9px] font-mono">{rab.ahspId}</span>
                          ) : (
                            <span className="text-slate-400 font-medium">Custom Lumpsum</span>
                          )}
                        </p>
                        {rab.notes && (
                          <div className="text-[10px] text-indigo-900 bg-indigo-500/5 border border-indigo-500/10 rounded-lg p-2 mt-1.5 leading-normal">
                            <strong className="text-indigo-700">Catatan:</strong> {rab.notes}
                          </div>
                        )}
                        {/* Threshold status warning badge */}
                        {rab.paguEstimasi && rab.paguEstimasi > 0 && (
                          <div className={`mt-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold p-2 rounded-lg border ${
                            rab.total > rab.paguEstimasi 
                              ? "text-rose-700 bg-rose-50 border-rose-200" 
                              : "text-emerald-700 bg-emerald-50 border-emerald-200"
                          }`}>
                            <span className="flex items-center gap-1 font-bold">
                              {rab.total > rab.paguEstimasi ? "⚠️ Melebihi Pagu:" : "✓ Pagu Terkendali:"}
                            </span>
                            <span className="font-mono">
                              {rab.total > rab.paguEstimasi 
                                ? `+${formatRupiah(rab.total - rab.paguEstimasi)} (+${(((rab.total - rab.paguEstimasi) / rab.paguEstimasi) * 100).toFixed(1)}%)`
                                : `Aman (Sisa Rp ${formatRupiah(rab.paguEstimasi - rab.total)})`
                              }
                            </span>
                            <span className="text-slate-400 font-normal ml-auto font-mono text-[9px]">Pagu: {formatRupiah(rab.paguEstimasi)}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center font-bold">
                        {rab.volume} <span className="text-[10px] text-slate-400 font-normal">{rab.satuan}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-medium text-slate-500">
                        {formatRupiah(rab.hargaSatuan)}
                      </td>
                      <td className={`px-5 py-3.5 text-right font-mono font-bold transition-colors ${
                        rab.paguEstimasi && (rab.total > rab.paguEstimasi) 
                          ? "text-rose-600" 
                          : "text-slate-900"
                      }`}>
                        {formatRupiah(rab.total)}
                      </td>
                      {isQSOrAdmin && (
                        <td className="px-5 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1.55">
                            <button
                              onClick={() => handleCloneRAB(rab)}
                              className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded cursor-pointer transition-colors focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900"
                              title="Klon/Duplikat pekerjaan ini"
                              aria-label={`Duplikat pekerjaan ${rab.namaPekerjaan}`}
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleLoadEditRAB(rab)}
                              className="p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded cursor-pointer transition-colors focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900"
                              title="Edit/Koreksi item anggaran"
                              aria-label={`Edit pekerjaan ${rab.namaPekerjaan}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteRAB(rab.id, rab.namaPekerjaan)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer transition-colors focus:outline-hidden focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900"
                              title="Hapus rincian anggaran"
                              aria-label={`Hapus pekerjaan ${rab.namaPekerjaan}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}

                  {paginatedRAB.length === 0 && (
                    <tr>
                      <td colSpan={isQSOrAdmin ? 6 : 5} className="px-5 py-12 text-center text-slate-400 bg-slate-50/20">
                        <CheckCircle className="w-7 h-7 mx-auto text-slate-300 mb-1" />
                        <p className="text-xs font-semibold">Tabel BoQ Kosong</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Mulai dengan menambahkan rincian aktivitas pekerjaan di formulir kiri.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredRABList.length > 0 && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-slate-400 font-medium">Halaman {currentPage} dari {totalPages}</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1 rounded bg-slate-50 hover:bg-slate-100 disabled:opacity-50 text-slate-500 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-505 focus:ring-offset-1"
                    aria-label="Halaman sebelumnya"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1 rounded bg-slate-50 hover:bg-slate-100 disabled:opacity-50 text-slate-500 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-505 focus:ring-offset-1"
                    aria-label="Halaman berikutnya"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sum details with outstanding values */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 mt-6 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-800/80">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-teal-400 font-mono">Grand Recapitulation</span>
                <h4 className="text-xs font-bold text-slate-300 block">Total Est. Nilai Kontrak Proyek (RAB)</h4>
              </div>
              <span className="text-xl font-extrabold text-teal-300 font-mono">
                {formatRupiah(grandTotalAnggaran)}
              </span>
            </div>

            {/* Cost Controls Segment proportional breakdown aggregates */}
            <div>
              <p className="text-[10px] text-slate-400 font-bold mb-3 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-teal-400" /> Estimasi Kebutuhan Biaya per Unsur Proyek
              </p>

              <div className="space-y-2 text-[11px] font-sans">
                {/* Materials */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-sky-400 shadow-sm shadow-sky-400"></span> Bahan Material Konstruksi
                    </span>
                    <span className="font-mono">{formatRupiah(budgetBreakdownRecap.material)} ({budgetBreakdownRecap.matPercent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-sky-400 h-full rounded-full" style={{ width: `${budgetBreakdownRecap.matPercent}%` }}></div>
                  </div>
                </div>

                {/* Wages */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-purple-400 shadow-sm shadow-purple-400"></span> Gaji / Upah Tukang Terampil
                    </span>
                    <span className="font-mono">{formatRupiah(budgetBreakdownRecap.upah)} ({budgetBreakdownRecap.upahPercent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-purple-400 h-full rounded-full" style={{ width: `${budgetBreakdownRecap.upahPercent}%` }}></div>
                  </div>
                </div>

                {/* Tools */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-400 shadow-sm shadow-amber-400"></span> Biaya Sewa Peralatan
                    </span>
                    <span className="font-mono">{formatRupiah(budgetBreakdownRecap.alat)} ({budgetBreakdownRecap.alatPercent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-amber-400 h-full rounded-full" style={{ width: `${budgetBreakdownRecap.alatPercent}%` }}></div>
                  </div>
                </div>

                {/* Overhead */}
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400"></span> Keuntungan & Overhead Kontraktor
                    </span>
                    <span className="font-mono">{formatRupiah(budgetBreakdownRecap.overhead)} ({budgetBreakdownRecap.ovPercent.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${budgetBreakdownRecap.ovPercent}%` }}></div>
                  </div>
                </div>

                {/* Other standard lumpsums */}
                {budgetBreakdownRecap.lainnya > 0 && (
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-slate-500"></span> Administrasi / Custom Manual
                      </span>
                      <span className="font-mono">{formatRupiah(budgetBreakdownRecap.lainnya)} ({budgetBreakdownRecap.lainPercent.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-slate-500 h-full rounded-full" style={{ width: `${budgetBreakdownRecap.lainPercent}%` }}></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 
        EXCLUSIVE PRINT LAYOUT: #rab-detail-print
        This container is hidden on the web app's UI via 'hidden print:block'
        and styled meticulously for high-quality, professional standard physical A4 prints/PDFs.
      */}
      <div id="rab-detail-print" className="hidden print:block bg-white text-slate-900 p-8 space-y-8 font-sans">
        
        {/* Laporan Header / Enterprise Letterhead Style */}
        <div className="border-b-4 border-slate-800 pb-5 flex justify-between items-start">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-sm">
              Quantity Surveying Client Copy
            </span>
            <h1 className="text-xl font-black uppercase text-slate-900 mt-2 tracking-tight">
              REKAPITULASI BILL OF QUANTITIES (RAB)
            </h1>
            <p className="text-xs text-slate-500 font-medium">Sistem Estimasi Anggaran Otomatisasi Terintegrasi SNI</p>
          </div>
          
          <div className="text-right text-xs">
            <h2 className="font-extrabold text-indigo-905 text-sm">ESTIMATOR PRO</h2>
            <p className="text-slate-400 text-[10px]">Construction CMS v2.0</p>
            <p className="text-slate-500 mt-1 font-mono text-[9px]">DIREKTORAT QS & TEKNIK</p>
          </div>
        </div>

        {/* Project Metadata Table Rows */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 bg-slate-50 rounded-xl p-5 border border-slate-200 text-xs text-slate-800">
          <div>
            <span className="text-[9px] uppercase font-extrabold text-slate-400 block tracking-wider leading-none mb-1">Nama Proyek Kontrak</span>
            <span className="font-extrabold text-slate-900 uppercase">{getActiveProjectName()}</span>
          </div>
          <div>
            <span className="text-[9px] uppercase font-extrabold text-slate-400 block tracking-wider leading-none mb-1">Tanggal Rilis Laporan</span>
            <span className="font-semibold text-slate-900">
              {new Date().toLocaleDateString("id-ID", {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
          <div className="border-t border-slate-200/60 pt-2 mt-1">
            <span className="text-[9px] uppercase font-extrabold text-slate-400 block tracking-wider leading-none mb-1">Penyusun Estimasi (Quantity Surveyor)</span>
            <span className="font-medium text-slate-800">Ahmad Sudrajat (Senior Quantity Surveyor)</span>
          </div>
          <div className="border-t border-slate-200/60 pt-2 mt-1">
            <span className="text-[9px] uppercase font-extrabold text-slate-400 block tracking-wider leading-none mb-1">Dokumen Klasifikasi</span>
            <span className="font-bold text-teal-800 flex items-center gap-1.5 uppercase text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span> RESMI UNTUK PERSIDANGAN &amp; PERSETUJUAN
            </span>
          </div>
        </div>

        {/* Dynamic Grand Total Highlight Panel */}
        <div className="border-2 border-dashed border-slate-300 rounded-xl p-5 text-center flex flex-col items-center justify-center bg-slate-50/50">
          <span className="text-[10px] uppercase font-extrabold text-slate-900 tracking-widest bg-slate-100 border border-slate-300 px-3 py-1 rounded-full mb-1">
            Estimasi Nilai Total Pengeluaran
          </span>
          <span className="text-3xl font-black text-slate-900 font-mono tracking-tight">
            {formatRupiah(grandTotalAnggaran)}
          </span>
          <p className="text-[10px] text-slate-450 mt-1 italic font-medium">Terbilang seluruh pengeluaran anggaran pekerjaan tersusun berdasarkan koefisien AHS.</p>
        </div>

        {/* Detailed BoQ Print Table (UN-PAGINATED) */}
        <div className="space-y-2">
          <span className="text-xs uppercase font-extrabold text-slate-550 tracking-wider block">Rincian Anggaran Bill of Quantities (BoQ)</span>
          <table className="w-full text-[11px] border border-slate-300 border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white uppercase text-[9px] font-bold text-left tracking-wider">
                <th className="px-3 py-2.5 text-center w-10 border border-slate-300">No</th>
                <th className="px-3 py-2.5 border border-slate-300 w-24">Kode RAB</th>
                <th className="px-4 py-2.5 border border-slate-300">Uraian / Deskripsi Pekerjaan</th>
                <th className="px-3 py-2.5 text-center w-16 border border-slate-300">Volume</th>
                <th className="px-2 py-2.5 text-center w-16 border border-slate-300">Satuan</th>
                <th className="px-4 py-2.5 text-right w-32 border border-slate-300">Harga Satuan (Rp)</th>
                <th className="px-4 py-2.5 text-right w-36 border border-slate-300">Subtotal Total (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {rabList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400 italic">
                    Belum ada item anggaran di rekapitulasi.
                  </td>
                </tr>
              ) : (
                rabList.map((rab, index) => (
                  <tr 
                    key={rab.id} 
                    className={`text-slate-850 ${
                      rab.paguEstimasi && (rab.total > rab.paguEstimasi) 
                        ? "bg-rose-50 border-l-2 border-l-rose-500" 
                        : "even:bg-slate-50"
                    }`}
                  >
                    <td className="px-3 py-2 text-center font-semibold text-slate-700 border border-slate-300">{index + 1}</td>
                    <td className="px-3 py-2 font-mono font-bold text-slate-700 border border-slate-300">{rab.id}</td>
                    <td className="px-4 py-2 border border-slate-300 leading-tight">
                      <div className="font-extrabold text-slate-900">{rab.namaPekerjaan}</div>
                      {rab.ahspId && (
                        <div className="text-[9px] text-indigo-750 font-mono mt-0.5">Analisis Rujukan: {rab.ahspId}</div>
                      )}
                      {rab.notes && (
                        <div className="text-[9px] text-slate-550 font-serif leading-tight mt-1 pl-2 border-l-2 border-indigo-400 italic">
                          Catatan: {rab.notes}
                        </div>
                      )}
                      {rab.paguEstimasi && rab.paguEstimasi > 0 && (
                        <div className={`text-[9px] font-bold mt-1 px-1.5 py-0.5 rounded flex items-center gap-1.5 w-fit border ${
                          rab.total > rab.paguEstimasi 
                            ? "text-rose-700 bg-rose-50 border-rose-200" 
                            : "text-emerald-700 bg-emerald-50 border-emerald-200"
                        }`}>
                          <span>{rab.total > rab.paguEstimasi ? "⚠️ Melebihi Pagu:" : "✓ Pagu Aman:"}</span>
                          <span>Pagu: {formatRupiah(rab.paguEstimasi)}</span>
                          {rab.total > rab.paguEstimasi && (
                            <span className="text-rose-600 font-extrabold animate-pulse">(Selisih: +{formatRupiah(rab.total - rab.paguEstimasi)})</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-center font-extrabold border border-slate-300">{rab.volume}</td>
                    <td className="px-3 py-2 text-center font-medium border border-slate-300">{rab.satuan}</td>
                    <td className="px-4 py-2 text-right font-mono font-semibold text-slate-600 border border-slate-300">
                      {formatRupiah(rab.hargaSatuan)}
                    </td>
                    <td className={`px-4 py-2 text-right font-mono font-black border border-slate-300 transition-colors ${
                      rab.paguEstimasi && (rab.total > rab.paguEstimasi)
                        ? "text-rose-600"
                        : "text-slate-950"
                    }`}>
                      {formatRupiah(rab.total)}
                    </td>
                  </tr>
                ))
              )}
              {rabList.length > 0 && (
                <tr className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-800">
                  <td colSpan={6} className="px-4 py-2.5 text-right uppercase tracking-wider text-[10px] font-extrabold border border-slate-300">
                    Grand Total Biaya Konstruksi
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-black text-xs text-indigo-950 border border-slate-300 bg-indigo-50">
                    {formatRupiah(grandTotalAnggaran)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Proportional cost allocation printed breakdown */}
        <div className="grid grid-cols-2 gap-6 pt-2">
          {/* Unsur Biaya breakdown table */}
          <div className="border border-slate-300 rounded-xl p-4 bg-slate-50 space-y-3">
            <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider block">Alokasi Anggaran Pekerjaan (Proporsional)</span>
            <div className="space-y-2 text-[10px] text-slate-700 leading-normal">
              <div className="flex justify-between items-center border-b border-slate-200 pb-1">
                <span>1. Pembiayaan Bahan Material Konstruksi</span>
                <span className="font-bold text-slate-900">{formatRupiah(budgetBreakdownRecap.material)} ({budgetBreakdownRecap.matPercent.toFixed(1)}%)</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-1">
                <span>2. Pembayaran Upah / Gaji Tenaga Kerja Lapangan</span>
                <span className="font-bold text-slate-900">{formatRupiah(budgetBreakdownRecap.upah)} ({budgetBreakdownRecap.upahPercent.toFixed(1)}%)</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-1">
                <span>3. Pengadaan &amp; Biaya Sewa Peralatan Lapangan</span>
                <span className="font-bold text-slate-900">{formatRupiah(budgetBreakdownRecap.alat)} ({budgetBreakdownRecap.alatPercent.toFixed(1)}%)</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-1">
                <span>4. Keuntungan &amp; Biaya Overhead Kontraktor</span>
                <span className="font-bold text-slate-900">{formatRupiah(budgetBreakdownRecap.overhead)} ({budgetBreakdownRecap.ovPercent.toFixed(1)}%)</span>
              </div>
              {budgetBreakdownRecap.lainnya > 0 && (
                <div className="flex justify-between items-center pb-1">
                  <span>5. Administrasi / Pekerjaan Lumpsum Mandiri</span>
                  <span className="font-bold text-slate-900">{formatRupiah(budgetBreakdownRecap.lainnya)} ({budgetBreakdownRecap.lainPercent.toFixed(1)}%)</span>
                </div>
              )}
            </div>
          </div>

          {/* Legal sign-offs Block */}
          <div className="border border-slate-300 rounded-xl p-4 bg-slate-50 flex flex-col justify-between">
            <span className="text-[10px] uppercase font-extrabold text-slate-500 block tracking-wider text-center border border-slate-300 bg-slate-100 py-1 rounded">
              VALIDASI &amp; LEMBAR PERSETUJUAN
            </span>
            <div className="grid grid-cols-2 gap-4 text-[9px] text-slate-700 mt-3 text-center leading-normal">
              {/* Prepared By QS */}
              <div className="flex flex-col justify-between h-20">
                <span>Dipersiapkan Oleh,<br /><strong className="text-slate-900">Quantity Surveyor (QS)</strong></span>
                <div className="border-b border-slate-450 mx-3 mt-6"></div>
                <span className="mt-1">Ahmad Sudrajat<br />Tgl: ___________________</span>
              </div>
              
              {/* Approved By Representative */}
              <div className="flex flex-col justify-between h-20">
                <span>Disetujui Oleh,<br /><strong className="text-slate-900">Pemberi Tugas / Klien</strong></span>
                <div className="border-b border-slate-450 mx-3 mt-6"></div>
                <span className="mt-1">Direktur Proyek / Klien<br />Tgl: ___________________</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info stamp */}
        <div className="text-center font-mono text-[8px] text-slate-400 pt-5 border-t border-slate-250 leading-normal">
          Dokumen Laporan Anggaran Biaya Konstruksi (RAB) ini diterbitkan secara otomatisasi oleh Estimator Pro Construction CMS. <br />
          Sistem menjamin keakuratan berdasar rujukan koefisien fungsional SNI. Berlaku sebagai lampiran kontrak kerja sama proyek.
        </div>

      </div>
    </div>
  );
}
