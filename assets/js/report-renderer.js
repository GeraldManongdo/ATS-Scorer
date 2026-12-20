function radar(r) {
  const axes = [];
  if (r.job) axes.push(["Job match", r.job.score]);
  axes.push(
    ["Format", r.sc.fmt],
    ["Content", r.sc.con],
    ["Sections", r.sc.sec],
    ["Technical", r.sc.tech],
  );

  const centerX = 220;
  const centerY = 170;
  const radius = 108;
  const point = (index, value, scale = 1) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.length;
    const distance = radius * (value / 100) * scale;
    return [
      (centerX + distance * Math.cos(angle)).toFixed(1),
      (centerY + distance * Math.sin(angle)).toFixed(1),
    ];
  };

  let svg =
    '<svg class="radar-chart" viewBox="0 0 440 350" role="img" aria-label="Radar chart showing ' +
    axes.map(([name, value]) => name + " " + value + " out of 100").join(", ") +
    '">';
  [25, 50, 75, 100].forEach((level) => {
    const points = axes
      .map((_, index) => point(index, level).join(","))
      .join(" ");
    svg += '<polygon class="radar-grid" points="' + points + '"/>';
  });
  axes.forEach((_, index) => {
    const end = point(index, 100);
    svg +=
      '<line class="radar-axis" x1="' +
      centerX +
      '" y1="' +
      centerY +
      '" x2="' +
      end[0] +
      '" y2="' +
      end[1] +
      '"/>';
  });
  svg +=
    '<polygon class="radar-area" points="' +
    axes.map(([, value], index) => point(index, value).join(",")).join(" ") +
    '"/>';

  axes.forEach(([name, value], index) => {
    const marker = point(index, value);
    const label = point(index, 100, 1.32);
    const anchor =
      Number(label[0]) < centerX - 12
        ? "end"
        : Number(label[0]) > centerX + 12
          ? "start"
          : "middle";
    svg +=
      '<circle class="radar-marker" cx="' +
      marker[0] +
      '" cy="' +
      marker[1] +
      '" r="4"/>';
    svg +=
      '<text class="radar-label" text-anchor="' +
      anchor +
      '"><tspan x="' +
      label[0] +
      '" y="' +
      label[1] +
      '">' +
      name +
      '</tspan><tspan class="radar-value" x="' +
      label[0] +
      '" dy="16">' +
      value +
      "</tspan></text>";
  });
  return svg + "</svg>";
}

function render(r) {
  let html =
    '<section class="report-section score-section" aria-labelledby="score-heading">';
  html +=
    '<p class="section-kicker">01 / Overall score</p><div class="result-card result-top"><div class="score-block"><div class="big" style="color:' +
    col(r.overall) +
    '">' +
    r.overall +
    '<span class="mut score-denominator">/100</span></div><div class="score-label">' +
    lab(r.overall) +
    '</div></div><div class="score-copy"><h2 id="score-heading">Your resume score</h2><p>Estimated ATS readiness based on the checks below. Start by reviewing any Critical findings.</p></div></div></section>';

  html +=
    '<section class="report-section breakdown-section" aria-labelledby="breakdown-heading"><p class="section-kicker">02 / Score breakdown</p><div class="breakdown-card result-card"><div class="breakdown-chart"><h2 id="breakdown-heading">Key areas</h2>' +
    radar(r) +
    '</div><div class="breakdown-list">';
  CATS.forEach(([category, name, description]) => {
    html +=
      '<div class="breakdown-row"><div class="breakdown-row-heading"><span>' +
      name +
      '</span><strong style="color:' +
      col(r.sc[category]) +
      '">' +
      r.sc[category] +
      '<span>/100</span></strong></div><div class="bar"><i style="width:' +
      r.sc[category] +
      "%;background:" +
      col(r.sc[category]) +
      '"></i></div><p>' +
      description +
      "</p></div>";
  });
  if (r.job) {
    html +=
      '<div class="breakdown-row"><div class="breakdown-row-heading"><span>Job match</span><strong style="color:' +
      col(r.job.score) +
      '">' +
      r.job.score +
      '<span>/100</span></strong></div><div class="bar"><i style="width:' +
      r.job.score +
      "%;background:" +
      col(r.job.score) +
      '"></i></div><p>Keywords found in the resume compared with the job description.</p></div>';
  }
  html += "</div></div></section>";

  html +=
    '<section class="report-section detailed-section" aria-labelledby="detailed-heading"><p class="section-kicker">03 / Findings and fixes</p><div class="detailed-heading"><div><h2 id="detailed-heading">Detailed analysis</h2><p>Recommended fixes are shown with each finding. Open “More detail” for the longer explanation.</p></div></div>';
  CATS.forEach(([category, name, description]) => {
    const findings = r.I.filter((item) => item.c === category).sort(
      (a, b) => b.p - a.p,
    );
    html +=
      '<article class="detail-group"><div class="detail-group-heading"><div><h3>' +
      name +
      "</h3><p>" +
      description +
      '</p></div><strong style="color:' +
      col(r.sc[category]) +
      '">' +
      r.sc[category] +
      "/100</strong></div>";
    if (findings.length) {
      html += '<ul class="finding-list">';
      findings.forEach((item) => {
        html +=
          '<li class="finding"><div class="finding-title"><span class="sev sev-' +
          item.sev.toLowerCase() +
          '">' +
          item.sev +
          "</span><strong>" +
          esc(item.m) +
          "</strong></div>";
        if (item.e)
          html += '<p class="finding-evidence">' + esc(item.e) + "</p>";
        if (item.f)
          html +=
            '<p class="finding-fix"><strong>Recommended fix</strong>' +
            esc(item.f) +
            "</p>";
        if (item.d)
          html +=
            '<details class="long-analysis"><summary>More detail</summary><p>' +
            esc(item.d) +
            "</p></details>";
        html += "</li>";
      });
      html += "</ul>";
    } else {
      html += '<p class="no-findings">No issues found in this area.</p>';
    }
    html += "</article>";
  });

  if (r.job) {
    const job = r.job;
    html +=
      '<article class="detail-group job-detail"><div class="detail-group-heading"><div><h3>Job match</h3><p>Terms found in the job description compared with your resume.</p></div><strong style="color:' +
      col(job.score) +
      '">' +
      job.score +
      "/100</strong></div>";
    if (job.low)
      html +=
        '<p class="mut">This job description has limited detail (' +
        job.n +
        " keywords found), so the match score is a rough estimate.</p>";
    html +=
      '<div class="keyword-columns"><div><h4>Matched (' +
      job.mt.length +
      ")</h4><p>" +
      (job.mt.map((k) => '<span class="tag">' + esc(k) + "</span>").join("") ||
        "None found") +
      "</p></div><div><h4>Missing (" +
      job.ms.length +
      ")</h4><p>" +
      (job.ms.map((k) => '<span class="tag">' + esc(k) + "</span>").join("") ||
        "None found") +
      '</p></div></div><p class="mut">Add a missing term only if it accurately describes your experience.</p></article>';
  }
  html += "</section>";

  const output = $("#out");
  output.innerHTML = html;
}
