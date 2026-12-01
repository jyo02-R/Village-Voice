let mediaRecorder = null;
let mediaStream = null;
let audioChunks = [];
let audioBlob = null;
let audioPreviewUrl = null;
let recTimerInterval = null;
let recSeconds = 0;

const villageData = {
  "Kothavalasa": ["Dathi", "Kothavalasa", "Kantakapalli", "Nelivada"],
  "Bobbili": ["Piridi", "Bobbili", "Rangarayapuram"],
  "Vizianagaram": ["Ayyannapeta", "Gunkalam", "Koratam"]
};

function t(key) {
  return window.VV_I18N ? window.VV_I18N.t(key) : key;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// =======================
// MANDAL -> VILLAGE DROPDOWN
// =======================
const mandalSelect = document.getElementById("mandal");
const villageSelect = document.getElementById("village");

if (mandalSelect && villageSelect) {
  mandalSelect.addEventListener("change", function () {
    villageSelect.innerHTML = `<option value="">${escapeHtml(t("opt_select_village"))}</option>`;
    (villageData[this.value] || []).forEach((village) => {
      const option = document.createElement("option");
      option.value = village;
      option.textContent = village;
      villageSelect.appendChild(option);
    });
  });
}

// =======================
// USER REGISTRATION
// =======================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;
    const mandal = document.getElementById("mandal").value;
    const village = document.getElementById("village").value;
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(name.trim())) {
      alert("Name must contain only letters and spaces");
      return;
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone.trim())) {
      alert("Phone number must be a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      alert("Please enter a valid email address");
      return;
    }

    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    const normalizedUsername = username.trim().toLowerCase();
    if (!usernameRegex.test(normalizedUsername) || normalizedUsername.length < 4) {
      alert("Username must be at least 4 characters and contain only letters, numbers, or underscores (no spaces)");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    const user = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      mandal,
      village,
      username: normalizedUsername,
      password
    };

    try {
      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user)
      });

      const data = await response.json();

      if (response.ok) {
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("📝 Registration Successful!", {
            body: `Welcome to Village Voice, ${name}! Your account is now active.`
          });
        }
        alert("Registration Successful");
        window.location.href = "user-login.html";
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (err) {
      alert("Backend Not Running");
      console.error(err);
    }
  });
}

// =======================
// USER LOGIN
// =======================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: document.getElementById("loginUsername").value,
          password: document.getElementById("loginPassword").value
        })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("currentUser", JSON.stringify(data.user));
        window.location.href = "user-dashboard.html";
      } else {
        alert(data.message || "Login failed");
      }
    } catch (err) {
      alert("Cannot connect to Backend");
      console.error(err);
    }
  });
}

// =======================
// VOICE RECORDER STUDIO (Record, Pause/Resume, Stop, Play/Pause, Re-record, Delete)
// =======================
const startBtn = document.getElementById("startRecording");
const pauseBtn = document.getElementById("pauseRecording");
const stopBtn = document.getElementById("stopRecording");
const recordingStatusEl = document.getElementById("recordingStatus");
const recordingTimerEl = document.getElementById("recordingTimer");
const voicePreviewWrap = document.getElementById("voicePreviewWrap");
const audioPreviewEl = document.getElementById("audioPreview");
const playPreviewBtn = document.getElementById("playPreviewBtn");
const rerecordBtn = document.getElementById("rerecordBtn");
const deleteRecordingBtn = document.getElementById("deleteRecordingBtn");

