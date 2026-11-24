
import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

app.use(express.json({ limit: "32kb" }));
app.use(express.static("public"));

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({
        error: "Groq API кілті табылмады."
      });
    }

    const { userText, systemPrompt } = req.body || {};

    if (
      typeof userText !== "string" ||
      typeof systemPrompt !== "string" ||
      !userText.trim() ||
      !systemPrompt.trim()
    ) {
      return res.status(400).json({
        error: "Хабарлама бос."
      });
    }

    if (userText.length > 6000 || systemPrompt.length > 12000) {
      return res.status(413).json({
        error: "Мәтін тым ұзын."
      });
    }

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userText }
      ],
      temperature: 0.7,
      max_tokens: 700
    });

    const reply =
      completion.choices[0]?.message?.content?.trim();

    if (!reply) {
      return res.status(502).json({
        error: "AI бос жауап қайтарды."
      });
    }

    res.json({ reply });

  } catch (error) {
    console.error(
      "Groq API error:",
      error.status || "",
      error.message
    );

    res.status(502).json({
      error: "AI қызметіне қосылу мүмкін болмады. Кейінірек қайталап көріңіз."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Kenes.ai іске қосылды: http://localhost:${PORT}`);
});
