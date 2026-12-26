export function normalizePhoneClient(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits;
}

export function formatIST(dateInput) {
  if (!dateInput) return "—";
  try {
    return new Date(dateInput).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return String(dateInput);
  }
}

export function getISTDateKey(dateInput) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(dateInput));
  } catch {
    return "";
  }
}

export function csvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function downloadDelegatesCSV(rows, filename = "biennale-delegates.csv") {
  const headers = [
    "Pass Code",
    "Full Name",
    "Mobile",
    "Class",
    "Stream",
    "School",
    "Sector",
    "Unit",
    "XP",
    "Referred By",
    "Checked In",
    "Checked In At (IST)",
    "Registered At (IST)",
  ];

  const lines = [headers.map(csvCell).join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.pass_code,
        r.full_name,
        r.phone,
        r.class_level,
        r.stream,
        r.school_name,
        r.sector,
        r.unit,
        r.xp,
        r.referred_by || "",
        r.checked_in ? "Yes" : "No",
        r.checked_in_at ? formatIST(r.checked_in_at) : "",
        formatIST(r.created_at),
      ]
        .map(csvCell)
        .join(",")
    );
  }

  // UTF-8 BOM makes Excel open special characters accurately
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildSectorWhatsAppMessage({
  config,
  delegates,
  sectorRows,
  includeUnits = false,
  includeCheckin = false,
  includeClassSplit = true,
}) {
  const nowStr = formatIST(new Date());
  const total = delegates.length;
  const checkedInCount = delegates.filter((d) => d.checked_in).length;
  const plusOne = delegates.filter((d) => d.class_level === "Plus One").length;
  const plusTwo = delegates.filter((d) => d.class_level === "Plus Two").length;
  const schools = new Set(
    delegates.map((d) => d.school_name?.trim().toLowerCase()).filter(Boolean)
  ).size;

  const totalTarget = sectorRows.reduce((acc, s) => acc + (Number(s.target) || 0), 0);

  const lines = [
    `*${config.title.toUpperCase()}*`,
    `_${config.theme} · ${config.organizerShort}_`,
    `📊 *Registration Status Update*`,
    `🕒 As of: ${nowStr}`,
    "",
    `✅ *Total Registered:* ${total}${totalTarget > 0 ? ` / ${totalTarget} (${Math.round((total / totalTarget) * 100)}%)` : ""}`,
  ];

  if (includeCheckin) {
    const pct = total > 0 ? Math.round((checkedInCount / total) * 100) : 0;
    lines.push(`🎟 *Checked In:* ${checkedInCount} (${pct}%)`);
  }
  if (includeClassSplit) {
    lines.push(`🎓 Plus One: ${plusOne} | Plus Two: ${plusTwo}`);
  }
  lines.push(`🏫 Schools Represented: ${schools}`);
  lines.push("");
  lines.push(`📍 *Sector-Wise Status:*`);

  sectorRows.forEach((sec, idx) => {
    const targetTxt =
      sec.target > 0
        ? ` / ${sec.target} (${Math.round((sec.count / sec.target) * 100)}%)`
        : "";
    const checkTxt = includeCheckin ? ` • In: ${sec.checkedIn}` : "";
    lines.push(`${idx + 1}. *${sec.sector}:* ${sec.count}${targetTxt}${checkTxt}`);

    if (includeUnits && sec.units.length > 0) {
      const unitStr = sec.units.map((u) => `${u.name} (${u.count})`).join(", ");
      lines.push(`   ↳ ${unitStr}`);
    }
  });

  lines.push("");
  lines.push(`📅 ${config.dateDisplay} · ${config.timeDisplay} · ${config.venue}`);

  return lines.join("\n");
}