function formatTimer(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function stopTimer() {
  if (recTimerInterval) {
    clearInterval(recTimerInterval);
    recTimerInterval = null;
  }
}

function startTimer(reset = false) {
  stopTimer();
  if (reset) {
    recSeconds = 0;
    if (recordingTimerEl) recordingTimerEl.textContent = "00:00";
  }
  recTimerInterval = setInterval(() => {
    recSeconds++;
    if (recordingTimerEl) recordingTimerEl.textContent = formatTimer(recSeconds);
  }, 1000);
}

function releaseMicStream() {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
}

function clearVoiceRecording() {
  audioBlob = null;
  audioChunks = [];
  if (audioPreviewEl) {
    audioPreviewEl.pause();
    audioPreviewEl.removeAttribute("src");
    audioPreviewEl.load();
  }
  if (audioPreviewUrl) {
    URL.revokeObjectURL(audioPreviewUrl);
    audioPreviewUrl = null;
  }
  if (voicePreviewWrap) voicePreviewWrap.style.display = "none";
  if (playPreviewBtn) playPreviewBtn.textContent = t("btn_play_rec");
  recSeconds = 0;
  if (recordingTimerEl) recordingTimerEl.textContent = "00:00";
  if (recordingStatusEl) recordingStatusEl.textContent = t("rec_idle");
  if (startBtn) startBtn.disabled = false;
  if (pauseBtn) {
    pauseBtn.disabled = true;
    pauseBtn.textContent = t("btn_pause_rec");
  }
  if (stopBtn) stopBtn.disabled = true;
}

async function beginRecording() {
  try {
    clearVoiceRecording();
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(mediaStream);
    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      stopTimer();
      releaseMicStream();

      const mimeType = (mediaRecorder && mediaRecorder.mimeType) || "audio/webm";
      audioBlob = new Blob(audioChunks, { type: mimeType });
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
      audioPreviewUrl = URL.createObjectURL(audioBlob);

      if (audioPreviewEl) {
        audioPreviewEl.src = audioPreviewUrl;
      }
      if (voicePreviewWrap) {
        voicePreviewWrap.style.display = "flex";
      }
      if (recordingStatusEl) {
        recordingStatusEl.textContent = t("rec_saved");
      }
      if (startBtn) startBtn.disabled = false;
      if (pauseBtn) {
        pauseBtn.disabled = true;
        pauseBtn.textContent = t("btn_pause_rec");
      }
      if (stopBtn) stopBtn.disabled = true;
    };

    mediaRecorder.start(250);
    startTimer(true);
    if (recordingStatusEl) recordingStatusEl.textContent = t("rec_recording");
    if (startBtn) startBtn.disabled = true;
    if (pauseBtn) {
      pauseBtn.disabled = false;
      pauseBtn.textContent = t("btn_pause_rec");
    }
    if (stopBtn) stopBtn.disabled = false;
  } catch (err) {
    releaseMicStream();
    alert("Microphone permission denied or not supported in this browser.");
    console.error(err);
  }
}

if (startBtn && stopBtn && pauseBtn) {
  startBtn.addEventListener("click", beginRecording);

  pauseBtn.addEventListener("click", () => {
    if (!mediaRecorder) return;
    if (mediaRecorder.state === "recording") {
      mediaRecorder.pause();
      stopTimer();
      pauseBtn.textContent = t("btn_resume_rec");
      if (recordingStatusEl) recordingStatusEl.textContent = t("rec_paused");
    } else if (mediaRecorder.state === "paused") {
      mediaRecorder.resume();
      startTimer(false);
      pauseBtn.textContent = t("btn_pause_rec");
      if (recordingStatusEl) recordingStatusEl.textContent = t("rec_recording");
    }
  });

  stopBtn.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
  });

  if (playPreviewBtn && audioPreviewEl) {
    playPreviewBtn.addEventListener("click", () => {
      if (!audioPreviewEl.src) return;
      if (audioPreviewEl.paused) {
        audioPreviewEl.play();
      } else {
        audioPreviewEl.pause();
      }
    });

    audioPreviewEl.addEventListener("play", () => {
      playPreviewBtn.textContent = t("btn_pause_play");
    });
    audioPreviewEl.addEventListener("pause", () => {
      playPreviewBtn.textContent = t("btn_play_rec");
    });
    audioPreviewEl.addEventListener("ended", () => {
      playPreviewBtn.textContent = t("btn_play_rec");
    });
  }

  if (rerecordBtn) {
    rerecordBtn.addEventListener("click", () => {
      beginRecording();
    });
  }

  if (deleteRecordingBtn) {
    deleteRecordingBtn.addEventListener("click", () => {
      clearVoiceRecording();
    });
  }
}

// =======================
// USER DASHBOARD HEADER & AUTH
// =======================
const welcomeEl = document.getElementById("welcomeUser");
const complaintLangSelect = document.getElementById("language");
if (complaintLangSelect) {
  complaintLangSelect.addEventListener("change", () => {
    complaintLangSelect.dataset.userChanged = "true";
  });
}

function renderWelcomeUser() {
  if (!welcomeEl) return;
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser) {
    window.location.href = "user-login.html";
    return;
  }
  welcomeEl.innerHTML = `
    <div style="font-size:17px;font-weight:bold;color:#1e293b;margin-bottom:4px;">
      ${escapeHtml(t("welcome_label"))} <span style="color:#2E7D32;">${escapeHtml(currentUser.name)}</span>
    </div>
    <div style="font-size:13px;color:#475569;display:flex;gap:14px;flex-wrap:wrap;">
      <span><strong>${escapeHtml(t("village_label"))}</strong> ${escapeHtml(currentUser.village)}</span>
      <span><strong>${escapeHtml(t("mandal_label"))}</strong> ${escapeHtml(currentUser.mandal)}</span>
    </div>
  `;
}

