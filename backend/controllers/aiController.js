const { GoogleGenAI } = require('@google/genai');
const Item = require('../models/itemModel');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Models to try
const modelsToTry = [
  'gemini-1.5-flash',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite'
];

const recommendProducts = async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  let aiData = null;
  let aiSuccess = false;

  // 1. Try AI Models
  for (const modelName of modelsToTry) {
    try {
      console.log(`⏳ Trying AI Model: ${modelName}...`);
      const response = await ai.models.generateContent({
        model: modelName,
        contents: `
          You are an AI shopping assistant. Analyze this request: "${message}"
          Extract keywords, min price, max price.
          Return ONLY valid JSON:
          {"keywords": ["..."], "minPrice": null, "maxPrice": null}
        `,
      });

      const responseText = response.text;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiData = JSON.parse(jsonMatch[0]);
        aiSuccess = true;
        console.log(`✅ AI Success with: ${modelName}`);
        break; // Success, break the loop
      }
    } catch (err) {
      console.log(`❌ AI Model ${modelName} failed:`, err.message);
    }
  }

  // 2. Agar AI fail ho jaye, toh LOCAL fallback (Smart Search) use karein
  if (!aiSuccess || !aiData) {
    console.log("⚠️ AI Failed. Switching to Local Search Fallback...");
    
    // User ke message ko words mein tod kar keyword banao
    const cleanMessage = message.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    const words = cleanMessage.split(' ').filter(w => w.length > 2); // 2 letter se bade words
    
    aiData = {
      keywords: words.length > 0 ? words : [message.toLowerCase()],
      minPrice: null,
      maxPrice: null
    };
    console.log("🔍 Local Fallback Data:", aiData);
  }

  // 3. Build MongoDB Query (Dono cases ke liye)
  try {
    let query = {};
    if (aiData.keywords && aiData.keywords.length > 0) {
      query.$or = aiData.keywords.map(k => ({
        $or: [
          { name: { $regex: k, $options: 'i' } },
          { category: { $regex: k, $options: 'i' } },
          { description: { $regex: k, $options: 'i' } }
        ]
      }));
    }
    
    if (aiData.minPrice || aiData.maxPrice) {
      query.price = {};
      if (aiData.minPrice) query.price.$gte = aiData.minPrice;
      if (aiData.maxPrice) query.price.$lte = aiData.maxPrice;
    }

    console.log("🔍 Final MongoDB Query:", JSON.stringify(query));
    const products = await Item.find(query).limit(4);
    
    // Agar AI ne keyword galat nikale aur products na mile, toh sab dikha do
    if (products.length === 0) {
       const fallbackProducts = await Item.find({}).limit(4);
       return res.json({ success: true, products: fallbackProducts, isFallback: true });
    }

    res.json({ success: true, products });

  } catch (dbError) {
    console.error("❌ DB Error:", dbError);
    res.status(500).json({ error: "Database error" });
  }
};

module.exports = { recommendProducts };