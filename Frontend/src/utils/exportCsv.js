/**
 * OtakinCPNS v3.1 — Helper Export CSV (UTF-8 BOM agar rapi dibuka di Microsoft Excel)
 */
export function exportToCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return /[",\n\r]/.test(str) ? `"${str}"` : str;
  };

  const lines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ];

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
