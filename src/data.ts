import { Country } from "./types";

export const DEFAULT_HOME_COUNTRIES: Country[] = [
  {
    name: "Malaysia",
    code: "MY",
    flag: "🇲🇾",
    currency: "MYR",
    symbol: "RM",
    defaultRateToHome: 1.0,
    groceries: []
  },
  {
    name: "Singapura",
    code: "SG",
    flag: "🇸🇬",
    currency: "SGD",
    symbol: "S$",
    defaultRateToHome: 3.48, // approximate SGD to MYR
    groceries: []
  },
  {
    name: "Indonesia",
    code: "ID",
    flag: "🇮🇩",
    currency: "IDR",
    symbol: "Rp",
    defaultRateToHome: 0.0003, // approx IDR to MYR
    groceries: []
  },
  {
    name: "Brunei",
    code: "BN",
    flag: "🇧🇳",
    currency: "BND",
    symbol: "B$",
    defaultRateToHome: 3.48,
    groceries: []
  }
];

// We hold baseline rateToUSD to compute cross-conversion rates on-the-fly perfectly
export interface DestCountryConfig {
  name: string;
  flag: string;
  currency: string;
  symbol: string;
  rateToUSD: number; // 1 USD = X Local Currency
  items: {
    name: string;
    localName: string;
    category: string;
    priceLocal: number;
    description: string;
    emoji: string;
  }[];
}