if (welcomeEl) {
  renderWelcomeUser();
}

// =======================
// DUPLICATE CHECK BEFORE SUBMISSION
// =======================
const categoryEl = document.getElementById("category");
const descriptionEl = document.getElementById("description");
const duplicateWarningBox = document.getElementById("duplicateWarningBox");
const duplicateMatchesList = document.getElementById("duplicateMatchesList");
let dupCheckTimer = null;

async function runDuplicateCheck() {
  if (!categoryEl || !duplicateWarningBox || !duplicateMatchesList) return;
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const category = categoryEl.value;
  const description = descriptionEl ? descriptionEl.value.trim() : "";

  if (!currentUser || !category) {
    duplicateWarningBox.style.display = "none";
    return;
  }

  try {
    const res = await fetch("/api/complaints/check-duplicate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        village: currentUser.village,
        category,
        description
      })
    });
    const data = await res.json();
    if (data.success && Array.isArray(data.matches) && data.matches.length > 0) {
      duplicateMatchesList.innerHTML = data.matches
        .map((m) => {
          const descPreview = m.description
            ? escapeHtml(m.description.slice(0, 90)) + (m.description.length > 90 ? "..." : "")
            : escapeHtml(t("voice_only_label"));
          return `<li><strong>${escapeHtml(m.complaintId)}</strong> (${escapeHtml(window.VV_I18N ? VV_I18N.translateStatus(m.status) : m.status)}) — ${descPreview}</li>`;
        })
        .join("");
      duplicateWarningBox.style.display = "block";
    } else {
      duplicateWarningBox.style.display = "none";
    }
  } catch (err) {
    console.error("Duplicate check failed:", err);
  }
}

if (categoryEl && descriptionEl) {
  categoryEl.addEventListener("change", runDuplicateCheck);
  descriptionEl.addEventListener("input", () => {
    clearTimeout(dupCheckTimer);
    dupCheckTimer = setTimeout(runDuplicateCheck, 500);
  });
}

function resolveMediaUrl(val) {
  if (!val) return "";
  if (val.startsWith("/api/") || val.startsWith("http") || val.startsWith("data:")) return val;
  return "/uploads/" + encodeURIComponent(val);
}

async function compressImageIfNeeded(file) {
  if (!file || !file.type || !file.type.startsWith("image/") || file.size <= 1.2 * 1024 * 1024) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.82
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

// =======================
// COMPLAINT SUBMIT
// =======================
const complaintForm = document.getElementById("complaintForm");

if (complaintForm) {
  complaintForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    if (!currentUser) {
      alert("Please Login First");
      window.location.href = "user-login.html";
      return;
    }

    const descriptionText = (document.getElementById("description")?.value || "").trim();
    if (!descriptionText && !audioBlob) {
      alert("Please enter a complaint description or record a voice complaint.");
      return;
    }

    const formData = new FormData();
    formData.append("complaintId", "VV" + Date.now());
    formData.append("userId", currentUser._id);
    formData.append("name", currentUser.name);
    formData.append("mandal", currentUser.mandal);
    formData.append("village", currentUser.village);
    formData.append("category", document.getElementById("category").value);
    formData.append("language", document.getElementById("language").value || "English");
    formData.append("priority", document.getElementById("priority")?.value || "Medium");
    formData.append("description", descriptionText);

    const rawImage = document.getElementById("image")?.files[0];
    if (rawImage) {
      const processedImage = await compressImageIfNeeded(rawImage);
      formData.append("image", processedImage);
    }

    if (audioBlob) {
      formData.append("audio", audioBlob, "recording.webm");
    }

    try {
      const response = await fetch("/api/complaints", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        let msg = data.message || "Complaint Submitted Successfully";
        if (data.autoEscalated) {
          msg += "\n🚦 Priority automatically elevated due to urgent keywords.";
        }
        if (data.isPotentialDuplicate) {
          msg += "\n🔁 Note: Marked as related to an existing complaint in your village.";
        }
        alert(msg);
        complaintForm.reset();
        clearVoiceRecording();
        if (duplicateWarningBox) duplicateWarningBox.style.display = "none";
        if (window.VV_I18N && complaintLangSelect) {
          delete complaintLangSelect.dataset.userChanged;
          complaintLangSelect.value = VV_I18N.getLang() === "te" ? "Telugu" : "English";
        }
        loadMyComplaints();
      } else {
        alert(data.message || "Failed to submit complaint");
      }
    } catch (err) {
      console.error(err);
      alert("Cannot Connect To Backend");
    }
  });
}

