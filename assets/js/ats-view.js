const atsFields = document.querySelector('#ats-fields');
const resumePreview = document.querySelector('#resume-preview');
const savedReview = sessionStorage.getItem('atsResumeReview');

function openResumeDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('atsResumeChecker', 1);

    request.onupgradeneeded = () => {
      request.result.createObjectStore('resumeFiles');
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getSavedResume() {
  const database = await openResumeDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction('resumeFiles', 'readonly');
    const request = transaction.objectStore('resumeFiles').get('current');

    request.onsuccess = () => {
      database.close();
      resolve(request.result);
    };

    request.onerror = () => {
      database.close();
      reject(request.error);
    };
  });
}

function addReadOnlyField(label, value, multiline = false, parent = atsFields) {
  const wrapper = document.createElement('label');
  wrapper.className = multiline ? 'ats-field ats-field-wide' : 'ats-field';

  const caption = document.createElement('span');
  caption.className = 'ats-field-label';
  caption.textContent = label;

  const control = document.createElement(multiline ? 'textarea' : 'input');
  control.className = 'ats-field-control';
  control.readOnly = true;
  control.value = value || 'Not found';
  control.setAttribute('aria-label', label);

  if (multiline) {
    control.rows = Math.max(3, Math.min(8, (value || '').split('\n').length + 1));
  }

  wrapper.append(caption, control);
  parent.append(wrapper);
}

function dateRangeInLine(line) {
  const months = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
  const start = `(?:${months}\\.?\\s+)?(?:19|20)\\d{2}`;
  const end = `(?:${months}\\.?\\s+)?(?:(?:19|20)\\d{2}|present|current|now|ongoing)`;
  const match = new RegExp(`(${start})\\s*(?:-|–|—|to)\\s*(${end})`, 'i').exec(line);

  if (!match) return null;
  return { index: match.index, length: match[0].length, start: match[1], end: match[2] };
}

function splitDatedRecords(lines) {
  const records = [];
  const pending = [];
  let current = null;

  lines.map(line => line.trim()).filter(Boolean).forEach(line => {
    const range = dateRangeInLine(line);

    if (range) {
      if (current) records.push(current);
      const beforeDate = line.slice(0, range.index).trim();
      const afterDate = line.slice(range.index + range.length).trim();
      current = {
        start: range.start,
        end: range.end,
        lead: beforeDate,
        lines: [...pending, ...(afterDate ? [afterDate] : [])]
      };
      pending.length = 0;
      return;
    }

    if (current) current.lines.push(line);
    else pending.push(line);
  });

  if (current) records.push(current);
  else if (pending.length) records.push({ start: 'Not detected', end: 'Not detected', lead: '', lines: pending });
  return records;
}

function cleanRecordLine(line) {
  return line.replace(/^[•▪●◦·‣\-–*]\s*/, '').trim();
}

function isLikelyRole(line) {
  return /\b(developer|engineer|manager|trainee|intern|analyst|designer|teacher|assistant|student|officer|specialist|consultant|coordinator|technician|director|executive|clerk|representative|accountant|nurse|programmer|scientist|supervisor|lead|administrator|writer|editor|operator|architect|sales|marketing)\b/i.test(line);
}

function splitRoleAndCompany(record) {
  const lines = record.lines.map(cleanRecordLine).filter(Boolean);
  const relation = record.lead.match(/^(.+?)\s+(?:at|@|\|)\s+(.+)$/i);

  if (relation) {
    return { role: relation[1].trim(), company: relation[2].trim(), remaining: lines };
  }

  if (record.lead) {
    return { role: record.lead, company: lines[0] || 'Not detected', remaining: lines.slice(1) };
  }

  const first = lines[0] || '';
  const second = lines[1] || '';
  if (isLikelyRole(second) && !isLikelyRole(first)) {
    return { role: second, company: first, remaining: lines.slice(2) };
  }

  return {
    role: first || 'Not detected',
    company: second || 'Not detected',
    remaining: lines.slice(2)
  };
}

