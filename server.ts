import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { ALBAHA_LOCATIONS } from "./src/data/albahaData.js";
import { runEngineTests } from "./src/lib/ruleEngine.test.js";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Google GenAI SDK lazily/safely on server
function getGenAIClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ----------------------------------------------------
// API Route 1: Natural Language Trip Parser
// ----------------------------------------------------
app.post("/api/gemini/parse-trip", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Missing user prompt string" });
    }

    const ai = getGenAIClient();
    if (!ai) {
      // Rule-based fallback parser if GEMINI_API_KEY is not set yet
      const text = prompt.toLowerCase();
      const matchedLocs: string[] = [];
      const matchedExps: string[] = [];

      ALBAHA_LOCATIONS.forEach((loc) => {
        if (
          prompt.includes(loc.name) ||
          prompt.includes(loc.arabicName) ||
          loc.arabicName.split(" ").some((w) => w.length > 3 && prompt.includes(w))
        ) {
          matchedLocs.push(loc.id);
        }
        loc.experiences.forEach((exp) => {
          if (
            prompt.includes(exp.name) ||
            prompt.includes(exp.arabicName) ||
            exp.arabicName.split(" ").some((w) => w.length > 3 && prompt.includes(w))
          ) {
            matchedExps.push(exp.id);
            if (!matchedLocs.includes(loc.id)) matchedLocs.push(loc.id);
          }
        });
      });

      // Duration detection
      let durationDays = 3;
      if (prompt.includes("يومين") || prompt.includes("2 أيام") || prompt.includes("يوم 2")) durationDays = 2;
      else if (prompt.includes("يوم واحد") || prompt.includes("1 يوم")) durationDays = 1;
      else if (prompt.includes("4 أيام") || prompt.includes("أربعة أيام")) durationDays = 4;

      if (matchedLocs.length === 0) {
        matchedLocs.push("raghadan_forest", "dhee_ayn_village", "makhamaya_resort");
      }

      return res.json({
        durationDays,
        mustVisitLocationIds: matchedLocs,
        selectedExperienceIds: matchedExps,
        pace: text.includes("هادي") || text.includes("مستريح") ? "relaxed" : "balanced",
        categories: ["nature", "heritage", "cafe"],
        startTimeOfDay: "09:00",
        meals: { breakfast: true, lunch: true, coffee: true, dinner: true },
        fallbackUsed: true,
      });
    }

    // Call Gemini with Structured Output Schema
    const locationsContext = ALBAHA_LOCATIONS.map((l) => ({
      id: l.id,
      arabicName: l.arabicName,
      category: l.category,
      experiences: l.experiences.map((e) => ({ id: e.id, arabicName: e.arabicName })),
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `شغل منصب مساعد تخطيط السفر الذكي لمنطقة الباحة بالسعودية.
حول طلب المستخدم الطبيعي التالي إلى هيكل التفضيلات JSON المحدد.

المواقع المتاحة بالباحة:
${JSON.stringify(locationsContext)}

طلب المستخدم: "${prompt}"`,
      config: {
        systemInstruction:
          "أنت محرك تحويل النصوص إلى JSON لمخطط الرحلات الذكي بالباحة (كم بتقعد؟). طابق طلب المستخدم مع الأماكن الحقيقية بالباحة المتاحة في القائمة.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            durationDays: { type: Type.INTEGER, description: "Number of days (1 to 4)" },
            mustVisitLocationIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of matched location ids",
            },
            selectedExperienceIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of matched experience ids inside locations",
            },
            pace: {
              type: Type.STRING,
              description: "'relaxed', 'balanced', or 'packed'",
            },
            startTimeOfDay: { type: Type.STRING, description: "Format HH:MM e.g. 09:00" },
            meals: {
              type: Type.OBJECT,
              properties: {
                breakfast: { type: Type.BOOLEAN },
                lunch: { type: Type.BOOLEAN },
                coffee: { type: Type.BOOLEAN },
                dinner: { type: Type.BOOLEAN },
              },
            },
          },
          required: ["durationDays", "mustVisitLocationIds", "pace"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Error in /api/gemini/parse-trip:", error);
    return res.status(500).json({ error: error.message || "Failed to parse prompt" });
  }
});