// =======================
// STATUS BADGES & TRACKER
// =======================
function getStatusBadgeClass(status) {
  if (status === "In Progress") return "badge-progress";
  if (status === "Resolved" || status === "Completed") return "badge-resolved";
  return "badge-pending";
}

function getPriorityBadgeClass(priority) {
  if (priority === "Urgent") return "badge-urgent";
  if (priority === "High") return "badge-high";
  if (priority === "Low") return "badge-low";
  return "badge-medium";
}

function renderTrackerSteps(status) {
  const normalized = status === "Completed" ? "Resolved" : status;
  const pClass = normalized === "Pending" ? "pending-active" : "done";
  const iClass = normalized === "In Progress" ? "active" : normalized === "Resolved" ? "done" : "";
  const rClass = normalized === "Resolved" ? "done" : "";

  const pLabel = window.VV_I18N ? VV_I18N.t("status_pending") : "Pending";
  const iLabel = window.VV_I18N ? VV_I18N.t("status_in_progress") : "In Progress";
  const rLabel = window.VV_I18N ? VV_I18N.t("status_resolved") : "Resolved";

  return `
    <div class="tracker-steps">
      <span class="tracker-step ${pClass}">1. ${escapeHtml(pLabel)}</span>
      <span>→</span>
      <span class="tracker-step ${iClass}">2. ${escapeHtml(iLabel)}</span>
      <span>→</span>
      <span class="tracker-step ${rClass}">3. ${escapeHtml(rLabel)}</span>
    </div>
  `;
}

// =======================
// LOAD MY COMPLAINTS
// =======================
let cachedMyComplaints = [];

function renderMyComplaints(complaints) {
  const container = document.getElementById("myComplaints");
  if (!container) return;

  if (!complaints || complaints.length === 0) {
    container.innerHTML = `<p style="color:#6b7280;padding:12px;">${escapeHtml(t("my_complaints_empty"))}</p>`;
    return;
  }

  container.innerHTML = complaints
    .map((c) => {
      const statusText = window.VV_I18N ? VV_I18N.translateStatus(c.status) : c.status;
      const catText = window.VV_I18N ? VV_I18N.translateCategory(c.category) : c.category;
      const priText = window.VV_I18N ? VV_I18N.translatePriority(c.priority) : c.priority;
      const descHtml = c.description
        ? `<p style="margin:8px 0;color:#374151;">${escapeHtml(c.description)}</p>`
        : `<p style="margin:8px 0;color:#6b7280;font-style:italic;">${escapeHtml(t("voice_only_label"))}</p>`;

      const audioSrc = resolveMediaUrl(c.audio);
      const audioHtml = audioSrc
        ? `<div style="margin:8px 0;"><audio controls preload="metadata" src="${audioSrc}" style="width:100%;max-width:420px;" onerror="this.outerHTML='<small style=&quot;color:#6b7280;&quot;>🎤 Voice recording unavailable (previous temporary server file expired)</small>'"></audio></div>`
        : "";

      const imageSrc = resolveMediaUrl(c.image);
      const imageHtml = imageSrc
        ? `<div style="margin:8px 0;"><img src="${imageSrc}" alt="Complaint attachment" style="max-width:200px;border-radius:10px;border:1px solid #e5e7eb;" onerror="this.outerHTML='<small style=&quot;color:#6b7280;&quot;>📷 Image unavailable (previous temporary server file expired)</small>'"></div>`
        : "";

      const noteHtml = c.statusRemark
        ? `<div style="margin-top:8px;padding:8px 10px;background:#f8fafc;border-left:3px solid #2563eb;border-radius:6px;font-size:12px;"><strong>${escapeHtml(t("official_note_label"))}</strong> ${escapeHtml(c.statusRemark)}</div>`
        : "";

      const reopenBadge = c.reopenCount > 0
        ? `<span class="badge badge-reopened">🔄 ${escapeHtml(t("reopened_badge"))} (${c.reopenCount})</span>`
        : "";

      const dupBadge = c.isPotentialDuplicate
        ? `<span class="badge badge-duplicate">🔁 ${escapeHtml(t("duplicate_badge"))}</span>`
        : "";

      let actionsHtml = "";
      if (c.status === "Resolved") {
        actionsHtml += `<button type="button" class="btn-small btn-reopen" onclick="openReopenModal('${c._id}')">${escapeHtml(t("btn_reopen"))}</button>`;
        if (!c.feedback || !c.feedback.rating) {
          actionsHtml += `<button type="button" class="btn-small btn-feedback" onclick="openFeedbackModal('${c._id}')">${escapeHtml(t("btn_feedback"))}</button>`;
        }
      }

      let feedbackDisplay = "";
      if (c.feedback && c.feedback.rating) {
        const stars = "★".repeat(c.feedback.rating) + "☆".repeat(5 - c.feedback.rating);
        const solvedLabel = c.feedback.actuallySolved ? t("solved_yes") : t("solved_no");
        feedbackDisplay = `
          <div style="margin-top:8px;padding:8px 10px;background:#fefce8;border:1px solid #fde047;border-radius:8px;font-size:12px;">
            <strong>${escapeHtml(t("feedback_given"))}</strong> <span style="color:#ca8a04;font-size:14px;">${stars}</span> (${escapeHtml(solvedLabel)})
            ${c.feedback.comment ? `<div style="color:#4b5563;margin-top:4px;">"${escapeHtml(c.feedback.comment)}"</div>` : ""}
          </div>
        `;
      }

      const createdStr = c.createdAt ? new Date(c.createdAt).toLocaleString() : "";

      return `
        <div class="complaint-card">
          <div class="complaint-card-top">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="color:#111827;">${escapeHtml(c.complaintId)}</strong>
              <span style="color:#4b5563;font-weight:600;">• ${escapeHtml(catText)}</span>
              <span class="badge ${getPriorityBadgeClass(c.priority)}">${escapeHtml(priText)}</span>
              ${reopenBadge}
              ${dupBadge}
            </div>
            <span class="badge ${getStatusBadgeClass(c.status)}">${escapeHtml(statusText)}</span>
          </div>

          ${renderTrackerSteps(c.status)}
          ${descHtml}
          ${audioHtml}
          ${imageHtml}
          ${noteHtml}
          ${feedbackDisplay}

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;">
            <small style="color:#6b7280;">🕒 ${escapeHtml(createdStr)}</small>
            <div class="complaint-actions-row" style="margin-top:0;">${actionsHtml}</div>
          </div>
        </div>
      `;
    })
    .join("");
}

