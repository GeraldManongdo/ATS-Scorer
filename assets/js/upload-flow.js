async function runScan() {
  const file = $("#file").files[0];
  const error = $("#scan-error");
  error.textContent = "";
  error.classList.remove("err");
  if (!file) {
    error.textContent = "Choose a PDF or DOCX resume first.";
    error.classList.add("err");
    $("#job-dialog").close();
    $("#file").focus();
    return;
  }

  const button = $("#run-scan");
  button.disabled = true;
  button.textContent = "Reviewing…";
  try {
    const buffer = await file.arrayBuffer();
    const name = file.name.toLowerCase();
    let documentData;
    if (name.endsWith(".pdf")) documentData = await readPDF(buffer);
    else if (name.endsWith(".docx")) documentData = await readDOCX(buffer);
    else throw Error("Choose a PDF or DOCX file.");

    const result = analyze(documentData, $("#jd").value);
    await saveResumeFile(file);
    sessionStorage.setItem("atsResumeReview", JSON.stringify(result));
    window.location.href = "results.html";
  } catch (e) {
    error.textContent =
      e.message ||
      "The file could not be read. Please try another PDF or DOCX.";
    error.classList.add("err");
  } finally {
    button.disabled = false;
    button.innerHTML = 'Continue to review <span aria-hidden="true">→</span>';
  }
}

function openResumeDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("atsResumeChecker", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("resumeFiles");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveResumeFile(file) {
  const db = await openResumeDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("resumeFiles", "readwrite");
    transaction
      .objectStore("resumeFiles")
      .put({ name: file.name, type: file.type, blob: file }, "current");
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

const reviewButton = $("#go");
if (reviewButton) {
  reviewButton.addEventListener("click", () => {
    const file = $("#file").files[0];
    if (!file) {
      $("#scan-error").textContent = "Choose a PDF or DOCX resume first.";
      $("#scan-error").classList.add("err");
      $("#file").focus();
      return;
    }
    $("#scan-error").textContent = "";
    $("#job-dialog").showModal();
  });
  $("#file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    $("#file-label").textContent = file ? file.name : "Choose a file to scan";
    if (file) {
      $("#scan-error").textContent = "";
      $("#scan-error").classList.remove("err");
    }
  });
  $("#run-scan").addEventListener("click", runScan);
  $("#skip-job").addEventListener("click", () => {
    $("#jd").value = "";
    $("#job-dialog").close();
    runScan();
  });
  $("#close-dialog").addEventListener("click", () => $("#job-dialog").close());
  $("#job-dialog").addEventListener("click", (event) => {
    if (event.target === $("#job-dialog")) $("#job-dialog").close();
  });
}

const output = $("#out");
if (output) {
  const saved = sessionStorage.getItem("atsResumeReview");
  if (saved) {
    try {
      render(JSON.parse(saved));
      output.setAttribute("aria-busy", "false");
    } catch {
      output.innerHTML =
        '<div class="result-card"><p class="err">This review could not be opened. Please scan your resume again.</p></div>';
      output.setAttribute("aria-busy", "false");
    }
  } else {
    output.innerHTML =
      '<div class="result-card"><p class="mut">No review is saved for this tab yet. <a href="index.html">Choose a resume to scan</a>.</p></div>';
    output.setAttribute("aria-busy", "false");
  }
}
