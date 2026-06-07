import { useState, useEffect, useMemo } from "react";
import { 
  Calculator, 
  ShoppingCart, 
  MapPin, 
  Sparkles, 
  RefreshCw, 
  TrendingUp, 
  Coins, 
  ChevronRight, 
  Info, 
  X, 
  Plus, 
  Minus, 
  Save, 
  Trash2, 
  HelpCircle, 
  CheckCircle, 
  History,
  AlertCircle
} from "lucide-react";

import { DEFAULT_HOME_COUNTRIES, OFFLINE_DESTINATIONS, CATEGORY_COLORS } from "./data";
import { Country, GroceryItem, ConversionHistory, AICoachResponse } from "./types";

export default function App() {
  // Region/Country States
  const [homeCountries] = useState<Country[]>(DEFAULT_HOME_COUNTRIES);
  const [selectedHomeIndex, setSelectedHomeIndex] = useState<number>(0);
  const homeCountry = homeCountries[selectedHomeIndex];

  const destinations = OFFLINE_DESTINATIONS;
  const [selectedDestIndex, setSelectedDestIndex] = useState<number>(0);
  const destConfig = destinations[selectedDestIndex];

  // AI Connection State
  const [customInstructions, setCustomInstructions] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<AICoachResponse | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Conversion calculator input states
  // We type in active currency. Active can be "HOME" or "DEST"
  const [activeCurrencyMode, setActiveCurrencyMode] = useState<"HOME" | "DEST">("HOME");
  const [amountString, setAmountString] = useState<string>("100");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Result display state: "itemized" (how many can i buy) vs "basket" (combined shopping basket list)
  const [viewMode, setViewMode] = useState<"itemized" | "basket">("itemized");

  // Shopping cart dictionary: { itemName: quantity }
  const [basket, setBasket] = useState<Record<string, number>>({});

  // History states
  const [historyList, setHistoryList] = useState<ConversionHistory[]>([]);
  const [savedSuccessMessage, setSavedSuccessMessage] = useState<string | null>(null);

  // Auto scroll/focus visual assist
  const [notifMessage, setNotifMessage] = useState<string | null>(null);

  // Rate Calculations (Fallback Offline vs Active AI Rates)
  const exchangeRate = useMemo(() => {
    if (aiResponse && aiResponse.exchangeRate) {
      return aiResponse.exchangeRate; // 1 unit of Dest Currency = X unit of Home Currency
    }
    
    // Calculate via cross rate using USD as intermediate standard
    const usdToHome = getUSDToHomeFactor(homeCountry.currency);
    const usdToDest = destConfig.rateToUSD;
    
    // 1 unit of dest currency = (1 / usdToDest) * usdToHome in home currency
    return (1 / usdToDest) * usdToHome;
  }, [aiResponse, homeCountry.currency, destConfig.rateToUSD]);

  // Helper conversion factors to format values in MYR / SGD / etc.
  function getUSDToHomeFactor(currencyCode: string): number {
    switch(currencyCode) {
      case "MYR": return 4.71;
      case "SGD": return 1.35;
      case "IDR": return 16250;
      case "BND": return 1.35;
      default: return 1.0;
    }
  }

  // Calculate inputs
  const calculatedValues = useMemo(() => {
    const inputNum = parseFloat(amountString) || 0;
    let amountInHome = 0;
    let amountInDest = 0;

    if (activeCurrencyMode === "HOME") {
      amountInHome = inputNum;
      amountInDest = exchangeRate > 0 ? (inputNum / exchangeRate) : 0;
    } else {
      amountInDest = inputNum;
      amountInHome = inputNum * exchangeRate;
    }

    return {
      homeAmount: amountInHome,
      destAmount: amountInDest
    };
  }, [amountString, activeCurrencyMode, exchangeRate]);

  // Current list of grocery items based on selected destination (preloaded or fetched AI)
  const currentGroceryItems = useMemo<GroceryItem[]>(() => {
    if (aiResponse && aiResponse.localGroceries && aiResponse.localGroceries.length > 0) {
      return aiResponse.localGroceries;
    }

    // Fallback: Translate OFFLINE_DESTINATIONS items based on computed rate
    return destConfig.items.map(item => {
      const priceDest = item.priceLocal;
      const priceHome = priceDest * exchangeRate;
      return {
        itemName: item.name,
        itemLocalName: item.localName,
        category: item.category,
        priceInDestCurrency: priceDest,
        priceInHomeCurrency: priceHome,
        description: item.description
      };
    });
  }, [aiResponse, destConfig, exchangeRate]);

  // Filter grocery items by search
  const filteredGroceries = useMemo(() => {
    if (!searchQuery.trim()) return currentGroceryItems;
    const query = searchQuery.toLowerCase();
    return currentGroceryItems.filter(item => 
      item.itemName.toLowerCase().includes(query) || 
      item.itemLocalName.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  }, [currentGroceryItems, searchQuery]);

  // Clear AI states when destination changes to avoid stale data
  useEffect(() => {
    setAiResponse(null);
    setAiError(null);
    setBasket({});
    setSearchQuery("");
  }, [selectedDestIndex]);

  // Load calculations saved in localStorage if any on load
  useEffect(() => {
    try {
      const stored = localStorage.getItem("travel_grocery_history");
      if (stored) {
        setHistoryList(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Could not load history from local storage", e);
    }
  }, []);

  // Save history helper
  const saveToHistory = () => {
    const homeAmtStr = `${homeCountry.symbol} ${calculatedValues.homeAmount.toFixed(2)}`;
    const destAmtStr = `${destConfig.symbol}${calculatedValues.destAmount.toFixed(0)}`;
    
    // Find highest density/favorite buy item to describe
    let favoriteStr = "Nilai setara perolehan runcit";
    if (currentGroceryItems.length > 0) {
      const fallbackItem = currentGroceryItems[0];
      const quantity = Math.floor(calculatedValues.destAmount / fallbackItem.priceInDestCurrency);
      favoriteStr = `${quantity}x ${fallbackItem.itemName}`;
    }

    const newItem: ConversionHistory = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }),
      homeCountry: homeCountry.name,
      homeCurrency: homeCountry.currency,
      destCountry: destConfig.name,
      destCurrency: destConfig.currency,
      amountInDest: calculatedValues.destAmount,
      amountInHome: calculatedValues.homeAmount,
      equivalentItemText: favoriteStr
    };

    const updated = [newItem, ...historyList].slice(0, 15);
    setHistoryList(updated);
    try {
      localStorage.setItem("travel_grocery_history", JSON.stringify(updated));
    } catch (e) {}

    setSavedSuccessMessage("Pengiraan berjaya disimpan!");
    setTimeout(() => setSavedSuccessMessage(null), 3000);
  };

  const deleteHistoryItem = (id: string) => {
    const updated = historyList.filter(item => item.id !== id);
    setHistoryList(updated);
    try {
      localStorage.setItem("travel_grocery_history", JSON.stringify(updated));
    } catch (e) {}
  };

  const clearHistory = () => {
    setHistoryList([]);
    try {
      localStorage.removeItem("travel_grocery_history");
    } catch (e) {}
  };

  // Safe fetch function to contact the AI server back-end
  const fetchAIGroceryIntelligence = async () => {
    setIsLoadingAI(true);
    setAiError(null);
    try {
      const response = await fetch("/api/gemini/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeCountry: homeCountry.name,
          homeCurrency: homeCountry.currency,
          destCountry: destConfig.name,
          destCurrency: destConfig.currency,
          customInstructions: customInstructions
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Ralat pelayan semasa menghubungi AI.");
      }

      const data: AICoachResponse = await response.json();
      setAiResponse(data);
      triggerSplashMessage("Kecerdasan AI Gemini Berjaya Dikemas kini!");
    } catch (error: any) {
      console.error(error);
      setAiError(error.message || "Gagal menyambung ke Enjin Kepintaran AI. Sila semak sambungan rangkaian atau kekunci API di Settings.");
    } finally {
      setIsLoadingAI(false);
    }
  };

  const triggerSplashMessage = (msg: string) => {
    setNotifMessage(msg);
    setTimeout(() => setNotifMessage(null), 3500);
  };

  // Keyboard simulator handler
  const handleKeyboardPress = (val: string) => {
    if (val === "CLR") {
      setAmountString("0");
    } else if (val === "BACK") {
      setAmountString(prev => prev.length > 1 ? prev.slice(0, -1) : "0");
    } else if (val === ".") {
      if (!amountString.includes(".")) {
        setAmountString(prev => prev + ".");
      }
    } else {
      // numbers
      setAmountString(prev => {
        if (prev === "0") return val;
        // Limit digit lengths for cleaner UI representation
        if (prev.replace(".", "").length >= 8) return prev;
        return prev + val;
      });
    }
  };

  // Direct numeric input box handler
  const handleInputChange = (val: string) => {
    // Only allow numerals and optionally 1 period
    const sanitized = val.replace(/[^0-9.]/g, "");
    setAmountString(sanitized || "0");
  };

  // Basket total calculation
  const basketTotals = useMemo(() => {
    let totalDest = 0;
    let totalItemsCount = 0;

    Object.entries(basket).forEach(([itemName, qtyValue]) => {
      const qty = qtyValue as number;
      const matchingItem = currentGroceryItems.find(i => i.itemName === itemName);
      if (matchingItem && qty > 0) {
        totalDest += matchingItem.priceInDestCurrency * qty;
        totalItemsCount += qty;
      }
    });

    const totalHome = totalDest * exchangeRate;

    return {
      totalDest,
      totalHome,
      totalItemsCount
    };
  }, [basket, currentGroceryItems, exchangeRate]);

  // Update basket item quantity
  const updateBasketQty = (itemName: string, change: number) => {
    setBasket(prev => {
      const currentQty = prev[itemName] || 0;
      const newQty = Math.max(0, currentQty + change);
      return {
        ...prev,
        [itemName]: newQty
      };
    });
  };

  const clearBasket = () => {
    setBasket({});
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col text-slate-800 antialiased selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Dynamic Popups for high polish */}
      {notifMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-indigo-600 text-white text-sm font-semibold px-6 py-3 rounded-full shadow-lg flex items-center gap-2 border border-indigo-400 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>{notifMessage}</span>
        </div>
      )}

      {/* Main Header navigation under "Professional Polish" layout */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-center sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-600 to-indigo-700 p-2.5 rounded-xl text-white shadow-md shadow-indigo-100">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 font-display tracking-tight">Kalkulator Runcit Pelancong</h1>
              <span className="text-[10px] bg-amber-500/10 text-amber-700 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider animate-pulse">
                v1.2 Live AI
              </span>
            </div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              Pembantu Belanja & Kuasa Beli Luar Negara
            </p>
          </div>
        </div>

        {/* Current Conversion Info Pill */}
        <div className="flex flex-wrap items-center gap-4 mt-3 sm:mt-0">
          <div className="bg-slate-50 rounded-xl px-4 py-2 border border-slate-100 text-right hidden md:block">
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Asal &gt; Melawat</span>
            <span className="text-sm font-bold text-indigo-600">
              {homeCountry.flag} {homeCountry.currency} &rarr; {destConfig.flag} {destConfig.currency}
            </span>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-2 text-right">
            <span className="block text-[10px] text-indigo-500 font-bold uppercase tracking-wide">Kadar Sedia Ada</span>
            <span className="text-sm font-bold text-indigo-900">
              1 {destConfig.currency} = {homeCountry.symbol} {exchangeRate.toLocaleString('ms-MY', { maximumFractionDigits: exchangeRate < 1 ? 4 : 2 })}
            </span>
          </div>
        </div>
      </nav>

      {/* Main Content Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (Control Panel, Core Calculator & Keypad): 5 spans */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Section A: Selection of travel states */}
          <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200" id="country_selector_card">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              Sediakan Negara &amp; Destinasi Anda
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              {/* Home Country select */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5">Negara Asal (Mata Wang)</label>
                <div className="relative">
                  <select 
                    value={selectedHomeIndex}
                    onChange={(e) => {
                      setSelectedHomeIndex(parseInt(e.target.value));
                      triggerSplashMessage(`Mata Wang Asal ditukar ke ${homeCountries[parseInt(e.target.value)].currency}`);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-3 pr-8 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
                  >
                    {homeCountries.map((c, idx) => (
                      <option key={c.code} value={idx}>
                        {c.flag} {c.name} ({c.currency})
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500 font-bold">
                    &darr;
                  </div>
                </div>
              </div>

              {/* Destination Country select */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5">Negara Dilawat</label>
                <div className="relative">
                  <select 
                    value={selectedDestIndex}
                    onChange={(e) => {
                      setSelectedDestIndex(parseInt(e.target.value));
                      triggerSplashMessage(`Destinasi ditukar ke ${destinations[parseInt(e.target.value)].name}`);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-3 pr-8 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
                  >
                    {destinations.map((d, idx) => (
                      <option key={d.name} value={idx}>
                        {d.flag} {d.name} ({d.currency})
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500 font-bold">
                    &darr;
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section B: Conversional Math Terminal Display */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-4">
            
            {/* Input toggle tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => {
                  setActiveCurrencyMode("HOME");
                  setAmountString("100");
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeCurrencyMode === "HOME" 
                    ? "bg-white text-indigo-700 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Isi Amaun Mata Wang Asal ({homeCountry.currency})
              </button>
              <button
                onClick={() => {
                  setActiveCurrencyMode("DEST");
                  setAmountString(destConfig.items[0]?.priceLocal.toString() || "100");
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeCurrencyMode === "DEST" 
                    ? "bg-white text-indigo-700 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Isi Amaun Mata Wang Asing ({destConfig.currency})
              </button>
            </div>

            {/* Simulated Live Input Box */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col gap-1.5 relative group">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                  {activeCurrencyMode === "HOME" ? "PENGASASAN BELANJA ANDA" : "HARGA BARANG DI KEDAI ASING"}
                </span>
                <span className="text-xs font-bold text-slate-800 bg-slate-200 px-2.5 py-0.5 rounded-md">
                  {activeCurrencyMode === "HOME" ? homeCountry.currency : destConfig.currency}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-2xl font-black text-slate-400 font-display">
                  {activeCurrencyMode === "HOME" ? homeCountry.symbol : destConfig.symbol}
                </span>
                <input
                  type="text"
                  value={amountString}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className="w-full bg-transparent text-3xl font-black text-slate-900 outline-none focus:ring-0 border-none p-0 font-display"
                  placeholder="0.00"
                />
                {amountString !== "0" && (
                  <button 
                    onClick={() => setAmountString("0")}
                    className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-full"
                    title="Padam Semua"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Dynamic result display logic */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
              
              {/* Output Result Block */}
              <div className="p-3.5 bg-indigo-600 text-white rounded-xl flex flex-col justify-between shadow-md">
                <span className="text-[10px] font-bold text-indigo-100 uppercase tracking-widest block mb-1">
                  {activeCurrencyMode === "HOME" ? "Nilai Hasil Tukaran" : "Kos Tanah Air"}
                </span>
                <div>
                  <p className="text-3xl font-black font-display tracking-tight">
                    {activeCurrencyMode === "HOME" ? destConfig.symbol : homeCountry.symbol}&nbsp;
                    {activeCurrencyMode === "HOME" 
                      ? Math.round(calculatedValues.destAmount).toLocaleString("ms-MY") 
                      : calculatedValues.homeAmount.toLocaleString("ms-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] font-medium text-indigo-200 mt-1">
                    {activeCurrencyMode === "HOME" 
                      ? `Genap kepingan ${destConfig.currency}` 
                      : `Setara belanja ${homeCountry.currency}`}
                  </p>
                </div>
              </div>

              {/* Intuitive Value indicator */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                    Petunjuk Kuasa Beli
                  </span>
                  <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                    Nilai ini setara dengan pembelian kira-kira:
                  </p>
                  <p className="text-sm font-bold text-indigo-700 mt-1 flex items-center gap-1">
                    {currentGroceryItems.length > 0 ? (
                      <>
                        <span className="inline-block px-1.5 py-0.5 bg-indigo-100 text-indigo-800 rounded font-black">
                          {Math.floor(calculatedValues.destAmount / (currentGroceryItems[0].priceInDestCurrency || 1))}x
                        </span>
                        <span>{currentGroceryItems[0].itemName}</span>
                      </>
                    ) : (
                      "Tiada maklumat"
                    )}
                  </p>
                </div>

                <button
                  onClick={saveToHistory}
                  disabled={parseFloat(amountString) <= 0}
                  className="w-full mt-3 bg-slate-800 text-white hover:bg-slate-900 disabled:bg-slate-200 disabled:text-slate-400 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Pengiraan
                </button>
              </div>

            </div>

            {/* Quick action buttons & built-in numeric calculator pad */}
            <div className="border-t border-slate-100 pt-3">
              <div className="grid grid-cols-3 gap-2">
                {/* Pad Buttons */}
                {["7", "8", "9", "4", "5", "6", "1", "2", "3"].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleKeyboardPress(num)}
                    className="h-11 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 font-bold text-slate-700 text-base transition-all calc-btn-active cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
                
                {/* Utility pads */}
                <button
                  onClick={() => handleKeyboardPress("CLR")}
                  className="h-11 flex items-center justify-center rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-all calc-btn-active cursor-pointer"
                >
                  FORMAT
                </button>
                <button
                  onClick={() => handleKeyboardPress("0")}
                  className="h-11 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-200 font-bold text-slate-700 text-base transition-all calc-btn-active cursor-pointer"
                >
                  0
                </button>
                <button
                  onClick={() => handleKeyboardPress("BACK")}
                  className="h-11 flex items-center justify-center rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold text-xs transition-all calc-btn-active cursor-pointer"
                >
                  PADAM
                </button>
              </div>
            </div>

            {/* Small Quick-Multiplier helper */}
            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl text-xs font-semibold text-slate-600">
              <span>Gandaan Pantas:</span>
              <div className="flex gap-1.5">
                {[5, 10, 50, 100, 500].map((multi) => (
                  <button
                    key={multi}
                    onClick={() => {
                      setAmountString(multi.toString());
                      triggerSplashMessage(`Amaun ditetapkan ke ${multi}`);
                    }}
                    className="px-2 py-1 bg-white border border-slate-200 hover:border-indigo-500 hover:text-indigo-600 rounded font-bold transition-all text-[11px]"
                  >
                    {multi}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Section C: Gemini AI Coach Module */}
          <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 text-white p-5 rounded-2xl shadow-md border border-indigo-900/30 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-500/20 rounded-lg border border-indigo-400/30">
                  <Sparkles className="w-5 h-5 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight font-display flex items-center gap-1.5 text-white">
                    Pemandu Kembara AI Gemini
                  </h3>
                  <p className="text-[10px] text-indigo-200 font-semibold uppercase tracking-wider">
                    Dapatkan Kos Runcit Sebenar &amp; Maklumat Kuasa Beli
                  </p>
                </div>
              </div>
              <span className="text-[9px] bg-indigo-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                Real-Time
              </span>
            </div>

            <p className="text-xs text-indigo-100 leading-relaxed">
              Mahu anggaran kos pasaraya tepat di <strong className="text-white">{destConfig.name}</strong>? Hubungi AI Gemini untuk menterjemah mata wang asing kepada kos snek, bento tempatan serta tips survival ekonomi pelancongan!
            </p>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase font-bold tracking-wider text-indigo-300">
                Arahan Khas Pelancong (Opsional):
              </label>
              <textarea 
                placeholder="cth: Saya travel bajet backpacker / Cari snek halal / Berpantang gluten / Hanya kedai runcit murah sahaja..."
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                className="w-full rounded-xl bg-slate-800 border border-slate-700 p-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans leading-relaxed resize-none h-16"
              />
            </div>

            {aiError && (
              <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl flex items-start gap-2 text-xs text-red-200">
                <AlertCircle className="w-4 h-4 text-red-400 flex-none self-start mt-0.5" />
                <span>{aiError}</span>
              </div>
            )}

            <button
              onClick={fetchAIGroceryIntelligence}
              disabled={isLoadingAI}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 disabled:from-slate-700 disabled:to-slate-800 py-3 rounded-xl font-bold text-xs text-slate-900 disabled:text-slate-400 tracking-wide transition-all uppercase flex items-center justify-center gap-2 glow-emerald cursor-pointer"
            >
              {isLoadingAI ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-800" />
                  <span>Sedang Menganalisis Pasaraya {destConfig.name}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-slate-900" />
                  <span>Dapatkan Analisis Pintar AI ({destConfig.name})</span>
                </>
              )}
            </button>

            {aiResponse && (
              <div className="bg-indigo-900/40 border border-indigo-400/20 p-3 rounded-xl flex items-center justify-between text-xs text-indigo-100">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Laporan Pintar AI untuk {destConfig.name} aktif!</span>
                </div>
                <button 
                  onClick={() => {
                    setAiResponse(null);
                    triggerSplashMessage("Kembali ke kadar piawai.");
                  }}
                  className="text-amber-300 hover:text-white font-bold"
                >
                  Padam AI
                </button>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (Detailed buying patterns & itemized cards): 7 spans */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Section D: View Toggles & Header of what to buy */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Analisis Kuasa Beli {destConfig.name}
              </span>
              <h2 className="text-xl font-black text-slate-900 font-display mt-1.5">
                Apa yang boleh anda beli di {destConfig.name}?
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Sains nilai bandingan berasaskan kuasa beli {homeCountry.symbol} {calculatedValues.homeAmount.toLocaleString("ms-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} anda.
              </p>
            </div>

            {/* Tab switchers */}
            <div className="flex bg-slate-100 p-1 rounded-xl self-stretch sm:self-auto">
              <button
                onClick={() => setViewMode("itemized")}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  viewMode === "itemized"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Coins className="w-3.5 h-3.5" />
                Dua Barangan (Individual)
              </button>
              <button
                onClick={() => setViewMode("basket")}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 relative ${
                  viewMode === "basket"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                Bakul Belanja ({basketTotals.totalItemsCount})
                {basketTotals.totalItemsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-black w-4.5 h-4.5 flex items-center justify-center rounded-full border border-white">
                    {basketTotals.totalItemsCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* AI Response insights banner if response is active */}
          {(aiResponse || destConfig) && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Indeks Perbandingan Kuasa Beli Pelancong
              </h3>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
                <p className="text-slate-700 leading-relaxed font-medium">
                  {aiResponse ? aiResponse.purchasingPowerIndex : (
                    `Secara amnya, harga barangan asas di pasaraya sekitar ${destConfig.name} adalah berbeza mengikut kategori. Secara purata, barangan runcit dan makanan sedia dimakan adalah berpatutan untuk pelancong ${homeCountry.name} jika anda bijak memilih jenama label pasar raya tempatan berbanding kedai serbaneka premium di tengah bandar metropolitan.`
                  )}
                </p>
              </div>

              {/* Tips Container if available */}
              {((aiResponse && aiResponse.touristTips) || destConfig) && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                    💡 Tips Penjimatan Belanja Runcit di {destConfig.name}:
                  </h4>
                  <ul className="space-y-2">
                    {(aiResponse ? aiResponse.touristTips : [
                      "Beli barangan runcit di pasar raya rantaian tempatan berskala sederhana berbanding kedai serbaneka tarikan pelancong.",
                      "Cari label rumah-pasar-raya (Private Labels) yang selalunya 25% hingga 40% lebih murah daripada barangan jenama utama.",
                      "Bagi makanan sedia dimakan (bento), kunjungi pasar raya 1-2 jam sebelum waktu tutup untuk menikmati potongan harga diskaun sehingga 50%!",
                      "Sediakan beg kitar semula sendiri bagi mengelak bayaran beg plastik di kaunter bayaran sesetengah destinasi."
                    ]).slice(0, 4).map((tip, idx) => (
                      <li key={idx} className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                        <span className="text-amber-500 font-bold flex-none">★</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Main List Display Panel */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex-1 flex flex-col gap-4">
            
            {/* Search filtering */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="relative w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari barangan (cth: susu, bento, telur)..."
                  className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-3 pr-8 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-2 top-2 text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                Pilihan: {filteredGroceries.length} dikesan
              </span>
            </div>

            {/* VIEW A: Itemized Mode (Individual equivalents) */}
            {viewMode === "itemized" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredGroceries.map((item, idx) => {
                  const qtyCanBuy = item.priceInDestCurrency > 0 
                    ? Math.floor(calculatedValues.destAmount / item.priceInDestCurrency) 
                    : 0;

                  // Find customized categorisation colors
                  const catColor = CATEGORY_COLORS[item.category] || CATEGORY_COLORS["Default"];
                  
                  return (
                    <div 
                      key={idx} 
                      className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between group"
                    >
                      <div>
                        {/* Title and Category Badge */}
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors leading-tight">
                              {item.itemName}
                            </h4>
                            <p className="text-[11px] text-slate-400 italic">
                              {item.itemLocalName}
                            </p>
                          </div>
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded border uppercase tracking-wider ${catColor.bg} ${catColor.text} ${catColor.border}`}>
                            {item.category}
                          </span>
                        </div>

                        {/* Cost detail line */}
                        <div className="flex items-baseline justify-between bg-slate-50 p-2 rounded-lg border border-slate-100 my-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Harga Seunit</span>
                          <span className="text-xs font-bold text-slate-800">
                            {destConfig.symbol}{item.priceInDestCurrency.toFixed(2)} 
                            <span className="text-slate-400 font-normal">
                              &nbsp;(&asymp; {homeCountry.symbol} {item.priceInHomeCurrency.toLocaleString('ms-MY', { maximumFractionDigits: 2 })})
                            </span>
                          </span>
                        </div>

                        <p className="text-[11.5px] text-slate-500 leading-relaxed mt-1 mb-3">
                          {item.description}
                        </p>
                      </div>

                      {/* Buy Power calculation */}
                      <div className="mt-2 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 uppercase">Kuasa Beli Setara</span>
                          <span className={`text-2xl font-black font-display ${qtyCanBuy > 0 ? "text-indigo-600" : "text-slate-300"}`}>
                            {qtyCanBuy} <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Unit</span>
                          </span>
                        </div>

                        {/* Quick action to add to virtual basket list */}
                        <button
                          onClick={() => {
                            updateBasketQty(item.itemName, 1);
                            triggerSplashMessage(`Ditambah ke bakul: ${item.itemName}`);
                          }}
                          className="px-2.5 py-1.5 bg-slate-800 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Tambah Bakul
                        </button>
                      </div>
                    </div>
                  );
                })}

                {filteredGroceries.length === 0 && (
                  <div className="col-span-full py-12 text-center text-slate-400 font-bold text-xs bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                    Tiada barangan padanan carian untuk &quot;{searchQuery}&quot;
                  </div>
                )}
              </div>
            )}

            {/* VIEW B: Combined Basket Calculator Mode */}
            {viewMode === "basket" && (
              <div className="flex flex-col gap-6">
                
                {/* Cart Table Header */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <th className="py-2.5">Barangan Rekomendasi</th>
                        <th className="py-2.5 text-center">Harga Tempatan ({destConfig.currency})</th>
                        <th className="py-2.5 text-center">Kuantiti</th>
                        <th className="py-2.5 text-right">Jumlah ({homeCountry.currency})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentGroceryItems.map((item, idx) => {
                        const qtyInCart = basket[item.itemName] || 0;
                        const itemTotalHome = item.priceInHomeCurrency * qtyInCart;

                        return (
                          <tr key={idx} className={`hover:bg-slate-50/50 ${qtyInCart > 0 ? "bg-indigo-50/30" : ""}`}>
                            {/* Product Info */}
                            <td className="py-3">
                              <span className="font-bold text-slate-800 text-xs block">{item.itemName}</span>
                              <span className="text-[10px] text-slate-400 block italic leading-tight">{item.itemLocalName}</span>
                            </td>
                            {/* Local currency unit price */}
                            <td className="py-3 text-center text-xs font-semibold text-slate-700">
                              {destConfig.symbol}{item.priceInDestCurrency.toFixed(2)}
                            </td>
                            {/* Qty controller buttons */}
                            <td className="py-3">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => updateBasketQty(item.itemName, -1)}
                                  disabled={qtyInCart === 0}
                                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-6 text-center text-xs font-bold text-slate-800">
                                  {qtyInCart}
                                </span>
                                <button
                                  onClick={() => updateBasketQty(item.itemName, 1)}
                                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            {/* Total RM equivalent */}
                            <td className="py-3 text-right text-xs font-black text-slate-900">
                              {homeCountry.symbol} {itemTotalHome.toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Cart Totals & Checkout summary */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between gap-4 items-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      JUMLAH BEBANAN BAKUL
                    </span>
                    <p className="text-sm font-semibold text-slate-600 mt-1">
                      Jumlah Barangan: <strong className="text-slate-800 font-black">{basketTotals.totalItemsCount} Unit</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500 font-bold">
                      Keseluruhan Kos Setara:
                    </p>
                    <p className="text-3xl font-black text-indigo-600 font-display">
                      {destConfig.symbol}{basketTotals.totalDest.toLocaleString('ms-MY', { maximumFractionDigits: 0 })}
                    </p>
                    <p className="text-sm text-slate-500 font-bold">
                      &asymp;&nbsp;{homeCountry.symbol} {basketTotals.totalHome.toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                {/* Actions inside Basket mode */}
                <div className="flex justify-between items-center gap-3">
                  <button
                    onClick={clearBasket}
                    disabled={basketTotals.totalItemsCount === 0}
                    className="px-4 py-2 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 rounded-xl text-xs font-bold transition-all disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Kosongkan Bakul
                  </button>

                  <button
                    onClick={() => {
                      if (basketTotals.totalDest > 0) {
                        // Switch currency calculation and fill cart totals
                        setActiveCurrencyMode("DEST");
                        setAmountString(basketTotals.totalDest.toString());
                        triggerSplashMessage("Jumlah bakul dipindahkan ke kalkulator!");
                      }
                    }}
                    disabled={basketTotals.totalItemsCount === 0}
                    className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold hover:font-bold transition-all disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calculator className="w-4 h-4" />
                    Sumbat Nilai ke Kalkulator Utama
                  </button>
                </div>

              </div>
            )}

          </div>

          {/* Section E: History Panel */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <History className="w-4 h-4 text-slate-600" />
                Catatan Pengiraan Kembara
              </h3>
              {historyList.length > 0 && (
                <button 
                  onClick={clearHistory}
                  className="text-xs text-rose-500 hover:text-rose-700 font-bold transition-all cursor-pointer"
                >
                  Padam Semua Sejarah
                </button>
              )}
            </div>

            {savedSuccessMessage && (
              <div className="mb-2 p-2 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs text-center font-bold rounded-lg leading-tight">
                {savedSuccessMessage}
              </div>
            )}

            {historyList.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center leading-relaxed">
                Tiada rekod disimpan lagi. Tapping &quot;Simpan Pengiraan&quot; di bawah skrin utama untuk menyimpan bajet pelancongan anda di sini.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                {historyList.map((item) => (
                  <div 
                    key={item.id} 
                    className="bg-slate-50 hover:bg-slate-100/80 p-3 rounded-xl border border-slate-200/80 flex justify-between items-center gap-3 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-indigo-900 font-display">
                          {item.destCurrency} {Math.round(item.amountInDest).toLocaleString()}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-xs font-bold text-slate-600">
                          {item.homeCurrency} {item.amountInHome.toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-slate-400 font-bold bg-slate-200 px-1 rounded">
                          {item.destCountry}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          Setara {item.equivalentItemText}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-slate-400 font-semibold">{item.timestamp}</span>
                      <button 
                        onClick={() => deleteHistoryItem(item.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-white"
                        title="Padam Rekod"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </main>

      {/* Modern Footer Bar */}
      <footer className="mt-auto bg-white border-t border-slate-200 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-3 text-[11px] text-slate-400 font-bold uppercase tracking-widest">
        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
          <span>SUMBER DATA: BIG MAC INDEX + LOCALIZED BASKET INTELLIGENCE</span>
          <span>•</span>
          <span>SUNTIKAN AI: GEMINI-3.5-FLASH</span>
          <span>•</span>
          <span>MOD OFFLINE: AKTIF</span>
        </div>
        <div className="text-indigo-600">
          © {new Date().getFullYear()} KALKULATOR RUNCIT PELANCONG • GOOGLE AI STUDIO BUILD
        </div>
      </footer>

    </div>
  );
}
