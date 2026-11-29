const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = {
  analyze: async (text, replyLang = "en") => {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, reply_lang: replyLang }),
    });
    if (!res.ok) throw new Error("API error");
    return res.json();
  },
  chat: async (message, history = [], replyLang = "en", documentContext = false) => {
    const res = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, reply_lang: replyLang, document_context: documentContext }),
    });
    if (!res.ok) throw new Error("API error");
    return res.json();
  },
  ocr: async (file, { extractOnly = false } = {}) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/ocr${extractOnly ? "?extract_only=true" : ""}`, { method: "POST", body: form });
    if (!res.ok) throw new Error("OCR error");
    return res.json();
  },
  searchLaws: async (q, top = 5) => {
    const res = await fetch(`${API_BASE}/laws/search?q=${encodeURIComponent(q)}&top=${top}`);
    if (!res.ok) throw new Error("Search error");
    return res.json();
  },
  categories: async () => {
    const res = await fetch(`${API_BASE}/laws/categories`);
    if (!res.ok) throw new Error("Error");
    return res.json();
  },
};