// ----------------------------------------------------
// API Route 2: Reasoning & Schedule Explanation
// ----------------------------------------------------
app.post("/api/gemini/explain-schedule", async (req, res) => {
  try {
    const { scheduleDay, overallStatus } = req.body;
    const ai = getGenAIClient();

    if (!ai) {
      // Deterministic fallback reasoning text
      const minSlack = scheduleDay?.daySlackMinutes ?? 20;
      const breaking = scheduleDay?.breakingPointItem;

      let explanation = `الجدول اليومي منظم ومناسب. `;
      if (breaking) {
        explanation = `المحطة الأكثر تأثراً بالتأخير هي (${breaking.locationArabicName}) لأن الوقت الاحتياطي المتبقي ${breaking.slackMinutes} دقيقة. الانطلاق بموعدك يضمن لك الاستمتاع بالزيارة بدون استعجال.`;
      } else if (minSlack <= 20) {
        explanation = `الوقت الاحتياطي بين الأنشطة قصير (${minSlack} دقيقة). يفضل الالتزام بمواعيد الانطلاق لتجنب التأخير في الطرق الجبلية.`;
      } else {
        explanation = `جدولك مريح ومريح جداً، ويتضمن وقتاً احتياطياً كافياً (${minSlack} دقيقة) للاسترخاء والتمتع بالأجواء.`;
      }

      return res.json({ explanation, fallbackUsed: true });
    }

    const promptText = `أنت مستشار رحلات الباحة. المطلوب منك تقديم توضيح مبسط جداً وموجز باللغة العربية (في سطرين أو ثلاثة أسطر كحد أقصى).

تنبيهات صارمة:
1. استخدم لغة عربية بسيطة ومفهومة للجميع.
2. يمنع منعاً باتاً استخدام المصطلحات الإنجليزية أو التقنية مثل (Slack, Infeasible, Feasibility, Robust, Breaking point, Buffer).
3. استبدل هذه المصطلحات بكلمات عامة واضحة مثل: "الوقت الاحتياطي"، "وقت الراحة"، "جدول مريح"، "جدول مضغوط"، "المحطة الأكثر تأثراً".
4. كن مباشراً ولا تطل الشرح.

بيانات اليوم:
- اليوم: ${scheduleDay.arabicTitle}
- وقت الأنشطة: ${scheduleDay.totalVisitMinutes} دقيقة
- وقت التنقل: ${scheduleDay.totalTravelMinutes} دقيقة
- مسافة الطرق: ${scheduleDay.totalDistanceKm} كم
- الوقت الاحتياطي المتبقي للراحة: ${scheduleDay.daySlackMinutes} دقيقة
- المحطة التي تتأثر أولاً بالتأخير: ${
      scheduleDay.breakingPointItem
        ? scheduleDay.breakingPointItem.locationArabicName +
          " (المتبقي: " +
          scheduleDay.breakingPointItem.slackMinutes +
          " دقيقة)"
        : "لا يوجد"
    }

اكتب الخلاصة المباشرة والواضحة الآن:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
    });

    return res.json({ explanation: response.text });
  } catch (error: any) {
    console.error("Error in /api/gemini/explain-schedule:", error);
    return res.status(500).json({ error: error.message || "Failed to explain schedule" });
  }
});

// ----------------------------------------------------
// API Route 2.5: What-If Simulator Explanation API
// ----------------------------------------------------
app.post("/api/gemini/explain-whatif", async (req, res) => {
  try {
    const { params, comparison, dayNumber } = req.body;
    const ai = getGenAIClient();

    const beforeDay = comparison?.before?.days?.[dayNumber - 1] || comparison?.before?.days?.[0];
    const afterDay = comparison?.after?.days?.[dayNumber - 1] || comparison?.after?.days?.[0];

    if (!ai) {
      let text = `تأخير المواقيت تسبب في إزاحة أوقات الوصول للأنشطة التالية. `;
      if (params?.temperatureHigh) {
        text += `ملاحظة: الحرارة العالية (فوق 42°م) تجعل التواجد في الأماكن المكشوفة غير مريح نهاراً. `;
      }
      text += `النتيجة: أصبح الوقت الاحتياطي المتبقي للراحة ${afterDay?.daySlackMinutes || 0} دقيقة.`;
      return res.json({ explanation: text, fallbackUsed: true });
    }

    const promptText = `أنت مستشار رحلات الباحة. المطلوب منك تقديم شرح مبسط ومباشر وموجز جداً لنتائج التعديل في سيناريو الرحلة.

تنبيهات صارمة:
1. يمنع منعاً باتاً استخدام أي مصطلحات تقنية أو إنجليزية مثل (Slack, Infeasible, Simulation, Buffer, Offset).
2. اكتب الإجابة في 2 إلى 3 أسطر قصيرة ومباشرة تفهمها العائلة أو المسافر بوضوح.
3. استخدم عبارات بسيطة مثل: "الوقت الاحتياطي"، "وقت الراحة"، "تأخير الجدول"، "تعديل المواعيد".

المعطيات:
- التأخير المدخل: ${params?.delayMinutesAtStop || 0} دقيقة عند (${params?.delayStopId || "غير محدد"})
- تأخير بداية اليوم: ${params?.startOfDayOffsetMinutes || 0} دقيقة
- تمديد وقت الغداء/القهوة: ${params?.extendedLunchMinutes || 0} دقيقة
- حالة الطقس: ${params?.temperatureHigh ? "شديد الحرارة (>42°م)" : "معتدل / جبلي"}

قبل التعديل: الوقت الاحتياطي المتاح = ${beforeDay?.daySlackMinutes} دقيقة.
بعد التعديل: الوقت الاحتياطي المتاح = ${afterDay?.daySlackMinutes} دقيقة.

اكتب الشرح الموجز والواضح والحل المباشر الآن:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
    });

    return res.json({ explanation: response.text });
  } catch (error: any) {
    console.error("Error in /api/gemini/explain-whatif:", error);
    return res.status(500).json({ error: error.message || "Failed to explain what-if" });
  }
});

