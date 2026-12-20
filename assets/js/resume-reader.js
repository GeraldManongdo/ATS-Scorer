function head(l) {
  if (l.length > 45 || l.split(/\s+/).length > 5) return null;
  const t = l
    .toLowerCase()
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const k in SEC) if (SEC[k].some((w) => t.includes(w))) return k;
  return null;
}
function parse(lines) {
  const S = { top: [] },
    H = {};
  let cur = "top";
  lines.forEach((raw) => {
    const l = raw.trim();
    if (!l) return;
    const p = l.split("\t"),
      k = head(p[0].trim());
    if (k) {
      cur = k;
      S[k] = S[k] || [];
      H[k] = H[k] || p[0].trim();
      const r = p.slice(1).join(" ").trim();
      if (r) S[k].push(r);
      return;
    }
    (S[cur] = S[cur] || []).push(l.replace(/\t/g, " "));
  });
  return { S, H };
}

async function readPDF(buf) {
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  let lines = [],
    gap = 0,
    tot = 0;
  for (let p = 1; p <= pdf.numPages; p++) {
    const c = await (await pdf.getPage(p)).getTextContent(),
      rows = {};
    c.items.forEach((i) => {
      if (!i.str.trim()) return;
      const y = Math.round(i.transform[5] / 3);
      (rows[y] = rows[y] || []).push({
        x: i.transform[4],
        w: i.width,
        s: i.str,
      });
    });
    Object.keys(rows)
      .map(Number)
      .sort((a, b) => b - a)
      .forEach((y) => {
        const r = rows[y].sort((a, b) => a.x - b.x);
        let t = "",
          g = false;
        r.forEach((it, k) => {
          if (k) {
            const d = it.x - (r[k - 1].x + r[k - 1].w);
            if (d > 60) {
              g = true;
              t += "\t";
            } else if (d > 2) t += " ";
          }
          t += it.s;
        });
        lines.push(t.trim());
        tot++;
        if (g) gap++;
      });
  }
  return {
    lines,
    pages: pdf.numPages,
    gapRatio: tot ? gap / tot : 0,
    tables: false,
  };
}
async function readDOCX(b) {
  const r = await mammoth.extractRawText({ arrayBuffer: b }),
    h = await mammoth.convertToHtml({ arrayBuffer: b });
  return {
    lines: r.value.split(/\n+/),
    pages: null,
    gapRatio: 0,
    tables: /<table/i.test(h.value),
  };
}