async function loadMyComplaints() {
  const container = document.getElementById("myComplaints");
  if (!container) return;

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser) return;

  try {
    const response = await fetch("/api/complaints/" + currentUser._id);
    const complaints = await response.json();
    cachedMyComplaints = Array.isArray(complaints) ? complaints : [];
    renderMyComplaints(cachedMyComplaints);
  } catch (err) {
    console.error(err);
  }
}

// =======================
// REOPEN & FEEDBACK MODALS
// =======================
function openReopenModal(id) {
  document.getElementById("reopenComplaintId").value = id;
  document.getElementById("reopenReason").value = "";
  document.getElementById("reopenModal").classList.add("open");
}

function closeReopenModal() {
  document.getElementById("reopenModal").classList.remove("open");
}

const reopenForm = document.getElementById("reopenForm");
if (reopenForm) {
  reopenForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("reopenComplaintId").value;
    const reason = document.getElementById("reopenReason").value.trim();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`/api/complaints/${id}/reopen`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },
        body: JSON.stringify({ reason })
      });
      const data = await res.json();
      if (res.ok) {
        closeReopenModal();
        alert(data.message || "Complaint reopened");
        loadMyComplaints();
      } else {
        alert(data.message || "Could not reopen complaint");
      }
    } catch (err) {
      alert("Error connecting to server");
    }
  });
}

function openFeedbackModal(id) {
  document.getElementById("feedbackComplaintId").value = id;
  document.getElementById("fbActuallySolved").value = "true";
  document.getElementById("fbComment").value = "";
  setFeedbackStars(5);
  document.getElementById("feedbackModal").classList.add("open");
}

function closeFeedbackModal() {
  document.getElementById("feedbackModal").classList.remove("open");
}

function setFeedbackStars(val) {
  const ratingInput = document.getElementById("fbRatingValue");
  if (ratingInput) ratingInput.value = String(val);
  document.querySelectorAll("#starPicker .star-btn").forEach((btn) => {
    const bVal = Number(btn.getAttribute("data-val"));
    btn.classList.toggle("selected", bVal <= val);
  });
}

