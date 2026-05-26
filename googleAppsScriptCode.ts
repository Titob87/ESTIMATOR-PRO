/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Material, Upah, Alat, AHSP, RAB, UserRole, ResolvedAHSP, Vendor } from "../types";
import { getVendorReliabilityInfo } from "../utils/scoreHelper";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import {
  TrendingUp,
  HardHat,
  Wrench,
  Layers,
  Coins,
  Building,
  Truck,
  FileCheck2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Zap,
  Info,
  Star,
  Printer
} from "lucide-react";

interface DashboardViewProps {
  materials: Material[];
  wages: Upah[];
  tools: Alat[];
  ahspList: AHSP[];
  rabList: RAB[];
  resolvedAhspList: ResolvedAHSP[];
  role: UserRole;
  isCloudConnected: boolean;
  onNavigate: (tab: string) => void;
  vendors?: Vendor[];
}

export default function DashboardView({
  materials,
  wages,
  tools,
  ahspList,
  rabList,
  resolvedAhspList,
  role,
  isCloudConnected,
  onNavigate,
  vendors = []
}: DashboardViewProps) {
  // 1. Calculate Statistics
  const totalMaterialCount = materials.length;
  const totalVendorCount = useMemo(() => {
    const vendors = materials.map(m => m.vendor).filter(Boolean);
    return new Set(vendors).size;
  }, [materials]);

  const totalAhspCount = ahspList.length;

  const totalRabNominal = useMemo(() => {
    return rabList.reduce((acc, curr) => acc + curr.total, 0);
  }, [rabList]);

  // 2. Prepare Chart Data - RAB Cost breakdown bar chart
  const rabChartData = useMemo(() => {
    if (rabList.length === 0) return [];
    return rabList.map(item => ({
      name: item.namaPekerjaan.length > 20 ? item.namaPekerjaan.substring(0, 20) + "..." : item.namaPekerjaan,
      Total: item.total,
      "Harga Satuan": item.hargaSatuan,
      Volume: item.volume
    }));
  }, [rabList]);

  // 3. Prepare Material Category distribution for Pie Chart
  const categoryChartData = useMemo(() => {
    const counts: { [key: string]: number } = {};
    materials.forEach(r => {
      counts[r.kategori] = (counts[r.kategori] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({
      name: key,
      value: counts[key]
    }));
  }, [materials]);

  // 4. Prepare Material Price Range analysis (e.g. top expensive materials)
  const topExpensiveMaterials = useMemo(() => {
    return [...materials]
      .sort((a, b) => b.harga - a.harga)
      .slice(0, 5)
      .map(m => ({
        name: m.namaMaterial,
        price: m.harga,
        vendor: m.vendor
      }));
  }, [materials]);

  // Helper format currency
  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  const COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* PDF / Print Mode Only Header Block */}
      <div className="hidden print:block mb-8 border-b-2 border-slate-900 pb-5">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-indigo-650 font-mono">DOKUMEN INTEGRITAS ESTIMATOR - LAPORAN INTERNAL</span>
            <h1 className="text-2xl font-black text-slate-900 border-none tracking-tight mt-1">LAPORAN SUMMARY ESTIMASI ANGGARAN & METRIK PROYEK</h1>
            <p className="text-xs text-slate-500 font-mono mt-1.5 flex items-center gap-1.5">
              <span>Waktu Cetak: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} WIB</span>
              <span>&bull;</span>
              <span>Dibuat Oleh: Ahmad Sudrajat, Senior Quantity Surveyor</span>
            </p>
          </div>
          <div className="text-right">
            <div className="bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200">
              <span className="block text-[8px] font-bold text-slate-400 font-mono uppercase">PROYEK TERPILIH</span>
              <span className="text-xs font-black text-slate-800 font-sans">Pembangunan Mall Utama 2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Role Greeting & System Alert Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-slate-700/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden print:hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Role: {role}
            </span>
            {isCloudConnected ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Cloud Connected
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                Simulated Local DB
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight mt-2">
            Selamat Datang di Portal Quantity Surveyor
          </h1>
          <p className="text-slate-400 text-sm max-w-xl">
            Sistem manajemen estimasi terpadu untuk penyusunan database material, formulasi upah & alat, kalkulasi koefisien AHSP, otomatisasi RAB, serta kendali anggaran terpusat.
          </p>
        </div>
        <div className="flex flex-col gap-2 relative z-10 w-full md:w-auto">
          {role === "QS" && (
            <button
              onClick={() => onNavigate("ahsp")}
              className="flex items-center justify-center gap-2 bg-indigo-650 hover:bg-indigo-550 transition-colors px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg hover:shadow-indigo-600/20 cursor-pointer"
            >
              <Zap className="w-4 h-4" /> Formulasi Koefisien AHSP
            </button>
          )}
          {role === "Purchasing" && (
            <button
              onClick={() => onNavigate("material")}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 transition-colors px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg hover:shadow-emerald-600/20 cursor-pointer"
            >
              <Truck className="w-4 h-4" /> Update Info Vendor & Material
            </button>
          )}
          {role === "Admin" && (
            <button
              onClick={() => onNavigate("rab")}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" /> Manajemen Output RAB Proyek
            </button>
          )}
          
          <button
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700/80 border border-slate-705 text-white transition-all px-4 py-2.5 rounded-lg text-sm font-semibold shadow-lg hover:shadow-slate-800/10 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-indigo-400" /> Cetak Laporan PDF Proyek
          </button>

          <button
            onClick={() => onNavigate("gas-setup")}
            className="text-slate-300 hover:text-white transition-colors text-xs text-center md:text-right mt-1 underline cursor-pointer"
          >
            Pelajari integrasi Google Spreadsheet &rarr;
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-grid">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700">
          <div className="p-3 bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 rounded-xl font-medium">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Database Material</span>
            <div className="text-2xl font-bold text-slate-800 dark:text-white font-sans tracking-tight">{totalMaterialCount} <span className="text-xs text-slate-400 dark:text-slate-550 font-normal">item</span></div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Tersortir dinamis</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Vendor Material Terdata</span>
            <div className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">{totalVendorCount} <span className="text-xs text-slate-400 dark:text-slate-550 font-normal">distributor</span></div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Database terpusat</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700">
          <div className="p-3 bg-amber-50 dark:bg-amber-955/30 text-amber-600 dark:text-amber-400 rounded-xl">
            <HardHat className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Analisa Pekerjaan (AHSP)</span>
            <div className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">{totalAhspCount} <span className="text-xs text-slate-400 dark:text-slate-550 font-normal font-sans">AHS</span></div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Standar SNI Otomatis</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-xs border border-teal-100 dark:border-teal-900/40 bg-gradient-to-br from-white dark:from-slate-900 to-teal-50/20 dark:to-teal-950/10 flex items-center gap-4 transition-all hover:shadow-md hover:border-teal-200 dark:hover:border-teal-800">
          <div className="p-3 bg-teal-50 dark:bg-teal-955/30 text-teal-600 dark:text-teal-400 rounded-xl">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium font-sans">Estimasi Nilai Proyek (RAB)</span>
            <div className="text-xl font-extrabold text-teal-600 dark:text-teal-400 tracking-tight font-mono">{formatRupiah(totalRabNominal)}</div>
            <div className="text-[10px] text-teal-500 dark:text-teal-405 font-mono font-bold">Total Rekapitulasi RAB</div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-charts-grid">
        {/* Left: Recharts RAB Cost Distribution Column */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                Grafik Rekapitulasi Biaya per Item RAB
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Visualisasi kontribusi biaya pekerjaan terhadap anggaran total proyek</p>
            </div>
            <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded font-mono border border-transparent dark:border-slate-700">
              Chart.js / Recharts Engine
            </span>
          </div>

          <div className="h-72 w-full mt-2">
            {rabList.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rabChartData} margin={{ top: 10, right: 10, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} stroke="#cbd5e1" height={50} interval={0} angle={-15} textAnchor="end" />
                  <YAxis tickFormatter={(val) => `Rp ${val / 1000000}M`} tick={{ fontSize: 10, fill: "#64748b" }} stroke="#cbd5e1" />
                  <Tooltip
                    formatter={(value: any) => [formatRupiah(Number(value)), "Total Biaya"]}
                    contentStyle={{ borderRadius: "12px", border: "1.5px solid #e2e8f0" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, marginTop: 10 }} />
                  <Bar dataKey="Total" fill="#6366f1" radius={[4, 4, 0, 0]} name="Volume x Harga Satuan" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                <Layers className="w-8 h-8 mb-2 animate-pulse text-slate-300 dark:text-slate-600" />
                <p className="text-sm font-medium">RAB Kosong</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Tambahkan item pekerjaan di modul RAB untuk melihat grafik</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Pie Chart Material Categories */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              Komposisi Material
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Persentase sebaran item material konstruksi berdasarkan kategori utama</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center my-4 relative">
            {materials.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [`${value} Material`, "Jumlah"]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-1">
                  <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 leading-none">{materials.length}</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-400 font-bold uppercase tracking-wider leading-none">Koleksi Item</span>
                </div>
              </>
            ) : (
              <div className="text-slate-400 text-xs text-center py-8">Tidak ada data material</div>
            )}
          </div>

          <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1 text-xs">
            {categoryChartData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="text-slate-600 dark:text-slate-400 truncate">{item.name}</span>
                </div>
                <span className="font-mono font-medium text-slate-800 dark:text-slate-100">{item.value} item</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Vendor Reliability Board Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-xs" id="vendor-reliability-dashboard-showcase">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              Papan Peringkat Keandalan Vendor (Supplier Reliability)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Peringkat reputasi dinamis dihitung berdasarkan histori fluktuasi harga penawaran dan ketepatan pemenuhan jadwal pengiriman.
            </p>
          </div>
          <button
            onClick={() => onNavigate("material")}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-805 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100/65 dark:hover:bg-indigo-950/80 transition-colors px-3 py-1.5 rounded-lg shrink-0 cursor-pointer text-center"
          >
            Kelola Seluruh Vendor &rarr;
          </button>
        </div>

        {vendors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...vendors]
              .map(v => ({ ...v, info: getVendorReliabilityInfo(v.namaVendor) }))
              .sort((a, b) => b.info.rating - a.info.rating)
              .slice(0, 4)
              .map((v, idx) => {
                const isTop = idx === 0;
                return (
                  <div
                    key={v.id}
                    className={`p-4 rounded-xl border relative transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${
                      isTop
                        ? "bg-amber-50/40 dark:bg-amber-950/20 border-amber-200/60 dark:border-amber-900/40"
                        : "bg-slate-50/40 dark:bg-slate-950/10 border-slate-100 dark:border-slate-800"
                    }`}
                  >
                    {isTop && (
                      <span className="absolute -top-2.5 right-3 bg-amber-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1 animate-pulse">
                        🏆 Terbaik #1
                      </span>
                    )}
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono flex items-center justify-between mb-1.5">
                      <span>{v.id}</span>
                      <span className="bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-400 font-bold px-1.5 py-0.2 rounded text-[8px] uppercase">{v.kategori || "Bahan"}</span>
                    </div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-xs truncate" title={v.namaVendor}>
                      {v.namaVendor}
                    </h4>

                    {/* Overall Rating */}
                    <div className="flex items-center gap-1 mt-2 mb-3 bg-white/60 dark:bg-slate-950 p-1.5 rounded-lg border border-slate-150 dark:border-slate-800">
                      <span className="text-sm font-black text-slate-800 dark:text-slate-200">{v.info.rating.toFixed(1)}</span>
                      <div className="flex text-amber-500 text-xs tracking-tight">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={i < Math.round(v.info.rating) ? "text-amber-500" : "text-slate-200 dark:text-slate-800"}>
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="text-[9px] text-slate-400 dark:text-slate-505 font-mono ml-auto">({v.info.totalReviews} trans)</span>
                    </div>

                    <div className="space-y-1 text-[10px]">
                      <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                        <span>⚖️ Stabilitas Harga</span>
                        <div className="flex text-emerald-600 dark:text-emerald-450 tracking-tighter text-[9px]">
                          {Array.from({ length: v.info.stability }).map((_, i) => "★").join("")}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                        <span>⚡ Waktu Pengiriman</span>
                        <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{v.info.deliveryText}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-650 dark:text-slate-300 pt-1 border-t border-dashed border-slate-200 dark:border-slate-800 mt-1.5">
                        <span>Status</span>
                        <span className="inline-flex items-center gap-1 text-[9px] text-emerald-655 dark:text-emerald-400 font-bold">
                          <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span> {v.status || "Aktif"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="text-center py-6 bg-slate-50/50 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium font-sans">Belum ada vendor terdaftar untuk dianalisis</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-sans">Tambahkan vendor baru di tab Material Database untuk memformulasikan keandalan secara otomatis</p>
          </div>
        )}
      </div>
       {/* Bottom Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="dashboard-insights-grid">
        {/* Cost Analysis / Top Expensive Items */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                Daftar Material Harga Tertinggi
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Penting untuk purchasing dalam negosiasi volume besar</p>
            </div>
            <span className="text-[10px] bg-amber-50 dark:bg-amber-955/35 text-amber-700 dark:text-amber-400 px-2 py-1 rounded font-bold uppercase tracking-wider">
              Prioritas Utama
            </span>
          </div>

          <div className="space-y-3">
            {topExpensiveMaterials.map((item, idx) => (
              <div
                key={item.name + idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-50/55 dark:hover:bg-slate-950/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-orange-100 dark:bg-orange-950/45 text-orange-700 dark:text-orange-400 font-mono text-xs font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-100 truncate">{item.name}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1">
                      <Truck className="w-3 h-3" /> {item.vendor}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                  {formatRupiah(item.price)}
                </span>
              </div>
            ))}
            {topExpensiveMaterials.length === 0 && (
              <p className="text-slate-400 dark:text-slate-500 text-xs text-center py-4">Belum ada material terdaftar</p>
            )}
          </div>
        </div>

        {/* Quantity Surveyor Project Guidelines & Quick Simulation Details */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Sistem Analisis Koefisien Proyek
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Panduan integrasi andal Quantity Surveyor (QS) & Pelaksana Lapangan</p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/20 rounded-xl p-4 my-4 space-y-3 border border-slate-100 dark:border-slate-850">
            <div className="flex gap-2.5 items-start">
              <span className="bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold grow-0 shrink-0 mt-0.5">1</span>
              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Database Material & Harga Vendor</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 animate-fadeIn">Harga diinput oleh purchasing, otomatis diurutkan & di-feed langsung ke analisis koefisien AHSP.</p>
              </div>
            </div>
            <div className="flex gap-2.5 items-start">
              <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold grow-0 shrink-0 mt-0.5" >2</span >
              <div >
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300" >Formulasi AHSP SNI Terpadu</p >
                <p className="text-[11px] text-slate-500 dark:text-slate-405" >Gabungkan Tenaga Kerja, Material, & Alat dengan pengali koefisien. Overhead ditambahkan di bagian akhir.</p >
              </div >
            </div >
            <div className="flex gap-2.5 items-start" >
              <span className="bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold grow-0 shrink-0 mt-0.5" >3</span >
              <div >
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300" >Otomatisasi Penyusunan RAB</p >
                <p className="text-[11px] text-slate-500 dark:text-slate-405" >Pilih pekerjaan hasil kalkulasi AHSP, isi volume galian/pasangan, dan biarkan sistem menghitung total anggaran.</p >
              </div >
            </div >
          </div >

          <div className="flex flex-col sm:flex-row justify-between items-center p-3 bg-indigo-50/50 dark:bg-indigo-955/20 rounded-xl border border-indigo-100/50 dark:border-indigo-900/40 gap-2" >
            <div className="flex items-center gap-2" >
              <span className="p-1 px-2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono text-[10px] font-bold" >
                API VER 1.2
              </span >
              <span className="text-[10px] text-indigo-805 dark:text-indigo-300 font-medium" >
                Siap Dihubungkan ke Spreasheet Online!
              </span >
            </div >
            <button
              onClick={() => onNavigate("gas-setup")}
              className="flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-350 transition-colors shrink-0 cursor-pointer"
            >
              Lihat Caranya <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
