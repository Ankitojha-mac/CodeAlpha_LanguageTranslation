import { useState, useCallback } from "react";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "zh", label: "Chinese" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "ar", label: "Arabic" },
  { code: "hi", label: "Hindi" },
  { code: "tr", label: "Turkish" },
  { code: "nl", label: "Dutch" },
  { code: "pl", label: "Polish" },
  { code: "sv", label: "Swedish" },
  { code: "da", label: "Danish" },
  { code: "fi", label: "Finnish" },
  { code: "no", label: "Norwegian" },
  { code: "uk", label: "Ukrainian" },
];

export default function App() {
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("es");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const translate = useCallback(async () => {
    if (!sourceText.trim()) return;
    setLoading(true);
    setError("");
    setTranslatedText("");
    try {
      const langPair = `${sourceLang}|${targetLang}`;
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(sourceText)}&langpair=${langPair}`
      );
      const data = await res.json();
      if (data.responseStatus === 200) {
        setTranslatedText(data.responseData.translatedText);
      } else {
        setError("Translation failed. Please try again.");
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [sourceText, sourceLang, targetLang]);

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const copyToClipboard = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const speak = (text: string, lang: string) => {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    window.speechSynthesis.speak(utter);
  };

  const charLimit = 500;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="text-3xl">🌐</span>
            <h1 className="text-3xl font-bold text-orange-600 tracking-tight">Language Translation Tool</h1>
          </div>
          <p className="text-sm text-gray-500">Instant language translation powered by MyMemory API</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          {/* Language Selectors */}
          <div className="flex items-center bg-orange-500 px-4 py-3 gap-2">
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="flex-1 bg-white/20 text-white text-sm font-medium rounded-lg px-3 py-2 outline-none cursor-pointer appearance-none"
              style={{ WebkitAppearance: "none" }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="text-gray-800 bg-white">
                  {l.label}
                </option>
              ))}
            </select>

            <button
              onClick={swapLanguages}
              title="Swap languages"
              className="bg-white/20 hover:bg-white/30 text-white rounded-full w-9 h-9 flex items-center justify-center transition text-lg flex-shrink-0"
            >
              ⇄
            </button>

            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="flex-1 bg-white/20 text-white text-sm font-medium rounded-lg px-3 py-2 outline-none cursor-pointer appearance-none"
              style={{ WebkitAppearance: "none" }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="text-gray-800 bg-white">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Text Areas */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            {/* Source */}
            <div className="relative p-4">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1 block">Source Text</label>
              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value.slice(0, charLimit))}
                placeholder="Type or paste text to translate..."
                rows={5}
                className="w-full resize-none text-gray-800 text-sm outline-none placeholder-gray-300 leading-relaxed"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-300">{sourceText.length}/{charLimit}</span>
                <div className="flex gap-2">
                  {sourceText && (
                    <button
                      onClick={() => { setSourceText(""); setTranslatedText(""); setError(""); }}
                      className="text-xs text-gray-400 hover:text-red-400 transition"
                      title="Clear"
                    >✕ Clear</button>
                  )}
                  <button
                    onClick={() => speak(sourceText, sourceLang)}
                    disabled={!sourceText}
                    title="Listen"
                    className="text-gray-400 hover:text-orange-500 disabled:opacity-30 transition text-base"
                  >🔊</button>
                </div>
              </div>
            </div>

            {/* Target */}
            <div className="relative p-4 bg-orange-50/40">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1 block">Translation</label>
              <div className="min-h-[7.5rem] text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                {loading ? (
                  <span className="flex items-center gap-2 text-orange-400 mt-4">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Translating...
                  </span>
                ) : error ? (
                  <span className="text-red-400 text-xs">{error}</span>
                ) : translatedText ? (
                  translatedText
                ) : (
                  <span className="text-gray-300">Translation will appear here...</span>
                )}
              </div>
              <div className="flex items-center justify-end gap-2 mt-2">
                <button
                  onClick={() => speak(translatedText, targetLang)}
                  disabled={!translatedText}
                  title="Listen"
                  className="text-gray-400 hover:text-orange-500 disabled:opacity-30 transition text-base"
                >🔊</button>
                <button
                  onClick={copyToClipboard}
                  disabled={!translatedText}
                  className="text-xs flex items-center gap-1 px-3 py-1 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-600 disabled:opacity-30 transition font-medium"
                >
                  {copied ? "✓ Copied!" : "📋 Copy"}
                </button>
              </div>
            </div>
          </div>

          {/* Translate Button */}
          <div className="px-4 pb-4 pt-2 flex justify-center">
            <button
              onClick={translate}
              disabled={!sourceText.trim() || loading}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-semibold text-sm px-10 py-2.5 rounded-xl transition shadow-md disabled:shadow-none"
            >
              {loading ? "Translating..." : "Translate →"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-4">
          Powered by <span className="font-semibold text-orange-400">MyMemory API</span> · Free · No API key required
        </p>
      </div>
    </div>
  );
}