document.querySelectorAll("#starPicker .star-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setFeedbackStars(Number(btn.getAttribute("data-val")));
  });
});

const feedbackForm = document.getElementById("feedbackForm");
if (feedbackForm) {
  feedbackForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("feedbackComplaintId").value;
    const actuallySolved = document.getElementById("fbActuallySolved").value === "true";
    const rating = Number(document.getElementById("fbRatingValue").value);
    const comment = document.getElementById("fbComment").value.trim();
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`/api/complaints/${id}/feedback`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },
        body: JSON.stringify({ rating, actuallySolved, comment })
      });
      const data = await res.json();
      if (res.ok) {
        closeFeedbackModal();
        alert(data.message || "Feedback submitted");
        loadMyComplaints();
      } else {
        alert(data.message || "Could not submit feedback");
      }
    } catch (err) {
      alert("Error connecting to server");
    }
  });
}

// =======================
// USER NOTIFICATIONS
// =======================
const userNotifBell = document.getElementById("userNotifBell");
const userNotifDropdown = document.getElementById("userNotifDropdown");
const userNotifCount = document.getElementById("userNotifCount");
const userNotifList = document.getElementById("userNotifList");
const markAllUserNotifBtn = document.getElementById("markAllUserNotifBtn");
let lastNotifIds = new Set();
let firstNotifFetch = true;

async function loadUserNotifications() {
  if (!userNotifList) return;
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await fetch("/api/complaints/notifications/my", {
      headers: { Authorization: "Bearer " + token }
    });
    if (!res.ok) return;
    const data = await res.json();
    const list = data.notifications || [];
    const unread = data.unreadCount || 0;

    if (userNotifCount) {
      userNotifCount.textContent = String(unread);
      userNotifCount.style.display = unread > 0 ? "inline-block" : "none";
    }

    if (!firstNotifFetch && "Notification" in window && Notification.permission === "granted") {
      list.filter((n) => !n.read && !lastNotifIds.has(n._id)).forEach((n) => {
        new Notification(n.title, { body: n.message });
      });
    }
    firstNotifFetch = false;
    lastNotifIds = new Set(list.map((n) => n._id));

    if (list.length === 0) {
      userNotifList.innerHTML = `<div style="padding:14px;text-align:center;color:#6b7280;font-size:13px;">${escapeHtml(t("notif_empty"))}</div>`;
      return;
    }

    userNotifList.innerHTML = list
      .map((n) => `
        <div class="notif-item ${n.read ? "" : "unread"}" onclick="markUserNotificationRead('${n._id}')">
          <div class="notif-item-title">${escapeHtml(n.title)}</div>
          <div class="notif-item-msg">${escapeHtml(n.message)}</div>
          <div class="notif-item-time">${new Date(n.createdAt).toLocaleString()}</div>
        </div>
      `)
      .join("");
  } catch (err) {
    console.error("Failed to fetch notifications:", err);
  }
}

async function markUserNotificationRead(notifId) {
  const token = localStorage.getItem("token");
  if (!token) return;
  await fetch(`/api/complaints/notifications/${notifId}/read`, {
    method: "PUT",
    headers: { Authorization: "Bearer " + token }
  });
  loadUserNotifications();
}

if (userNotifBell && userNotifDropdown) {
  userNotifBell.addEventListener("click", (e) => {
    e.stopPropagation();
    userNotifDropdown.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    if (!userNotifDropdown.contains(e.target) && !userNotifBell.contains(e.target)) {
      userNotifDropdown.classList.remove("open");
    }
  });
}

if (markAllUserNotifBtn) {
  markAllUserNotifBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) return;
    await fetch("/api/complaints/notifications/read-all", {
      method: "PUT",
      headers: { Authorization: "Bearer " + token }
    });
    loadUserNotifications();
  });
}

if (document.getElementById("myComplaints")) {
  loadMyComplaints();
  loadUserNotifications();
  setInterval(() => {
    loadUserNotifications();
    loadMyComplaints();
  }, 20000);
}

window.addEventListener("vv:langchange", () => {
  renderWelcomeUser();
  if (cachedMyComplaints.length > 0 || document.getElementById("myComplaints")) {
    renderMyComplaints(cachedMyComplaints);
  }
  loadUserNotifications();
});

function logout() {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("token");
  localStorage.removeItem("adminToken");
  localStorage.removeItem("sarpanch");
  window.location.href = "index.html";
}
