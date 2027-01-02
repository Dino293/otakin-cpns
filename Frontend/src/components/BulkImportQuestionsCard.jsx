import React, { useState } from "react";
import {
  downloadQuestionsTemplateCsv,
  parseQuestionsCsv,
} from "../utils/parseQuestionsCsv";

export default function BulkImportQuestionsCard({
  apiBase,
  token,
  topicsList = [],
  onImported,
}) {
  const [defaultTopicId, setDefaultTopicId] = useState(topicsList[0]?.id || 1);
  const [previewRows, setPreviewRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setStatusMsg("");

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const rows = parseQuestionsCsv(text, defaultTopicId);
      setPreviewRows(rows);
      if (rows.length === 0) {
        setStatusMsg("Tidak ada baris soal valid ditemukan. Pastikan memakai format template CSV.");
      }
    };
    reader.readAsText(file, "UTF-8");
  }

  async function handleImport() {
    if (previewRows.length === 0 || !token.trim()) return;
    setUploading(true);
    setStatusMsg("");
    try {
      const res = await fetch(`${apiBase}/import_questions.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({ questions: previewRows }),
      });
      const json = await res.json();
      if (!json.success) {
        setStatusMsg(`Gagal: ${json.message || "Terjadi kesalahan."}`);
      } else {
        setStatusMsg(`✅ ${json.message}`);
        setPreviewRows([]);
        setFileName("");
        if (onImported) onImported();
      }
    } catch (err) {
      setStatusMsg(`Gagal terhubung ke server: ${err.message}`);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 p-4 space-y-3 mb-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-extrabold text-indigo-900 dark:text-indigo-200">
            📥 Import Soal Massal (CSV / Excel)
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Unggah hingga 300 soal sekaligus menggunakan file .csv
          </p>
        </div>
        <button
          type="button"
          onClick={downloadQuestionsTemplateCsv}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-indigo-300 dark:border-indigo-700 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 cursor-pointer"
        >
          ⬇ Download Template CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Topik Default (jika kolom topic_id kosong)
          </label>
          <select
            value={defaultTopicId}
            onChange={(e) => setDefaultTopicId(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium"
          >
            {topicsList.length > 0 ? (
              topicsList.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  #{tp.id} — {tp.category}: {tp.title}
                </option>
              ))
            ) : (
              <option value={1}>#1 — Topik Default</option>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Pilih File CSV (.csv)
          </label>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white file:font-bold file:cursor-pointer"
          />
        </div>
      </div>

      {previewRows.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {fileName}: {previewRows.length} soal siap di-import
            </span>
            <button
              type="button"
              disabled={uploading}
              onClick={handleImport}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
            >
              {uploading ? "Mengimport..." : `⬆ Import ${previewRows.length} Soal`}
            </button>
          </div>
          <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs space-y-1">
            {previewRows.slice(0, 5).map((r, i) => (
              <p key={i} className="truncate text-slate-700 dark:text-slate-300">
                <strong>#{i + 1}</strong> [Topik {r.topic_id} · Kunci {r.correct_option}]{" "}
                {r.question_text}
              </p>
            ))}
            {previewRows.length > 5 && (
              <p className="text-slate-400 italic">
                ...dan {previewRows.length - 5} soal lainnya.
              </p>
            )}
          </div>
        </div>
      )}

      {statusMsg && (
        <p className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