export const OFFLINE_DESTINATIONS: DestCountryConfig[] = [
  {
    name: "Jepun",
    flag: "🇯🇵",
    currency: "JPY",
    symbol: "¥",
    rateToUSD: 155.0,
    items: [
      {
        name: "Susu Segar (1L)",
        localName: "牛乳 Gyūnyū",
        category: "Tenusu",
        priceLocal: 230,
        description: "Enak dan berlemak tinggi. Susu premium di Jepun sangat disyorkan.",
        emoji: "🥛"
      },
      {
        name: "Telur Ayam (10 Biji)",
        localName: "卵 Tamago",
        category: "Protein",
        priceLocal: 260,
        description: "Telur berkualiti tinggi yang selalunya selamat dimakan mentah (TKG).",
        emoji: "🥚"
      },
      {
        name: "Onigiri Segitiga",
        localName: "おにぎri Onigiri",
        category: "Makanan Segera",
        priceLocal: 150,
        description: "Snek penyelamat poket pelancong di 7-Eleven, FamilyMart & Lawson.",
        emoji: "🍙"
      },
      {
        name: "Ramen Cawan (Cup)",
        localName: "カップヌードル",
        category: "Makanan Segera",
        priceLocal: 210,
        description: "Pilihan makan malam bajet dengan pelbagai perisa unik Jepun.",
        emoji: "🍜"
      },
      {
        name: "Bento Ayam Karage Sedia Dimakan",
        localName: "お弁当 Bento",
        category: "Makanan Segera",
        priceLocal: 550,
        description: "Set makanan lengkap yang diskaun sehingga 50% selepas jam 8 malam di pasar raya.",
        emoji: "🍱"
      },
      {
        name: "Roti Putih (6 Keping)",
        localName: "食パン Shokupan",
        category: "Asas",
        priceLocal: 180,
        description: "Roti bakar bantal tebal kegemaran sarapan pagi Jepun.",
        emoji: "🍞"
      },
      {
        name: "Air Mineral (1.5L)",
        localName: "天然水 Tennen-sui",
        category: "Minuman",
        priceLocal: 120,
        description: "Air mata air gunung bersih di pasar raya jauh lebih murah berbanding mesin minuman.",
        emoji: "💧"
      },
      {
        name: "Teh Hijau Botol (500ml)",
        localName: "Ocha お茶",
        category: "Minuman",
        priceLocal: 110,
        description: "Teh hijau tulen tanpa gula, sangat menyegarkan untuk kembara jalan kaki.",
        emoji: "🍵"
      }
    ]
  },
  {
    name: "Korea Selatan",
    flag: "🇰🇷",
    currency: "KRW",
    symbol: "₩",
    rateToUSD: 1380.0,
    items: [
      {
        name: "Susu Segar (1L)",
        localName: "우유 Uyu",
        category: "Tenusu",
        priceLocal: 2900,
        description: "Harga tenusu di Korea agak premium berbanding negara barat.",
        emoji: "🥛"
      },
      {
        name: "Telur Gred A (10 Biji)",
        localName: "계란 Gyeran",
        category: "Protein",
        priceLocal: 4800,
        description: "Sumber telur asas untuk memasak di guesthouse.",
        emoji: "🥚"
      },
      {
        name: "Kimbap Gulung",
        localName: "김밥 Kimbap",
        category: "Makanan Segera",
        priceLocal: 3500,
        description: "Nasi gulung rumpai laut yang padat, sihat, dan mengenyangkan.",
        emoji: "🍙"
      },
      {
        name: "Ramen Segera (Kedai)",
        localName: "라면 Ramen",
        category: "Makanan Segera",
        priceLocal: 1200,
        description: "Snek wajib tengah malam, boleh dimasak layan diri di mesin kedai serbaneka Han River.",
        emoji: "🍜"
      },
      {
        name: "Susu Pisang (Banana Milk)",
        localName: "바나나맛 우유",
        category: "Minuman",
        priceLocal: 1800,
        description: "Minuman ikonik nostalgik Korea Selatan dengan botol bulat bulat.",
        emoji: "🍌"
      },
      {
        name: "Tteokbokki Cup (Kedai)",
        localName: "떡볶이",
        category: "Makanan Segera",
        priceLocal: 3800,
        description: "Kek beras pedas manis kegemaran ramai pelancong kembara.",
        emoji: "🥢"
      },
      {
        name: "Air Mineral (1.5L)",
        localName: "생수 Saengsu",
        category: "Minuman",
        priceLocal: 1000,
        description: "Paling jimat jika dibeli di pasar raya diskaun seperti E-Mart.",
        emoji: "💧"
      }
    ]
  },
  {
    name: "Thailand",
    flag: "🇹🇭",
    currency: "THB",
    symbol: "฿",
    rateToUSD: 36.5,
    items: [
      {
        name: "Nasi Pad Kra Pao Ayam",
        localName: "ผัดกะเพรา Kra Pao",
        category: "Makanan Segera",
        priceLocal: 65,
        description: "Nasi herba selasih ayam pedas, makanan jalanan termurah dan tersedap.",
        emoji: "🍛"
      },
      {
        name: "Susu Meiji Berperisa (Botol kecil)",
        localName: "นมเมจิ",
        category: "Tenusu",
        priceLocal: 28,
        description: "Minuman kegemaran pelancong Malaysia di 7-Eleven Thailand.",
        emoji: "🥛"
      },
      {
        name: "Teh Ais Thai (Cha Yen)",
        localName: "ชาเย็น Cha Yen",
        category: "Minuman",
        priceLocal: 50,
        description: "Teh susu ais oren pekat ikonik, berkrim dan manis yang dibancuh segar.",
        emoji: "🍵"
      },
      {
        name: "Telur Ayam (10 Biji)",
        localName: "ไข่ไก่ Khai Kai",
        category: "Protein",
        priceLocal: 55,
        description: "Sangat jimat untuk dimasak sendiri di bajet hostel.",
        emoji: "🥚"
      },
      {
        name: "Roti Sandwic Toastie 7-Eleven",
        localName: "แซนวิช 7-11",
        category: "Makanan Segera",
        priceLocal: 39,
        description: "Sandwic keju bakar sedia dibakar panas di kaunter 7-Eleven.",
        emoji: "🥪"
      },
      {
        name: "Snek Rumpai Laut Big Sheet",
        localName: "เถ้าแก่น้อย Taokaenoi",
        category: "Snek",
        priceLocal: 20,
        description: "Snek ringan rumpai laut rangup kegemaran membeli belah.",
        emoji: "🍘"
      }
    ]
  },
  {
    name: "United Kingdom",
    flag: "🇬🇧",
    currency: "GBP",
    symbol: "£",
    rateToUSD: 0.79,
    items: [
      {
        name: "Susu Segar (1 Liter)",
        localName: "Fresh Whole Milk",
        category: "Tenusu",
        priceLocal: 1.15,
        description: "Sangat murah dan berkualiti tinggi di pasar raya Britain.",
        emoji: "🥛"
      },
      {
        name: "Roti Putih Standard Loaf",
        localName: "White Bread Sliced",
        category: "Asas",
        priceLocal: 1.20,
        description: "Roti putih harian sandaran makan pagi.",
        emoji: "🍞"
      },
      {
        name: "Tesco Meal Deal Set",
        localName: "Meal Deal (Sandwich+Crisps+Drink)",
        category: "Makanan Segera",
        priceLocal: 3.60,
        description: "Kombo penyelamat wang pelancong paling popular di Britain.",
        emoji: "🥪"
      },
      {
        name: "Fish & Chips (Kedai Tempatan)",
        localName: "Fish & Chips",
        category: "Protein",
        priceLocal: 9.50,
        description: "Porsi yang amat besar, kerap dikongsi berdua untuk jimat bajet.",
        emoji: "🐟"
      },
      {
        name: "Telur Gred Bebas (10 Biji)",
        localName: "Free Range Eggs",
        category: "Protein",
        priceLocal: 2.60,
        description: "Pelancong kerap memasak telur untuk alternatif bajet murah.",
        emoji: "🥚"
      },
      {
        name: "Air Mineral (1.5L)",
        localName: "Still Water Bottle",
        category: "Minuman",
        priceLocal: 0.90,
        description: "Beli berpek di Tesco atau Sainsbury's untuk diskaun terbaik.",
        emoji: "💧"
      }
    ]
  },
  {
    name: "Arab Saudi",
    flag: "🇸🇦",
    currency: "SAR",
    symbol: "SR",
    rateToUSD: 3.75,
    items: [
      {
        name: "Set Ayam Al-Baik (4 Ketul)",
        localName: "دجاج البيك Al-Baik",
        category: "Protein",
        priceLocal: 19.0,
        description: "Ayam goreng legenda Arab Saudi yang sangat terkenal, lazat, murah dan rangup.",
        emoji: "🍗"
      },
      {
        name: "Susu Segar Almarai (1L)",
        localName: "حليب المراعي Almarai",
        category: "Tenusu",
        priceLocal: 6.5,
        description: "Minuman berkualiti premium di bawah syarikat tenusu terbesar padang pasir.",
        emoji: "🥛"
      },
      {
        name: "Roti Khubz Segar (Paket)",
        localName: "خبز عربي Khubz",
        category: "Asas",
        priceLocal: 1.5,
        description: "Roti kepingan nipis asas Arab yang sangat kenyang dan sangat murah.",
        emoji: "🫓"
      },
      {
        name: "Air Mineral (1.5L)",
        localName: "مياه معبأة Water",
        category: "Minuman",
        priceLocal: 2.0,
        description: "Wajib dibeli berpek karton untuk diletakkan di hotel penginapan Umrah/Haji.",
        emoji: "💧"
      },
      {
        name: "Telur Ayam Gred A (10 Biji)",
        localName: "بيض طازج Eggs",
        category: "Protein",
        priceLocal: 8.5,
        description: "Harga munasabah untuk bekalan protein sarapan pagi.",
        emoji: "🥚"
      },
      {
        name: "Kurma Ajwa Madinah (250g)",
        localName: "تمر عجوة Ajwa",
        category: "Snek",
        priceLocal: 25.0,
        description: "Hadiah kegemaran ahli keluarga, manis asli berkhasiat.",
        emoji: "🌴"
      }
    ]
  },
  {
    name: "Amerika Syarikat",
    flag: "🇺🇸",
    currency: "USD",
    symbol: "$",
    rateToUSD: 1.0,
    items: [
      {
        name: "Air Mineral (1.5L)",
        localName: "Spring Water Bottle",
        category: "Minuman",
        priceLocal: 1.70,
        description: "Dapatkan di Walmart, harga di kedai serbaneka bandar (cth CVS NYC) boleh naik 2x ganda.",
        emoji: "💧"
      },
      {
        name: "Susu Segar Gallon (Ukurannya 3.8L)",
        localName: "Whole Milk Gallon",
        category: "Tenusu",
        priceLocal: 4.20,
        description: "Diletakkan dalam bentuk tong besar, sangat menjimatkan jika travel lama.",
        emoji: "🥛"
      },
      {
        name: "Burger McD McD (Quarter Pounder)",
        localName: "McD Burger",
        category: "Makanan Segera",
        priceLocal: 5.90,
        description: "Perbandingan indeks Big Mac standard dunia.",
        emoji: "🍔"
      },
      {
        name: "Telur Ayam Selusin (12 Biji)",
        localName: "Large Eggs (Dozen)",
        category: "Protein",
        priceLocal: 3.40,
        description: "Sangat jimat dibeli di pasar raya borong.",
        emoji: "🥚"
      },
      {
        name: "Kopi Arabica Brewed (Medium)",
        localName: "Drip Coffee Cup",
        category: "Minuman",
        priceLocal: 3.0,
        description: "Secawan kopi pagi penyelamat kembara.",
        emoji: "☕"
      }
    ]
  },
  {
    name: "Australia",
    flag: "🇦🇺",
    currency: "AUD",
    symbol: "A$",
    rateToUSD: 1.50,
    items: [
      {
        name: "Susu Lembu Segar (1L)",
        localName: "Fresh Milk 1L",
        category: "Tenusu",
        priceLocal: 1.60,
        description: "Sangat segar dan amat murah di Woolworths & Coles.",
        emoji: "🥛"
      },
      {
        name: "Kopi Flat White Kak (Medium)",
        localName: "Flat White Coffee",
        category: "Minuman",
        priceLocal: 4.80,
        description: "Gaya kopi ikonik Australia, wajib cuba di kafe Melbourne/Sydney.",
        emoji: "☕"
      },
      {
        name: "Roti Putih Coles Loaf",
        localName: "White Toast Bread",
        category: "Asas",
        priceLocal: 1.50,
        description: "Beli jenama label pasar raya (home-brand) untuk jimat dwi-ganda.",
        emoji: "🍞"
      },
      {
        name: "Telur Ayam Bebas Terbuka (10 Biji)",
        localName: "Free Range Eggs",
        category: "Protein",
        priceLocal: 4.20,
        description: "Mementingkan kebajikan haiwan, telur standard di Australia berkualiti tinggi.",
        emoji: "🥚"
      },
      {
        name: "Pek Coklat Cadbury Sharepack",
        localName: "Cadbury Chocolate Bar",
        category: "Snek",
        priceLocal: 5.50,
        description: "Snek manis pemulih tenaga mendaki bukit kembara.",
        emoji: "🍫"
      }
    ]
  },
  {
    name: "Singapura",
    flag: "🇸🇬",
    currency: "SGD",
    symbol: "S$",
    rateToUSD: 1.35,
    items: [
      {
        name: "Susu Segar Meiji (1L)",
        localName: "Meiji Fresh Milk 1L",
        category: "Tenusu",
        priceLocal: 3.45,
        description: "Jenama susu import paling popular di pasar raya FairPrice.",
        emoji: "🥛"
      },
      {
        name: "Nasi Ayam Hainan Kedai Kopi",
        localName: "Hainanese Chicken Rice",
        category: "Makanan Segera",
        priceLocal: 4.50,
        description: "Penuh khasiat dan kenyang di pusat penjaja (Hawker Centre) mesra poket.",
        emoji: "🍛"
      },
      {
        name: "Kopi O Panas Kopitiam",
        localName: "Kopi-O Hot",
        category: "Minuman",
        priceLocal: 1.50,
        description: "Kopi tradisional kegemaran sarapan pagi pelancong bajet.",
        emoji: "☕"
      },
      {
        name: "Telur Ayam Basah (10 Biji)",
        localName: "Pasar Eggs 10s",
        category: "Protein",
        priceLocal: 3.20,
        description: "Bekalan protein asas di dapur hostel Singapura.",
        emoji: "🥚"
      },
      {
        name: "Roti Gardenia Enriched",
        localName: "Gardenia White Bread",
        category: "Asas",
        priceLocal: 2.20,
        description: "Roti putih harian yang empuk dan harum.",
        emoji: "🍞"
      }
    ]
  }
];

export const CATEGORY_COLORS: Record<string, { bg: string, text: string, border: string }> = {
  "Asas": { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  "Tenusu": { bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-200" },
  "Protein": { bg: "bg-red-50", text: "text-red-800", border: "border-red-200" },
  "Makanan Segera": { bg: "bg-emerald-50", text: "text-emerald-800", border: "border-emerald-200" },
  "Minuman": { bg: "bg-purple-50", text: "text-purple-800", border: "border-purple-200" },
  "Snek": { bg: "bg-orange-50", text: "text-orange-800", border: "border-orange-200" },
  "Pilihan": { bg: "bg-indigo-50", text: "text-indigo-800", border: "border-indigo-200" },
  "Default": { bg: "bg-slate-50", text: "text-slate-800", border: "border-slate-200" }
};
