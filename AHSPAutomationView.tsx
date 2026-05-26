/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  Material,
  Upah,
  Alat,
  AHSP,
  RAB,
  ResolvedAHSP,
  UserRole,
  ServiceConfig,
  Vendor
} from "./types";
import {
  fetchFullDatabase,
  saveRecord,
  updateRecord as apiUpdateRecord,
  deleteRecord as apiDeleteRecord,
  resolveAHSP,
  getServiceConfig,
  saveServiceConfig,
  initLocalStorageSeed
} from "./services/apiService";

// Import Views
import DashboardView from "./components/DashboardView";
import MaterialDatabaseView from "./components/MaterialDatabaseView";
import AHSPAutomationView from "./components/AHSPAutomationView";
import RABAutomationView from "./components/RABAutomationView";
import AppsScriptSetupHub from "./components/AppsScriptSetupHub";
import VendorComparisonView from "./components/VendorComparisonView";

// Import Icons
import {
  Layers,
  Calculator,
  FileText,
  Settings,
  Menu,
  X,
  User,
  HardHat,
  Sun,
  Moon,
  CloudLightning,
  RefreshCw,
  Bell,
  HeartCrack,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Info,
  Scale,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Trash2,
  AlertTriangle
} from "lucide-react";

interface ToastMsg {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Secure Role-Based Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("estimator_pro_logged_in") === "true";
  });
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    return (localStorage.getItem("estimator_pro_role") as UserRole) || "Admin";
  });
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Database States
  const [materials, setMaterials] = useState<Material[]>([]);
  const [wages, setWages] = useState<Upah[]>([]);
  const [tools, setTools] = useState<Alat[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [ahspList, setAhspList] = useState<AHSP[]>([]);
  const [rabList, setRabList] = useState<RAB[]>([]);

  // Configuration and Connection status
  const [config, setConfig] = useState<ServiceConfig>({ appsScriptUrl: "", useLocalDatabase: true });
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTestingConnection, setIsTestingConnection] = useState<boolean>(false);

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  // Session-based delete confirmation states
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    itemName: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    itemName: "",
    onConfirm: () => {}
  });
  const [dontAskAgainDelete, setDontAskAgainDelete] = useState<boolean>(false);
  const [tempDontAskAgain, setTempDontAskAgain] = useState<boolean>(false);

  // Custom helper to call delete confirmation modal
  const requestDeleteConfirm = (itemName: string, message: string, onConfirm: () => void) => {
    if (dontAskAgainDelete) {
      onConfirm();
      return;
    }
    setTempDontAskAgain(false);
    setDeleteConfirmModal({
      isOpen: true,
      title: "Konfirmasi Penghapusan",
      description: message,
      itemName: itemName,
      onConfirm: onConfirm
    });
  };

  // Trigger toast helper
  const triggerToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(x => x.id !== id));
    }, 5000);
  };

  // On Mount: Load Settings, Seed Local Storage and retrieve database
  useEffect(() => {
    initLocalStorageSeed();
    const activeConfig = getServiceConfig();
    setConfig(activeConfig);
    setIsCloudConnected(!activeConfig.useLocalDatabase && !!activeConfig.appsScriptUrl);
    
    // Check dark mode preference
    const savedTheme = localStorage.getItem("ahs_rab_dark_theme");
    if (savedTheme === "true") {
      setIsDarkMode(true);
    }
  }, []);

  // Sync data whenever ActiveConfig or ActiveTab changes
  useEffect(() => {
    loadDatabase();
  }, [config]);

  // Read whole database from service trigger
  const loadDatabase = async () => {
    setIsLoading(true);
    try {
      const data = await fetchFullDatabase();
      setMaterials(data.materials);
      setWages(data.wages);
      setTools(data.tools);
      setVendors(data.vendors || []);
      setAhspList(data.ahsp);
      setRabList(data.rab);
    } catch (err: any) {
      triggerToast(err.message || "Gagal sinkronisasi data database.", "error");
      
      // Fallback to local index representation anyway so UI stays alive
      try {
        const localConfig = { ...config, useLocalDatabase: true };
        saveServiceConfig(localConfig);
        setConfig(localConfig);
        setIsCloudConnected(false);
      } catch {
        // ignore
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Derived Resolved AHSP list - resolves costs dynamically based on corresponding material/wage/tool prices
  const resolvedAhspList = useMemo<ResolvedAHSP[]>(() => {
    return ahspList.map(ahs => resolveAHSP(ahs, materials, wages, tools));
  }, [ahspList, materials, wages, tools]);

  // Action: Modify integration URL config
  const handleSaveConfig = (newConfig: ServiceConfig) => {
    saveServiceConfig(newConfig);
    setConfig(newConfig);
    setIsCloudConnected(!newConfig.useLocalDatabase && !!newConfig.appsScriptUrl);
  };

  // Action: Test GAS Web App connection in real-time
  const handleTestConnection = async () => {
    if (!config.appsScriptUrl) return;
    setIsTestingConnection(true);
    try {
      const response = await fetch(`${config.appsScriptUrl}?action=get_all`, {
        method: "GET",
        mode: "cors"
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Gagal akses.`);
      }
      const json = await response.json();
      if (json.status === "success" || json.materials) {
        // Switch off local mode since it succeeded
        const updatedConfig = { ...config, useLocalDatabase: false };
        saveServiceConfig(updatedConfig);
        setConfig(updatedConfig);
        setIsCloudConnected(true);

        // Update working states
        setMaterials(json.materials || []);
        setWages(json.wages || []);
        setTools(json.tools || []);
        setVendors(json.vendors || []);
        setAhspList(json.ahsp || []);
        setRabList(json.rab || []);

        triggerToast("Koneksi Google Spreadsheet & Apps Script BERHASIL terjalin! Data tersinkron.", "success");
      } else {
        throw new Error(json.message || "Tanggapan Apps Script tidak sesuai spek.");
      }
    } catch (err: any) {
      triggerToast(`Koneksi Gagal: ${err.message}. Periksa akses CORS di deployment Apps Script.`, "error");
    } finally {
      setIsTestingConnection(false);
    }
  };

  // Dynamic Dark Mode controller
  const handleToggleTheme = () => {
    const nextVal = !isDarkMode;
    setIsDarkMode(nextVal);
    localStorage.setItem("ahs_rab_dark_theme", nextVal ? "true" : "false");
  };

  // Secure Role authentication validator
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    let isValid = false;
    if (currentRole === "Admin" && passwordInput === "admin123") {
      isValid = true;
    } else if (currentRole === "QS" && passwordInput === "qs123") {
      isValid = true;
    } else if (currentRole === "Purchasing" && passwordInput === "purchasing123") {
      isValid = true;
    }

    if (isValid) {
      setIsLoggedIn(true);
      localStorage.setItem("estimator_pro_logged_in", "true");
      localStorage.setItem("estimator_pro_role", currentRole);
      
      // Select first allowed tab
      setActiveTab("dashboard");
      setPasswordInput("");
      setLoginError("");
      triggerToast(`Selamat datang! Sesi aktif sebagai role ${currentRole}.`, "success");
    } else {
      setLoginError("PIN / Kode Keamanan salah. Periksa kembali isian Anda.");
      triggerToast("Akses gagal: Sandi tidak cocok.", "error");
    }
  };

  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState<boolean>(false);

  // Handle logout and clear session state
  const handleLogout = () => {
    setIsLogoutConfirmOpen(true);
  };

  const confirmLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem("estimator_pro_logged_in");
    setPasswordInput("");
    setLoginError("");
    setActiveTab("dashboard");
    triggerToast("Sesi Anda telah berakhir.", "info");
    setIsLogoutConfirmOpen(false);
  };

  // Role Routing Guard to enforce access barriers
  useEffect(() => {
    if (!isLoggedIn) return;
    if (currentRole === "QS") {
      const restricted = ["gas-setup", "vendor-comparison"];
      if (restricted.includes(activeTab)) {
        setActiveTab("dashboard");
      }
    } else if (currentRole === "Purchasing") {
      const restricted = ["gas-setup", "ahsp", "rab"];
      if (restricted.includes(activeTab)) {
        setActiveTab("dashboard");
      }
    }
  }, [currentRole, activeTab, isLoggedIn]);

  // --- CRUD WRAPPER METHODS (PROXIES) ---

  // 1. Material
  const handleAddMaterial = async (payload: Omit<Material, "id" | "timestamp">) => {
    setIsLoading(true);
    try {
      const newItem = await saveRecord("DATABASE_MATERIAL", payload);
      setMaterials(prev => {
        const next = [...prev, newItem];
        next.sort((a, b) => {
          const catComp = a.kategori.localeCompare(b.kategori);
          if (catComp !== 0) return catComp;
          const subComp = a.subKategori.localeCompare(b.subKategori);
          if (subComp !== 0) return subComp;
          return a.namaMaterial.localeCompare(b.namaMaterial);
        });
        return next;
      });
      return newItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateMaterial = async (payload: Material) => {
    setIsLoading(true);
    try {
      const updated = await apiUpdateRecord("DATABASE_MATERIAL", payload);
      setMaterials(prev => prev.map(x => x.id === payload.id ? updated : x));
      return updated;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    setIsLoading(true);
    try {
      await apiDeleteRecord("DATABASE_MATERIAL", id);
      setMaterials(prev => prev.filter(x => x.id !== id));
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Upah
  const handleAddWage = async (payload: Omit<Upah, "id" | "timestamp">) => {
    setIsLoading(true);
    try {
      const newItem = await saveRecord("DATABASE_UPAH", payload);
      setWages(prev => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateWage = async (payload: Upah) => {
    setIsLoading(true);
    try {
      const updated = await apiUpdateRecord("DATABASE_UPAH", payload);
      setWages(prev => prev.map(x => x.id === payload.id ? updated : x));
      return updated;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteWage = async (id: string) => {
    setIsLoading(true);
    try {
      await apiDeleteRecord("DATABASE_UPAH", id);
      setWages(prev => prev.filter(x => x.id !== id));
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Alat
  const handleAddTool = async (payload: Omit<Alat, "id" | "timestamp">) => {
    setIsLoading(true);
    try {
      const newItem = await saveRecord("DATABASE_ALAT", payload);
      setTools(prev => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateTool = async (payload: Alat) => {
    setIsLoading(true);
    try {
      const updated = await apiUpdateRecord("DATABASE_ALAT", payload);
      setTools(prev => prev.map(x => x.id === payload.id ? updated : x));
      return updated;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTool = async (id: string) => {
    setIsLoading(true);
    try {
      await apiDeleteRecord("DATABASE_ALAT", id);
      setTools(prev => prev.filter(x => x.id !== id));
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 3b. Vendor
  const handleAddVendor = async (payload: Omit<Vendor, "id" | "timestamp">) => {
    setIsLoading(true);
    try {
      const newItem = await saveRecord("DATABASE_VENDOR", payload);
      setVendors(prev => {
        const next = [...prev, newItem];
        next.sort((a, b) => a.namaVendor.localeCompare(b.namaVendor));
        return next;
      });
      return newItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateVendor = async (payload: Vendor) => {
    setIsLoading(true);
    try {
      const updated = await apiUpdateRecord("DATABASE_VENDOR", payload);
      setVendors(prev => {
        const next = prev.map(x => x.id === payload.id ? updated : x);
        next.sort((a, b) => a.namaVendor.localeCompare(b.namaVendor));
        return next;
      });
      return updated;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteVendor = async (id: string) => {
    setIsLoading(true);
    try {
      await apiDeleteRecord("DATABASE_VENDOR", id);
      setVendors(prev => prev.filter(x => x.id !== id));
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 4. AHSP
  const handleAddAHSP = async (payload: Omit<AHSP, "id" | "timestamp">) => {
    setIsLoading(true);
    try {
      const newItem = await saveRecord("AHSP", payload);
      setAhspList(prev => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateAHSP = async (payload: AHSP) => {
    setIsLoading(true);
    try {
      const updatedItem = await apiUpdateRecord("AHSP", payload);
      setAhspList(prev => prev.map(x => x.id === payload.id ? updatedItem : x));
      return updatedItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAHSP = async (id: string) => {
    setIsLoading(true);
    try {
      await apiDeleteRecord("AHSP", id);
      setAhspList(prev => prev.filter(x => x.id !== id));
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 5. RAB
  const handleAddRAB = async (payload: Omit<RAB, "id" | "timestamp">) => {
    setIsLoading(true);
    try {
      const newItem = await saveRecord("RAB", payload);
      setRabList(prev => [...prev, newItem]);
      return newItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRAB = async (payload: RAB) => {
    setIsLoading(true);
    try {
      const updatedItem = await apiUpdateRecord("RAB", payload);
      setRabList(prev => prev.map(x => x.id === payload.id ? updatedItem : x));
      return updatedItem;
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRAB = async (id: string) => {
    setIsLoading(true);
    try {
      await apiDeleteRecord("RAB", id);
      setRabList(prev => prev.filter(x => x.id !== id));
    } catch (err: any) {
      triggerToast(err.message, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };


  if (!isLoggedIn) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 font-sans relative ${isDarkMode ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-850"}`}>
        {/* Ambient background decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.08),rgba(0,0,0,0))] pointer-events-none" />
        <div className="absolute top-5 right-5 z-10">
          <button
            onClick={handleToggleTheme}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-xl transition-colors cursor-pointer border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
            title="Ganti tema warna"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="w-full max-w-sm p-6 relative z-10">
          {/* Brand header matching layout branding */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-xl font-black text-white text-xl shadow-lg shadow-indigo-600/20 tracking-wider mb-4 animate-pulse">
              QS
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase leading-none">
              Estimator Pro
            </h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mt-1.5">
              Sistem Otomatisasi & Pengendalian Biaya
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-indigo-400">
                Otentikasi Kredensial
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal font-sans">
                Aplikasi ini terkunci. Pilih peran kerja Anda dan masukkan password keamanan PIN Anda.
              </p>
            </div>

            {loginError && (
              <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl p-3 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-450 shrink-0 mt-0.5" />
                <div className="text-[11px] font-semibold text-rose-800 dark:text-rose-400 leading-relaxed font-sans">
                  {loginError}
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-1.5">
                  Peran Pengguna (Workspace Role)
                </label>
                <div className="relative">
                  <select
                    value={currentRole}
                    onChange={(e) => {
                      setCurrentRole(e.target.value as UserRole);
                      setLoginError("");
                    }}
                    className="w-full text-xs font-semibold py-2.5 pl-3 pr-10 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-505 focus:ring-1 focus:ring-indigo-505 cursor-pointer appearance-none"
                  >
                    <option value="Admin">Admin (Otentikasi Utama)</option>
                    <option value="QS">Estimator / QS</option>
                    <option value="Purchasing">Purchasing Mode</option>
                  </select>
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider mb-1.5">
                  Sandi PIN Pengaman
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Masukkan password PIN..."
                    required
                    className="w-full text-xs font-mono py-2.5 pl-10 pr-10 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-505 focus:ring-1 focus:ring-indigo-505"
                  />
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="mt-1.5 text-[9px] text-slate-400 dark:text-slate-500 font-medium">
                  Contoh: <strong>{currentRole === "Admin" ? "admin123" : currentRole === "QS" ? "qs123" : "purchasing123"}</strong>
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold py-3 px-4 rounded-xl transition-all duration-150 flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Masuk Sistem Estimator Pro
              </button>
            </form>
          </div>

          <p className="text-center text-[10px] text-slate-450 dark:text-slate-500 mt-6 leading-relaxed">
            Sesi Anda dikelola secara lokal pada peramban web.<br />
            Semua perubahan disinkronkan sepenuhnya.
          </p>
        </div>

        {/* Dynamic global toast list for login view */}
        <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className={`p-4 rounded-xl shadow-xl border text-xs font-semibold flex items-start gap-3 pointer-events-auto transform transition-all duration-300 translate-y-0 ${
                toast.type === "success"
                  ? "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100"
                  : toast.type === "error"
                  ? "bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100"
                  : "bg-indigo-50 dark:bg-indigo-950 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-100"
              }`}
            >
              {toast.type === "success" && <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
              {toast.type === "error" && <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-450 shrink-0" />}
              {toast.type === "info" && <Info className="w-5 h-5 text-indigo-650 dark:text-indigo-400 shrink-0" />}
              <div className="flex-1 pr-1 font-sans text-xs leading-relaxed font-semibold">{toast.message}</div>
              <button
                onClick={() => setToasts(prev => prev.filter(x => x.id !== toast.id))}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold px-1 rounded-sm cursor-pointer text-sm"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex text-slate-800 transition-colors duration-300 font-sans ${isDarkMode ? "dark bg-slate-950 text-slate-100" : "bg-slate-50"}`}>
      
      {/* 1. SIDEBAR Navigation bar - Styled perfectly with the Professional Polish Theme */}
      <aside
        id="sidebar-menu"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white flex flex-col justify-between border-r border-slate-850 transition-transform duration-300 lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col flex-1">
          {/* Brand header matching layout design */}
          <div className="p-6 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-white shadow-lg select-none">
                  QS
                </div>
                <div>
                  <h1 className="text-sm font-bold tracking-tight text-white leading-none">ESTIMATOR PRO</h1>
                  <p className="text-[10px] text-slate-450 font-medium mt-1">Construction CMS v2.0</p>
                </div>
              </div>
              {/* Close trigger for mobile sizes */}
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* New Navigation Link List */}
          <nav className="flex-1 p-4 space-y-1">
            <button
              onClick={() => { setActiveTab("dashboard"); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors rounded-lg text-left cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              Dashboard
            </button>

            <button
              onClick={() => { setActiveTab("material"); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors rounded-lg text-left cursor-pointer ${
                activeTab === "material"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              Database Material
            </button>

            {/* Banding Harga Pemasok - Visible to Admin & Purchasing */}
            {(currentRole === "Admin" || currentRole === "Purchasing") && (
              <button
                onClick={() => { setActiveTab("vendor-comparison"); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors rounded-lg text-left cursor-pointer ${
                  activeTab === "vendor-comparison"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Scale className="w-4 h-4 shrink-0" />
                Banding Harga Pemasok
              </button>
            )}

            {/* Sistem AHSP - Visible to Admin & QS */}
            {(currentRole === "Admin" || currentRole === "QS") && (
              <button
                onClick={() => { setActiveTab("ahsp"); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors rounded-lg text-left cursor-pointer ${
                  activeTab === "ahsp"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Calculator className="w-4 h-4 shrink-0" />
                Sistem AHSP
              </button>
            )}

            {/* Penyusunan RAB - Visible to Admin & QS */}
            {(currentRole === "Admin" || currentRole === "QS") && (
              <button
                onClick={() => { setActiveTab("rab"); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors rounded-lg text-left cursor-pointer ${
                  activeTab === "rab"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                Penyusunan RAB
              </button>
            )}

            {/* Apps Script Setup - Visible to Admin only */}
            {currentRole === "Admin" && (
              <button
                onClick={() => { setActiveTab("gas-setup"); if (window.innerWidth < 1024) setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors rounded-lg text-left cursor-pointer ${
                  activeTab === "gas-setup"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Settings className="w-4 h-4 shrink-0" />
                Apps Script Setup
              </button>
            )}
          </nav>
        </div>

        {/* Sync Status block at bottom matching original theme */}
        <div className="p-4 bg-slate-950 mt-auto m-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-semibold text-slate-500">Spreadsheet Sync</span>
            <span className={`w-2 h-2 rounded-full ${isCloudConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`}></span>
          </div>
          <p className="text-xs text-slate-300 truncate font-mono">
            {isCloudConnected ? config.appsScriptUrl.substring(0, 30) + "..." : "local_storage_active.db"}
          </p>
        </div>
      </aside>

      {/* Main Contents container */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        
        {/* UPPER MAIN HEADER NAVBAR - Modernized with professional metadata */}
        <header
          id="header-navbar"
          className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-250 dark:border-slate-800 h-16 flex items-center justify-between px-6 shadow-sm"
        >
          {/* Sidebar toggler burger & active Project label */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 rounded-lg text-slate-600 lg:hidden hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-md flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-550 dark:text-slate-400">PROYEK:</span>
              <select className="bg-transparent text-xs font-bold outline-none text-slate-700 dark:text-slate-200 border-none p-0 cursor-pointer">
                <option value="mall">Pembangunan Mall Utama 2026</option>
                <option value="renovasi">Renovasi Kantor Wilayah VII</option>
                <option value="infrastruktur">Infrastruktur Jalan Lingkar Utama</option>
              </select>
            </div>
          </div>

          {/* User Profile Selector & Theme Toggles */}
          <div className="flex items-center gap-4">
            {/* Soft dark mode converter */}
            <button
              onClick={handleToggleTheme}
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white rounded-lg transition-colors cursor-pointer border border-slate-200 dark:border-slate-800"
              title="Ganti tema warna"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Live refresh query sync trigger */}
            <button
              onClick={loadDatabase}
              disabled={isLoading}
              className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white rounded-lg transition-colors cursor-pointer border border-slate-200 dark:border-slate-800"
              title="Ambil data terupdate"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-indigo-500" : ""}`} />
            </button>

            {/* Secure Logout and Session Termination button with Account switching details */}
            <button
              onClick={handleLogout}
              className="text-xs font-bold border border-rose-200 dark:border-rose-950/60 py-1.5 px-3 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-400 focus:outline-none cursor-pointer flex items-center gap-1.5 transition-colors"
              title="Keluar dari sesi dan beralih akun"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Sesi</span>
            </button>

            {/* Avatar block representing logged-in user details */}
            <div className="flex items-center gap-2 border-l border-slate-200 dark:border-indigo-950/60 pl-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {currentRole === "Admin" ? "Ahmad Sudrajat" : currentRole === "QS" ? "Budiman (QS)" : "Siti (Purchasing)"}
                </p>
                <p className="text-[10px] text-slate-500 font-medium">Senior Quantity Surveyor</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400 font-bold text-xs flex items-center justify-center">
                {currentRole === "Admin" ? "AS" : currentRole === "QS" ? "BD" : "ST"}
              </div>
            </div>
          </div>
        </header>

        {/* Real Content Screen View */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto pb-12 space-y-6">
          
          {/* Active fetching blocking overlay spinner */}
          {isLoading && (
            <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-2xs flex flex-col items-center justify-center">
              <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl shadow-xl flex items-center gap-4 border border-slate-100 dark:border-slate-800">
                <RefreshCw className="w-5 h-5 text-indigo-600 animate-spin" />
                <span className="text-xs font-bold text-slate-850 dark:text-slate-100">Sedang menyinkronkan data cloud spreadsheet...</span>
              </div>
            </div>
          )}

          {/* Actual Tabs Redirection Router view block */}
          {activeTab === "dashboard" && (
            <DashboardView
              materials={materials}
              wages={wages}
              tools={tools}
              ahspList={ahspList}
              rabList={rabList}
              resolvedAhspList={resolvedAhspList}
              role={currentRole}
              isCloudConnected={isCloudConnected}
              onNavigate={(tab) => setActiveTab(tab)}
              vendors={vendors}
            />
          )}

          {activeTab === "material" && (
            <MaterialDatabaseView
              materials={materials}
              wages={wages}
              tools={tools}
              vendors={vendors}
              role={currentRole}
              onAddMaterial={handleAddMaterial}
              onUpdateMaterial={handleUpdateMaterial}
              onDeleteMaterial={handleDeleteMaterial}
              onAddWage={handleAddWage}
              onUpdateWage={handleUpdateWage}
              onDeleteWage={handleDeleteWage}
              onAddTool={handleAddTool}
              onUpdateTool={handleUpdateTool}
              onDeleteTool={handleDeleteTool}
              onAddVendor={handleAddVendor}
              onUpdateVendor={handleUpdateVendor}
              onDeleteVendor={handleDeleteVendor}
              triggerToast={triggerToast}
              requestDeleteConfirm={requestDeleteConfirm}
            />
          )}

          {activeTab === "vendor-comparison" && (
            <VendorComparisonView
              materials={materials}
              vendors={vendors}
              triggerToast={triggerToast}
            />
          )}

          {activeTab === "ahsp" && (
            <AHSPAutomationView
              materials={materials}
              wages={wages}
              tools={tools}
              ahspList={ahspList}
              resolvedAhspList={resolvedAhspList}
              role={currentRole}
              onAddAHSP={handleAddAHSP}
              onUpdateAHSP={handleUpdateAHSP}
              onDeleteAHSP={handleDeleteAHSP}
              triggerToast={triggerToast}
              requestDeleteConfirm={requestDeleteConfirm}
            />
          )}

          {activeTab === "rab" && (
            <RABAutomationView
              rabList={rabList}
              resolvedAhspList={resolvedAhspList}
              role={currentRole}
              onAddRAB={handleAddRAB}
              onUpdateRAB={handleUpdateRAB}
              onDeleteRAB={handleDeleteRAB}
              triggerToast={triggerToast}
              requestDeleteConfirm={requestDeleteConfirm}
            />
          )}

          {activeTab === "gas-setup" && (
            <AppsScriptSetupHub
              config={config}
              onSaveConfig={handleSaveConfig}
              onTestConnection={handleTestConnection}
              isTestingConnection={isTestingConnection}
              triggerToast={triggerToast}
            />
          )}
        </main>

        {/* Bottom Status Bar matching Design HTML exactly */}
        <footer className="h-10 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              Connected to Google Apps Script API
            </span>
            <span className="border-l border-slate-200 dark:border-slate-805 pl-4 hidden sm:inline">Last Sync: 12 Oct 2023, 14:45 WIB</span>
          </div>
          <div className="flex items-center gap-4 font-mono">
            <span>Database: construction_primary_v{isCloudConnected ? "2" : "1"}</span>
            <span className="text-indigo-650 dark:text-indigo-400 font-bold uppercase tracking-widest">v2.0.1 PRO</span>
          </div>
        </footer>
      </div>

      {/* RENDER TOAST NOTIFICATIONS POPUP IN LOWER RIGHT - Styled perfectly */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`p-4 rounded-xl shadow-xl border text-xs font-semibold flex items-start gap-3 pointer-events-auto transform transition-all duration-300 translate-y-0 ${
              toast.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100"
                : toast.type === "error"
                ? "bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100"
                : "bg-indigo-50 dark:bg-indigo-950 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-100"
            }`}
          >
            {toast.type === "success" && <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
            {toast.type === "error" && <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-indigo-650 dark:text-indigo-400 shrink-0" />}
            
            <div className="flex-1 pr-1 font-sans text-xs leading-relaxed font-semibold">
              {toast.message}
            </div>
            
            <button
              onClick={() => setToasts(prev => prev.filter(x => x.id !== toast.id))}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold px-1 rounded-sm cursor-pointer text-sm"
              aria-label="Tutup"
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      {/* CUSTOM CONFIRMATION MODAL POP-UP */}
      {deleteConfirmModal.isOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-55">
          {/* Backdrop screen */}
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 animate-fade-in-backdrop"
            onClick={() => setDeleteConfirmModal(prev => ({ ...prev, isOpen: false }))}
          />
          
          {/* Modal Container Card with premium styling */}
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 overflow-hidden transform transition-all duration-300 animate-fade-in">
            {/* Upper red accent stripe */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 to-amber-500" />
            
            <div className="flex items-start gap-4 mt-2">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl text-rose-600 dark:text-rose-450 shrink-0">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-2 flex-1">
                <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white">
                  {deleteConfirmModal.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                  Apakah Anda yakin ingin menghapus <strong className="text-slate-950 dark:text-white font-black font-sans">"{deleteConfirmModal.itemName}"</strong> dari database? Tindakan ini tidak dapat dibatalkan.
                </p>
                {deleteConfirmModal.description && deleteConfirmModal.description !== deleteConfirmModal.itemName && (
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-normal font-medium bg-slate-50 dark:bg-slate-950/30 p-2 rounded-lg font-sans">
                    {deleteConfirmModal.description}
                  </p>
                )}
              </div>
            </div>

            {/* Checkbox section for session preference */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center">
              <label className="inline-flex items-center gap-2 px-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={tempDontAskAgain}
                  onChange={(e) => setTempDontAskAgain(e.target.checked)}
                  className="w-4 h-4 rounded-md border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-505 dark:bg-slate-950"
                />
                <span className="text-[11px] font-bold text-slate-500 hover:text-slate-705 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
                  Jangan tanya lagi untuk sesi ini
                </span>
              </label>
            </div>

            {/* Action buttons list */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                onClick={() => setDeleteConfirmModal(prev => ({ ...prev, isOpen: false }))}
              >
                Batal
              </button>
              <button
                type="button"
                className="px-4.5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                onClick={() => {
                  if (tempDontAskAgain) {
                    setDontAskAgainDelete(true);
                  }
                  deleteConfirmModal.onConfirm();
                  setDeleteConfirmModal(prev => ({ ...prev, isOpen: false }));
                }}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM LOGOUT CONFIRMATION MODAL POP-UP */}
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-55">
          {/* Backdrop screen */}
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 animate-fade-in-backdrop"
            onClick={() => setIsLogoutConfirmOpen(false)}
          />
          
          {/* Modal Container Card */}
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 overflow-hidden transform transition-all duration-300 animate-fade-in">
            {/* Visual Red Accent line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-600" />
            
            <div className="flex items-start gap-4 mt-2">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl text-rose-600 dark:text-rose-400 shrink-0">
                <LogOut className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white">
                  Konfirmasi Keluar
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                  Apakah Anda yakin ingin keluar dari sesi Estimator Pro saat ini?
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                onClick={() => setIsLogoutConfirmOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="px-4.5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                onClick={confirmLogout}
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
