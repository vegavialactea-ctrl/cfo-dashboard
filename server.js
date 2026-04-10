// server.js — прокси-сервер для Anthropic API
// Запуск: node server.js
// Слушает на порту 8787

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 8787;

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Проверка что сервер жив
app.get("/health", (req, res) => {
  res.json({ ok: true });
});

// Проверка что API-ключ подхватился
app.get("/debug-key", (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY || "";
  res.json({
    hasKey: key.length > 0,
    keyStart: key.slice(0, 10) + "...",
    keyLength: key.length,
  });
});

// Основной endpoint — проксирует запрос в Anthropic
app.post("/api/claude/analyze", async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured" });
  }

  const { model, max_tokens, messages } = req.body;

  try {
    console.log(`[Claude API] Sending request, model=${model}, tokens=${max_tokens}`);

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: model || "claude-sonnet-4-20250514",
        max_tokens: max_tokens || 1000,
        messages: messages || [],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`[Claude API] Error ${response.status}:`, data);
      return res.status(response.status).json(data);
    }

    console.log(`[Claude API] Success, response length=${JSON.stringify(data).length}`);
    res.json(data);
  } catch (err) {
    console.error("[Claude API] Network error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n✅ API server on http://localhost:${PORT}`);
  console.log(`   Health check:  http://localhost:${PORT}/health`);
  console.log(`   Debug key:     http://localhost:${PORT}/debug-key`);
  console.log(`   Claude proxy:  POST http://localhost:${PORT}/api/claude/analyze\n`);
});
