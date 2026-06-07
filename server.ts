import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON
  app.use(express.json());

  // Initialize Gemini client lazily to ensure robust server startup even if key loaded later
  let ai: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!ai) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined. Please add the secret key in Settings > Secrets to enable real-time AI Grocery intelligence.");
      }
      ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return ai;
  }

  // API endpoint for converting currency and estimating grocery prices via Gemini
  app.post("/api/gemini/convert", async (req, res) => {
    try {
      const { homeCountry, homeCurrency, destCountry, destCurrency, customInstructions } = req.body;

      if (!homeCountry || !homeCurrency || !destCountry || !destCurrency) {
        return res.status(400).json({ error: "Sila lengkapkan maklumat negara asal dan destinasi." });
      }

      console.log(`Generating AI Grocery translation: ${homeCountry} (${homeCurrency}) -> ${destCountry} (${destCurrency})`);

      const client = getGeminiClient();

      const prompt = `Analisis kos barangan runcit dan penukaran mata wang untuk pelancong dari negara asal ${homeCountry} (${homeCurrency}) yang sedang melawat negara destinasi ${destCountry} (${destCurrency}).
Mata wang asal: ${homeCurrency} (Negara asal: ${homeCountry})
Mata wang destinasi: ${destCurrency} (Negara destinasi: ${destCountry})
Keutamaan barangan/arahan khas pelancong (jika ada): ${customInstructions || "Tiada"}

Tugas utama anda:
1. Sediakan kadar pertukaran yang realistik terkini atau anggaran munasabah di antara ${destCurrency} ke ${homeCurrency}.
2. Ambil 6-8 barangan runcit, snek, makanan segera atau minuman yang biasa dibeli oleh pelancong di ${destCountry}.
3. Nyatakan harga purata munasabah barangan tersebut di ${destCountry} (dalam unit ${destCurrency}) dan kirakan nilai setaranya dalam ${homeCurrency}.
4. Sediakan rumusan kos kuasa beli (Purchasing Power) barangan runcit di sana berbanding di ${homeCountry} secara santai, berinformasi dan menarik dalam Bahasa Melayu.
5. Sediakan 3-5 tips penjimatan membeli-belah runcit di pasar raya ${destCountry} (seperti kedai serbaneka murah, waktu diskaun bento, jenama bajet, dll).

Pastikan teks penerangan, rumusan, dan tips ditulis dalam Bahasa Melayu sepenuhnya yang mesra pengguna dan sesuai untuk pelancong. Berikan respon dalam format JSON yang mematuhi skema yang diminta.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Anda adalah pakar penasihat kewangan pelancongan (Grocery Currency Coach) yang bijak. Anda membantu pengguna memahami mata wang asing dengan menterjemahkan harga kepada barangan runcit kegemaran dalam Bahasa Melayu yang santai tetapi penuh informasi praktikal.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              exchangeRate: {
                type: Type.NUMBER,
                description: "Kadar tukaran tepat: Berapa nilai 1 unit mata wang destinasi dalam mata wang asal. Contoh: JPY ke MYR = 0.031"
              },
              exchangeRateDisplay: {
                type: Type.STRING,
                description: "Paparan kadar tukaran mesra pengguna, cth: '100 JPY = RM 3.10' atau '1 USD = RM 4.70'"
              },
              localGroceries: {
                type: Type.ARRAY,
                description: "Senarai 6-8 barangan runcit biasa di negara destinasi.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    itemName: { type: Type.STRING, description: "Nama barangan biasa, cth: 'Susu Segar (1L)' atau 'Telur (10 Biji)' atau 'Ramen Cawan (Cup)'" },
                    itemLocalName: { type: Type.STRING, description: "Nama dalam tulisan tempatan dan sebutan, cth: '牛乳 Gyūnyū' atau '三日月 Mikazuki'" },
                    category: { type: Type.STRING, description: "Kategori barangan cth: 'Asas', 'Tenusu', 'Protein', 'Snek', 'Makanan Segera', 'Minuman'" },
                    priceInDestCurrency: { type: Type.NUMBER, description: "Harga purata bulat/munasabah di negara destinasi (dalam mata wang destinasi)" },
                    priceInHomeCurrency: { type: Type.NUMBER, description: "Harga setara dalam mata wang asal" },
                    description: { type: Type.STRING, description: "Sebab kos berbaloi/mahal berbanding barangan rujukan di tanah air (dalam Bahasa Melayu)." }
                  },
                  required: ["itemName", "itemLocalName", "category", "priceInDestCurrency", "priceInHomeCurrency", "description"]
                }
              },
              purchasingPowerIndex: {
                type: Type.STRING,
                description: "Satu perenggan rumusan santai membandingkan kuasa beli barangan runcit destinasi berbanding negara asal (cth: 'Secara amnya, harga barangan di Tokyo adalah 1.5x lebih mahal daripada Kuala Lumpur...')"
              },
              touristTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 hingga 5 tips praktikal membeli barang runcit atau snek jimat di destinasi tersebut."
              }
            },
            required: ["exchangeRate", "exchangeRateDisplay", "localGroceries", "purchasingPowerIndex", "touristTips"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Sistem AI mengembalikan respons kosong.");
      }

      const parsed = JSON.parse(text.trim());
      res.json(parsed);
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Terdapat ralat teknikal semasa menghubungi pembantu AI." });
    }
  });

  // Serve static UI React assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Mengudara di port ${PORT}`);
  });
}

startServer();