function addRecordHeading(title, number) {
  const heading = document.createElement('h4');
  heading.className = 'ats-section-title';
  heading.textContent = number ? `${title} ${number}` : title;
  atsFields.append(heading);
}

function addRecordCard(className = '') {
  const card = document.createElement('section');
  card.className = `ats-record ${className}`.trim();
  atsFields.append(card);
  return card;
}

function renderSkillBadges(lines) {
  const section = document.createElement('section');
  section.className = 'ats-skill-section ats-field-wide';

  const label = document.createElement('h4');
  label.className = 'ats-field-label';
  label.textContent = 'Skills';

  const badges = document.createElement('div');
  badges.className = 'ats-skill-badges';
  const skills = lines
    .flatMap(line => line.replace(/^[•▪●◦·‣\-–*]\s*/, '').split(/[,;|]/))
    .map(skill => skill.trim())
    .filter(Boolean);

  if (skills.length) {
    skills.forEach(skill => {
      const badge = document.createElement('span');
      badge.className = 'ats-skill-badge';
      badge.textContent = skill;
      badges.append(badge);
    });
  } else {
    badges.textContent = 'No skills detected';
  }

  section.append(label, badges);
  atsFields.append(section);
}

function addCardField(card, label, value, multiline = false) {
  addReadOnlyField(label, value, multiline, card);
}

function renderExperience(lines) {
  const records = splitDatedRecords(lines);
  records.forEach((record, index) => {
    const parsed = splitRoleAndCompany(record);
    const card = addRecordCard('work-record');
    const heading = document.createElement('h5');
    heading.className = 'ats-record-heading';
    heading.textContent = `Work experience ${index + 1}`;
    card.append(heading);
    addCardField(card, 'Job title', parsed.role);
    addCardField(card, 'Company / employer', parsed.company);
    addCardField(card, 'Start month and year', record.start);
    addCardField(card, 'End month and year', record.end);
    if (parsed.remaining.length) addCardField(card, 'Work details', parsed.remaining.join('\n'), true);
  });
}

function renderEducation(lines) {
  const records = splitDatedRecords(lines);
  records.forEach((record, index) => {
    const content = [record.lead, ...record.lines].map(cleanRecordLine).filter(Boolean);
    const firstLine = content.shift() || '';
    const comma = firstLine.lastIndexOf(',');
    let program = 'Not detected';
    let school = 'Not detected';

    if (comma >= 0) {
      program = firstLine.slice(0, comma).trim() || 'Not detected';
      school = firstLine.slice(comma + 1).trim() || 'Not detected';
    } else if (/\b(school|university|college|institute|academy)\b/i.test(firstLine)) {
      school = firstLine;
      const programIndex = content.findIndex(line => !/\b(school|university|college|institute|academy)\b/i.test(line));
      if (programIndex >= 0) {
        program = content[programIndex];
      }
    } else {
      program = firstLine || 'Not detected';
      const schoolIndex = content.findIndex(line => /\b(school|university|college|institute|academy)\b/i.test(line));
      if (schoolIndex >= 0) {
        school = content[schoolIndex];
      }
    }
    const card = addRecordCard('education-record');
    const heading = document.createElement('h5');
    heading.className = 'ats-record-heading';
    heading.textContent = `Education ${index + 1}`;
    card.append(heading);
    addCardField(card, 'Degree / program', program || 'Not detected');
    addCardField(card, 'School / institution', school || 'Not detected');
    addCardField(card, 'Start month and year', record.start);
    addCardField(card, 'End month and year', record.end);
  });
}

