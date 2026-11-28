"use client";

import React, { useState } from "react";

interface OrderItem {
  name?: string;
  quantity?: number | string;
  unit?: string;
  price?: number;
}

export default function BolBillPage() {
  const [inputText, setInputText] = useState("");
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: typeof window.SpeechRecognition; webkitSpeechRecognition?: typeof window.SpeechRecognition })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: typeof window.SpeechRecognition }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMsg("Is browser mein voice input supported nahi hai, text likh kar parse karein.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.interimResults = false;

    setErrorMsg(null);
    setListening(true);

    recognition.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      const spoken = event.results[0]?.[0]?.transcript || "";
      setInputText((prev) => (prev ? `${prev} ${spoken}` : spoken));
    };

    recognition.onerror = () => {
      setErrorMsg("Voice sunne mein dikkat aayi, dobara try karein.");
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  const handleParseOrder = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/parse-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || `Server error (${res.status})`);
      } else if (Array.isArray(data.items)) {
        setItems(data.items);
      } else {
        setItems([]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 640, margin: "24px auto", padding: 16, fontFamily: "sans-serif" }}>
      <h1>BolBill — Kirana Voice Billing</h1>

      <textarea
        rows={3}
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="Jaise: 2 kilo chini, 1 packet doodh, 500 gram chai..."
        style={{ width: "100%", padding: 10, marginBottom: 12 }}
      />

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button type="button" onClick={handleVoiceInput} disabled={listening || loading}>
          {listening ? "Sun raha hai..." : "Bol kar Likhein"}
        </button>
        <button type="button" onClick={handleParseOrder} disabled={loading || !inputText.trim()}>
          {loading ? "Parsing..." : "Bill Banayein"}
        </button>
      </div>

      {errorMsg && (
        <p style={{ color: "crimson", marginBottom: 12 }}>Error: {errorMsg}</p>
      )}

      {items.length > 0 && (
        <table border={1} cellPadding={8} style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Unit</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx}>
                <td>{item.name ?? "-"}</td>
                <td>{item.quantity ?? "-"}</td>
                <td>{item.unit ?? "-"}</td>
                <td>{item.price ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
       }
