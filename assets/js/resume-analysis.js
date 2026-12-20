function analyze(d, jd) {
  const text = d.lines.join("\n").replace(/\t/g, " "),
    { S, H } = parse(d.lines),
    I = [];
  const add = (c, sev, p, m, e, f) =>
    I.push({ c, sev, p, m, e: e || "", f: f || "" });
  const email = (text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/) || [])[0];
  const phone = (text.match(
    /(?:\+?63|0)\s?9\d{2}[\s-]?\d{3}[\s-]?\d{4}|\+?\d[\d\s().-]{8,}\d/,
  ) || [])[0];
  const links =
    text.match(
      /(?:https?:\/\/|www\.)\S+|(?:linkedin|github|gitlab)\.com\/\S+/gi,
    ) || [];
  const has = (k) => (S[k] || []).length >= 2;

  // Format & structure
  if (text.length < 250)
    add(
      "fmt",
      "Critical",
      60,
      "Almost no readable text was found. The file may be a scanned image.",
      "",
      "Export a text-based PDF or DOCX from your editor. ATS software cannot read images.",
    );
  if (d.pages > 2)
    add(
      "fmt",
      "Important",
      10,
      "The resume is " + d.pages + " pages long.",
      "",
      "Keep it to 1 or 2 pages.",
    );
  if (d.tables || d.gapRatio > 0.25)
    add(
      "fmt",
      "Important",
      15,
      "Parts of the layout look like columns or tables, which many ATS read out of order.",
      d.tables
        ? "Table found in the file"
        : Math.round(d.gapRatio * 100) +
            "% of lines have wide gaps between text",
      "Use a single column with each heading above its content.",
    );
  if (!email)
    add(
      "fmt",
      "Critical",
      20,
      "No email address found.",
      "",
      "Add your email in the body of the resume, not in a header or footer.",
    );
  if (!phone)
    add(
      "fmt",
      "Important",
      10,
      "No phone number found.",
      "",
      "Add a phone number next to your email.",
    );
  if (!links.length)
    add(
      "fmt",
      "Minor",
      10,
      "No portfolio, GitHub, or LinkedIn link found.",
      "",
      "Add one or two profile links to your contact line.",
    );

  // Section organization
  if (!has("experience") && !has("projects"))
    add(
      "sec",
      "Critical",
      25,
      "No Experience or Projects section found.",
      "",
      "Add a section with your work, internship, or project history.",
    );
  if (!has("education"))
    add(
      "sec",
      "Critical",
      25,
      "No Education section found.",
      "",
      "Add your degree, school, and years.",
    );
  if (!has("skills"))
    add(
      "sec",
      "Important",
      20,
      "No Skills section found.",
      "",
      "Add a Skills section listing your tools, languages, and frameworks.",
    );
  if (!has("summary"))
    add(
      "sec",
      "Minor",
      5,
      "No summary or profile section found.",
      "",
      "Add a 2 to 3 line summary with your target role and strongest skills.",
    );
  if (has("experience") && !has("projects"))
    add(
      "sec",
      "Minor",
      5,
      "No Projects section found.",
      "",
      "Projects show hands-on work, especially if you have little job experience.",
    );
  const odd = Object.keys(H).filter((k) => !STD.includes(H[k].toLowerCase()));
  if (odd.length)
    add(
      "sec",
      "Minor",
      Math.min(9, 3 * odd.length),
      "Some headings are less common, so a parser may not recognize them.",
      odd.map((k) => H[k]).join(", "),
      "Use plain names such as Work Experience, Education, Skills, Projects.",
    );

  // Content quality
  const B = [...(S.experience || []), ...(S.projects || [])];
  let bl = B.filter((l) => BUL.test(l)).map((l) => l.replace(BUL, ""));
  if (bl.length < 2)
    bl = B.filter(
      (l) => l.split(/\s+/).length >= 7 && !/^\W*(19|20)\d{2}/.test(l),
    );
  const n = bl.length;
  if (n < 3)
    add(
      "con",
      "Critical",
      25,
      "Only " + n + " achievement bullet" + (n == 1 ? "" : "s") + " found.",
      "",
      "Write 3 to 5 bullets per role or project: what you did, how, and the result.",
    );
  else if (n < 6)
    add(
      "con",
      "Important",
      10,
      "Only " + n + " bullets in total.",
      "",
      "Add more detail on tasks and results.",
    );
  if (n) {
    const ok = bl.filter((l) => {
        const w = l
          .split(/\s+/)[0]
          .toLowerCase()
          .replace(/[^a-z]/g, "");
        return V.includes(w) || w.endsWith("ed");
      }),
      r = ok.length / n;
    if (r < 0.6)
      add(
        "con",
        "Important",
        12,
        Math.round(r * 100) + "% of bullets start with an action verb.",
        bl
          .filter((x) => !ok.includes(x))
          .slice(0, 2)
          .join(" | "),
        "Start each bullet with a verb such as Built, Designed, Improved.",
      );
    const m = bl.filter((l) => /\d/.test(l)).length;
    if (!m)
      add(
        "con",
        "Important",
        25,
        "None of your bullets include a number or measurable result.",
        "",
        "Add figures: users, records, time saved, percentages, team size.",
      );
    else if (m / n < 0.3)
      add(
        "con",
        "Minor",
        10,
        "Few bullets include a number or measurable result.",
        "",
        "Add figures to more bullets.",
      );
    const lg = bl.filter((l) => l.split(/\s+/).length > 30);
    if (lg.length)
      add(
        "con",
        "Minor",
        5,
        "Some bullets are very long.",
        lg[0].slice(0, 120) + "…",
        "Keep bullets under about 25 words.",
      );
    const sh = bl.filter((l) => l.split(/\s+/).length < 5);
    if (sh.length)
      add(
        "con",
        "Minor",
        4,
        "Some bullets are too short to say much.",
        sh[0],
        "Say what you did and the result.",
      );
  }
  const wk = [...new Set((text.match(WEAK) || []).map((s) => s.toLowerCase()))];
  if (wk.length)
    add(
      "con",
      "Minor",
      Math.min(15, 5 * wk.length),
      "Weak phrases found.",
      wk.join(", "),
      "Replace with direct action verbs and results.",
    );
  const sm = (S.summary || []).join(" ").toLowerCase(),
    gen = GEN.filter((w) => sm.includes(w));
  if (gen.length >= 3)
    add(
      "con",
      "Minor",
      8,
      "The summary relies on generic adjectives.",
      gen.join(", "),
      "Name your target role, key tools, and one concrete strength instead.",
    );
  const hits = [...new Set(tok(text).filter((t) => TECH.includes(t)))];
  if (hits.length < 5)
    add(
      "con",
      "Important",
      12,
      "Only " +
        hits.length +
        " specific skill keywords found (tools, languages, frameworks).",
      hits.join(", "),
      "List the specific technologies you use in Skills and inside your bullets.",
    );

  // Technical elements
  const dt = [S.experience, S.education, S.projects, S.certs]
    .flat()
    .filter(Boolean)
    .join("\n");
  const mn =
      dt.match(
        /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(?:19|20)\d{2}\b/gi,
      ) || [],
    nu = dt.match(/\b(?:0?[1-9]|1[0-2])[\/\-](?:\d{4}|\d{2})\b/g) || [];
  if (mn.length && nu.length)
    add(
      "tech",
      "Important",
      15,
      "Mixed date formats.",
      mn[0] + "  vs  " + nu[0],
      "Use one format everywhere, such as Jan 2024 – Apr 2024.",
    );
  const pr = [
    ...new Set(
      (text.match(/\b(present|current|ongoing|to date)\b/gi) || []).map((s) =>
        s.toLowerCase(),
      ),
    ),
  ];
  if (pr.length > 1)
    add(
      "tech",
      "Minor",
      5,
      "Different words used for a current role.",
      pr.join(", "),
      "Pick one, usually Present.",
    );
  const MO = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  let bad = null;
  for (const m of dt.matchAll(
    /([a-z]{3})[a-z]*\.?\s+((?:19|20)\d{2})\s*(?:-|–|—|to)\s*([a-z]{3})[a-z]*\.?\s+((?:19|20)\d{2})/gi,
  )) {
    const a = MO.indexOf(m[1].toLowerCase()),
      b = MO.indexOf(m[3].toLowerCase());
    if (a < 0 || b < 0) continue;
    if (+m[2] * 12 + a > +m[4] * 12 + b) {
      bad = m[0];
      break;
    }
  }
  if (bad)
    add(
      "tech",
      "Important",
      15,
      "A date range ends before it starts.",
      bad,
      "Check the start and end dates.",
    );
  const bs = new Set(text.match(/^[•▪●◦·‣\-–*]/gm) || []);
  if (bs.size > 1)
    add(
      "tech",
      "Minor",
      4,
      "Different bullet symbols are used.",
      [...bs].join(" "),
      "Use one bullet style.",
    );
  const rp = text.match(/\b(\w{3,})\s+\1\b/gi) || [];
  if (rp.length)
    add(
      "tech",
      "Minor",
      Math.min(9, 3 * rp.length),
      "Repeated words found.",
      [...new Set(rp)].slice(0, 3).join(", "),
      "Proofread these spots.",
    );
  if (phone) {
    const g = phone.replace(/\D/g, "").length;
    if (g < 10 || g > 13)
      add(
        "tech",
        "Minor",
        5,
        "The phone number looks unusual.",
        phone,
        "Check the digits.",
      );
  }

  // Job match
  let job = null;
  if (jd.trim()) {
    const jt = tok(jd),
      rt = new Set(tok(text)),
      f = {};
    jt.forEach((t) => (f[t] = (f[t] || 0) + 1));
    const kw = Object.keys(f).filter(
      (t) => TECH.includes(t) || (f[t] >= 3 && t.length > 3 && !STOP.has(t)),
    );
    const mt = kw.filter((k) => rt.has(k)),
      ms = kw.filter((k) => !rt.has(k));
    job = {
      score: kw.length ? Math.round((100 * mt.length) / kw.length) : 0,
      mt,
      ms,
      low: jt.length < 80 || kw.length < 5,
      n: kw.length,
    };
  }

  I.forEach((i) => {
    i.d = (DET.find((x) => x[0].test(i.m)) || [])[1] || "";
  });
  const W = { fmt: 0.2, sec: 0.2, con: 0.3, tech: 0.15 },
    sc = {};
  for (const c in W)
    sc[c] = Math.max(
      0,
      100 - I.filter((i) => i.c == c).reduce((a, i) => a + i.p, 0),
    );
  let tw = 0,
    ts = 0;
  for (const c in W) {
    tw += W[c];
    ts += W[c] * sc[c];
  }
  if (job) {
    tw += 0.15;
    ts += 0.15 * job.score;
  }
  return {
    text,
    S,
    I,
    sc,
    job,
    overall: Math.round(ts / tw),
    email,
    phone,
    links,
    name: (d.lines.find((l) => l.trim()) || "").split("\t")[0].trim(),
  };
}