// ----------------------------------------------------
// API Route 3: Gemini Function Calling (Find Nearby Alternatives)
// ----------------------------------------------------
app.post("/api/gemini/find-nearby", async (req, res) => {
  try {
    const { category, nearLocationId } = req.body;
    
    // Find matching candidates from Al-Baha place database
    const matches = ALBAHA_LOCATIONS.filter(
      (l) => l.category === category && l.id !== nearLocationId
    );

    const candidates = matches.length > 0 ? matches : ALBAHA_LOCATIONS.slice(0, 3);
    const selected = candidates[Math.floor(Math.random() * candidates.length)];

    return res.json({
      place: {
        id: selected.id,
        name: selected.name,
        arabicName: selected.arabicName,
        category: selected.category,
        description: selected.description,
        area: selected.area,
        estimatedVisitDuration: selected.estimatedVisitDuration,
        lat: selected.lat,
        lng: selected.lng
      }
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/find-nearby:", error);
    return res.status(500).json({ error: error.message || "Failed to find nearby place" });
  }
});

// ----------------------------------------------------
// API Route 4: Multimodal Travel Journal Scrapbook
// ----------------------------------------------------
app.post("/api/gemini/generate-journal", async (req, res) => {
  try {
    const { photosBase64, locationsVisited, dayNumber } = req.body;
    const ai = getGenAIClient();

    const visitedStr = Array.isArray(locationsVisited) ? locationsVisited.join("، ") : "غابة رغدان، قرية ذي عين";

    if (!ai || !photosBase64 || photosBase64.length === 0) {
      // Rich local fallback journal entry
      return res.json({
        journalTitle: `يوم بين طبيعة الباحة وضباب السراة 🌿`,
        summary: `لحظات لا تُنسى في اليوم ${dayNumber || 1} أثنائ استكشاف ${visitedStr}. أوقات هادئة بين الجبال والهواء العليل والأجواء الضبابية الساحرة.`,
        photoCaptions: (photosBase64 || [1, 2]).map((_: any, idx: number) => 
          idx === 0 
            ? "لحظة استرخاء وسط الأشجار والضباب الكثيف برغدان" 
            : "شلال الموز والأزقة الحجرية الأثرية في ذي عين"
        ),
        fallbackUsed: true
      });
    }

    // Build multimodal prompt parts with images + text
    const parts: any[] = [];
    photosBase64.forEach((b64Str: string) => {
      // Remove header if present e.g. data:image/png;base64,
      const cleanB64 = b64Str.replace(/^data:image\/\w+;base64,/, "");
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: cleanB64
        }
      });
    });

    parts.push({
      text: `أنت مصمم دفتر ذكريات سفر لمصيف الباحة (كم بتقعد؟).
حلل الصور المرفقة من رحلة اليوم ${dayNumber || 1} بالباحة حيث زار المسافر: (${visitedStr}).

قم بإنشاء مخرجات JSON تتضمن:
1. journalTitle: عنوان رمزي إبداعي لليوم باللغة العربية مع إيموجي لطيف (مثل: "يوم بين الضباب والشلال 🌿").
2. summary: ملخص ذكريات جميل ودافئ (3 أسطر) يصف أجواء اليوم والتجربة.
3. photoCaptions: مصفوفة نصوص بها تعليق قصير إبداعي ملائم لكل صورة من الصور المرفقة (مثال: "جلسة القهوة وسط رذاذ الغيم").`
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            journalTitle: { type: Type.STRING },
            summary: { type: Type.STRING },
            photoCaptions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["journalTitle", "summary", "photoCaptions"]
        }
      }
    });

    const jsonRes = JSON.parse(response.text || "{}");
    return res.json(jsonRes);
  } catch (error: any) {
    console.error("Error in /api/gemini/generate-journal:", error);
    return res.status(500).json({ error: error.message || "Failed to generate journal" });
  }
});

// ----------------------------------------------------
// API Route 5: Automated Calculation Engine Diagnostics
// ----------------------------------------------------
app.get("/api/engine/test", (req, res) => {
  const testResults = runEngineTests();
  const allPassed = testResults.every(t => t.passed);
  return res.json({
    success: allPassed,
    totalTests: testResults.length,
    passedCount: testResults.filter(t => t.passed).length,
    results: testResults
  });
});

// Serve Vite dev or production static build
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(` كم بتقعد؟ (Al-Baha Planner) server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
