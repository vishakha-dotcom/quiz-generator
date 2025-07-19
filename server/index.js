const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();
const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

app.post("/api/generate-quiz", async (req, res) => {
  const { topic } = req.body;

 const prompt = `Generate a 10-question multiple-choice quiz on "${topic}". Each question should include:
- A question string
- An array of four options
- The correct answer as a string that exactly matches one of the options
- A short 1-2 line explanation

Return ONLY in strict JSON format like this:

{
  "questions": [
    {
      "question": "What is ...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option B",
      "explanation": "Because ..."
    }
  ]
}

Do not include any markdown or extra text. Return raw valid JSON only.`;


  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "mistralai/mixtral-8x7b-instruct", // or use "claude-3-haiku"
        messages: [{ role: "user", content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const raw = response.data.choices[0].message.content;
    console.log("Raw model response:\n", raw);

    try {
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (e) {
      console.error("JSON parsing failed:", e.message);
      res.status(500).json({ error: "Invalid JSON format from model." });
    }
  } catch (err) {
    console.error("OpenRouter API error:", err.response?.data || err.message);
    res.status(500).json({ error: "OpenRouter API request failed." });
  }
});

app.listen(port, () => {
  console.log('Server running at http://localhost:${port}`);
});