function renderAtsFields(review) {
  atsFields.replaceChildren();
  atsFields.classList.add('ats-fields-grid');

  addReadOnlyField('Name', review.name);
  addReadOnlyField('Email', review.email);
  addReadOnlyField('Phone number', review.phone);
  addReadOnlyField('Profile links', review.links?.join('\n'));

  const sections = review.S || {};
  const labels = {
    summary: 'Professional summary',
    experience: 'Work experience',
    education: 'Education',
    skills: 'Skills',
    projects: 'Projects',
    certs: 'Certifications and training',
    languages: 'Languages'
  };

  Object.entries(labels).forEach(([key, label]) => {
    const lines = sections[key];
    if (!lines?.length) return;
    if (key === 'experience') {
      addRecordHeading(label, '');
      renderExperience(lines);
    } else if (key === 'education') {
      addRecordHeading(label, '');
      renderEducation(lines);
    } else if (key === 'skills') {
      renderSkillBadges(lines);
    } else {
      addReadOnlyField(label, lines.join('\n'), true);
    }
  });

  if (review.text) {
    addRecordHeading('Raw extracted text', '');
    addReadOnlyField('Text in ATS reading order', review.text, true);
  } else if (!Object.values(sections).some(lines => lines?.length)) {
    addReadOnlyField('Detected resume text', 'No readable text was extracted.', true);
  }
}

function safeDocumentFragment(html) {
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const allowedTags = new Set([
    'P', 'BR', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD',
    'STRONG', 'EM', 'B', 'I', 'U', 'BLOCKQUOTE', 'A'
  ]);

  function copySafeNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent);
    }

    if (node.nodeType !== Node.ELEMENT_NODE || !allowedTags.has(node.tagName)) {
      const safeChildren = document.createDocumentFragment();
      node.childNodes.forEach(child => safeChildren.append(copySafeNode(child)));
      return safeChildren;
    }

    const cleanNode = document.createElement(node.tagName.toLowerCase());

    if (node.tagName === 'A') {
      const href = node.getAttribute('href') || '';
      if (/^https?:\/\//i.test(href)) {
        cleanNode.setAttribute('href', href);
        cleanNode.setAttribute('rel', 'noreferrer');
      }
    }

    node.childNodes.forEach(child => cleanNode.append(copySafeNode(child)));
    return cleanNode;
  }

  const fragment = document.createDocumentFragment();
  parsed.body.childNodes.forEach(node => fragment.append(copySafeNode(node)));
  return fragment;
}

async function showPdf(blob) {
  resumePreview.replaceChildren();
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const desiredWidth = Math.min(resumePreview.clientWidth - 44, 850);
    const scale = Math.max(.5, desiredWidth / baseViewport.width);
    const viewport = page.getViewport({ scale });
    const pixelRatio = window.devicePixelRatio || 1;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    canvas.className = 'pdf-page-canvas';
    canvas.width = Math.floor(viewport.width * pixelRatio);
    canvas.height = Math.floor(viewport.height * pixelRatio);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const pageFrame = document.createElement('div');
    pageFrame.className = 'pdf-page-frame';
    pageFrame.append(canvas);
    resumePreview.append(pageFrame);

    await page.render({ canvasContext: context, viewport }).promise;
  }

}

async function showResumePreview(savedFile) {
  const fileType = savedFile.type || savedFile.name.toLowerCase();

  if (fileType.includes('pdf') || fileType.endsWith('.pdf')) {
    await showPdf(savedFile.blob);
    return;
  }

  if (fileType.includes('wordprocessingml') || fileType.endsWith('.docx')) {
    const result = await mammoth.convertToHtml({ arrayBuffer: await savedFile.blob.arrayBuffer() });
    const paper = document.createElement('article');
    paper.className = 'docx-preview';
    paper.append(safeDocumentFragment(result.value));
    resumePreview.replaceChildren(paper);
    return;
  }

  resumePreview.textContent = 'A preview is not available for this file type.';
}

async function loadAtsView() {
  if (savedReview) {
    try {
      renderAtsFields(JSON.parse(savedReview));
    } catch {
      atsFields.textContent = 'The extracted fields could not be opened. Please run the review again.';
    }
  } else {
    atsFields.textContent = 'No review is saved for this tab. Start a new resume check to see the extracted fields.';
  }

  try {
    const savedFile = await getSavedResume();
    if (savedFile) {
      await showResumePreview(savedFile);
    } else {
      resumePreview.textContent = 'The original resume is not available in this browser session. Run the review again to create a new preview.';
    }
  } catch {
    resumePreview.textContent = 'The resume preview could not be opened. Return to the upload page and run the check again.';
  }
}

loadAtsView();
