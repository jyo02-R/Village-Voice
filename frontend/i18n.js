(function () {
  const TRANSLATIONS = {
    en: {
      brand_name: "Village Voice",
      nav_home: "Home",
      nav_about: "About",
      nav_stats: "Statistics",
      nav_register: "Register",
      nav_login: "Login",
      nav_contact: "Contact",

      hero_title: "🌾 Village Voice",
      hero_subtitle: "Your Voice, Our Responsibility",
      hero_desc: "Digital Complaint Management System for Rural Infrastructure",
      btn_register: "📝 Register",
      btn_user_login: "👤 User Login",
      btn_sarpanch_login: "🏛️ Sarpanch Login",

      about_heading: "About Village Voice",
      about_body: "Village Voice is a Rural Infrastructure Complaint Management System developed to help villagers report infrastructure issues easily. Users can submit complaints regarding roads, drainage, water supply, sanitation, street lights and other village problems using English, Telugu, images and voice recordings. The concerned Sarpanch can monitor and resolve complaints efficiently.",
      card_road_title: "Road Issues",
      card_road_desc: "Report damaged roads.",
      card_water_title: "Water Supply",
      card_water_desc: "Report water problems.",
      card_light_title: "Street Lights",
      card_light_desc: "Report faulty lights.",
      card_sanitation_title: "Sanitation",
      card_sanitation_desc: "Report garbage issues.",

      stats_heading: "📊 Village-Level Public Statistics",
      stats_subheading: "Transparent tracking of complaints and resolution rates across villages.",
      stats_filter_mandal: "All Mandals",
      stats_total: "Total Complaints",
      stats_pending: "Pending",
      stats_in_progress: "In Progress",
      stats_resolved: "Resolved",
      stats_resolution_rate: "Resolution Rate",
      stats_avg_rating: "Citizen Rating",
      stats_village_col: "Village",
      stats_mandal_col: "Mandal",
      stats_rate_col: "Resolution %",
      stats_empty: "No complaints recorded yet for the selected filter.",
      stats_loading: "Loading village statistics...",

      contact_heading: "Contact Us",
      contact_phone: "📞 Phone : 9876543210",
      contact_email: "📧 Email : villagevoice@gmail.com",
      contact_address: "📍 Address : Rural Service Center",
      footer_text: "© 2026 Village Voice | Rural Infrastructure Complaint Management System",

      reg_heading: "📝 User Registration",
      ph_fullname: "Full Name",
      ph_phone: "Phone Number",
      ph_email: "Email Address",
      opt_select_mandal: "Select Mandal",
      opt_select_village: "Select Village",
      ph_create_user: "Create Username",
      ph_create_pass: "Create Password",
      btn_submit_register: "Register",
      link_have_account: "Already registered? Login here",
      link_back_home: "← Back to Home",

      login_heading: "👤 User Login",
      ph_username: "Username",
      ph_password: "Password",
      btn_login: "Login",
      link_no_account: "New villager? Register here",

      sarpanch_select_heading: "🏛️ Sarpanch Login",
      btn_continue: "Continue",
      sarpanch_login_heading: "🏛️ Village Admin Login",

      dash_heading: "📢 Register Complaint",
      welcome_label: "👋 Welcome,",
      village_label: "🏡 Village:",
      mandal_label: "🏢 Mandal:",
      notif_title: "Notifications",
      notif_mark_all: "Mark all read",
      notif_empty: "No notifications yet.",
      opt_select_cat: "Select Category",
      cat_road: "Road Damage",
      cat_water: "Water Supply",
      cat_drainage: "Drainage",
      cat_light: "Street Light",
      cat_garbage: "Garbage Collection",
      cat_other: "Other",
      opt_select_lang: "Complaint Language",
      lang_english: "English",
      lang_telugu: "Telugu",
      lbl_priority: "🚦 Urgency / Priority",
      pri_low: "Low - Minor issue",
      pri_medium: "Medium - Standard issue",
      pri_high: "High - Needs quick action",
      pri_urgent: "Urgent - Safety / Emergency 🚨",
      lbl_description: "📝 Complaint Description (Optional if recording voice)",
      ph_description: "Describe your issue (optional if you record a voice complaint)",
      lbl_upload_image: "📷 Upload Image (Optional)",
      lbl_voice_complaint: "🎤 Voice Complaint (Record, Play, Pause, Delete or Re-record)",
      btn_start_rec: "🎤 Record",
      btn_pause_rec: "⏸ Pause",
      btn_resume_rec: "▶ Resume",
      btn_stop_rec: "⏹ Stop",
      btn_play_rec: "▶ Play Preview",
      btn_pause_play: "⏸ Pause Preview",
      btn_rerecord: "🔄 Re-record",
      btn_delete_rec: "🗑️ Delete",
      rec_idle: "Ready to record voice complaint",
      rec_recording: "Recording in progress...",
      rec_paused: "Recording paused",
      rec_saved: "Voice recording ready — you can play, pause, delete, or re-record before submitting.",
      dup_warning_title: "⚠️ Similar Complaint(s) Already Reported in Your Village",
      dup_warning_note: "You can still submit if this is a separate location or new occurrence.",
      btn_submit_complaint: "📩 Submit Complaint",
      my_complaints_heading: "📋 My Complaints & Status Tracking",
      my_complaints_empty: "You have not submitted any complaints yet.",
      btn_reopen: "🔄 Reopen",
      btn_feedback: "⭐ Rate Resolution",
      btn_logout: "🚪 Logout",

      status_pending: "Pending",
      status_in_progress: "In Progress",
      status_resolved: "Resolved",
      voice_only_label: "(Voice complaint only)",
      reopened_badge: "Reopened",
      duplicate_badge: "Similar / Repeated Issue",
      official_note_label: "Official Note:",
      feedback_given: "Your Feedback:",
      solved_yes: "Solved",
      solved_no: "Not Solved",

      reopen_modal_title: "🔄 Reopen Complaint",
      reopen_modal_desc: "Let the Sarpanch know why this issue is still unresolved.",
      ph_reopen_reason: "Explain what is still not fixed...",
      btn_confirm_reopen: "Reopen Complaint",
      btn_cancel: "Cancel",

      fb_modal_title: "⭐ Rate Problem Resolution",
      fb_question: "Was the problem actually solved?",
      fb_yes: "✅ Yes, problem solved",
      fb_no: "❌ No, still unresolved",
      fb_rating_label: "Rating (1 to 5 stars)",
      ph_fb_comment: "Share any comments about the work quality (optional)...",
      btn_submit_feedback: "Submit Feedback",

      sarpanch_dash_title: "Village Complaints Dashboard",
      sarpanch_urgent_banner: "🚨 Urgent / High Priority Issues Pending Attention",
      filter_all_status: "All Statuses",
      filter_all_priority: "All Priorities",
      filter_duplicates_only: "Potential Duplicates Only",
      btn_change_password: "🔑 Change Password"
    },
    te: {
      brand_name: "గ్రామ వాణి (Village Voice)",
      nav_home: "హోమ్",
      nav_about: "మా గురించి",
      nav_stats: "గ్రామ గణాంకాలు",
      nav_register: "నమోదు",
      nav_login: "లాగిన్",
      nav_contact: "సంప్రదించండి",

      hero_title: "🌾 గ్రామ వాణి",
      hero_subtitle: "మీ గొంతుక, మా బాధ్యత",
      hero_desc: "గ్రామీణ మౌలిక సదుపాయాల డిజిటల్ ఫిర్యాదుల నిర్వహణ వ్యవస్థ",
      btn_register: "📝 నమోదు చేసుకోండి",
      btn_user_login: "👤 గ్రామస్తుల లాగిన్",
      btn_sarpanch_login: "🏛️ సర్పంచ్ లాగిన్",

      about_heading: "గ్రామ వాణి గురించి",
      about_body: "గ్రామ వాణి అనేది గ్రామస్తులు తమ గ్రామంలోని సమస్యలను సులభంగా తెలియజేయడానికి రూపొందించిన గ్రామీణ మౌలిక సదుపాయాల ఫిర్యాదుల వ్యవస్థ. రోడ్లు, డ్రైనేజీ, తాగునీరు, పారిశుధ్యం, వీధి దీపాలు మరియు ఇతర సమస్యలను ఇంగ్లీష్, తెలుగు, ఫోటోలు మరియు వాయిస్ రికార్డింగ్ ద్వారా పంపవచ్చు. సంబంధిత సర్పంచ్ ఫిర్యాదులను పరిశీలించి పరిష్కరిస్తారు.",
      card_road_title: "రోడ్డు సమస్యలు",
      card_road_desc: "దెబ్బతిన్న రోడ్లపై ఫిర్యాదు చేయండి.",
      card_water_title: "తాగునీటి సరఫరా",
      card_water_desc: "నీటి సమస్యలను తెలియజేయండి.",
      card_light_title: "వీధి దీపాలు",
      card_light_desc: "పనిచేయని దీపాలపై ఫిర్యాదు చేయండి.",
      card_sanitation_title: "పారిశుధ్యం",
      card_sanitation_desc: "చెత్త మరియు శుభ్రత సమస్యలను పంపండి.",

      stats_heading: "📊 గ్రామ స్థాయి ప్రజా గణాంకాలు",
      stats_subheading: "గ్రామాల వారీగా వచ్చిన ఫిర్యాదులు మరియు పరిష్కార శాతాన్ని పారదర్శకంగా చూడండి.",
      stats_filter_mandal: "అన్ని మండలాలు",
      stats_total: "మొత్తం ఫిర్యాదులు",
      stats_pending: "పెండింగ్",
      stats_in_progress: "పురోగతిలో ఉంది",
      stats_resolved: "పరిష్కరించబడింది",
      stats_resolution_rate: "పరిష్కార శాతం",
      stats_avg_rating: "ప్రజల రేటింగ్",
      stats_village_col: "గ్రామం",
      stats_mandal_col: "మండలం",
      stats_rate_col: "పరిష్కారం %",
      stats_empty: "ఎంచుకున్న ఫిల్టర్‌కు ఇంకా ఫిర్యాదులు లేవు.",
      stats_loading: "గ్రామ గణాంకాలు లోడ్ అవుతున్నాయి...",

      contact_heading: "సంప్రదించండి",
      contact_phone: "📞 ఫోన్ : 9876543210",
      contact_email: "📧 ఇమెయిల్ : villagevoice@gmail.com",
      contact_address: "📍 చిరునామా : గ్రామీణ సేవా కేంద్రం",
      footer_text: "© 2026 గ్రామ వాణి | గ్రామీణ మౌలిక సదుపాయాల ఫిర్యాదుల వ్యవస్థ",

      reg_heading: "📝 గ్రామస్తుల నమోదు",
      ph_fullname: "పూర్తి పేరు",
      ph_phone: "ఫోన్ నంబర్",
      ph_email: "ఇమెయిల్ చిరునామా",
      opt_select_mandal: "మండలం ఎంచుకోండి",
      opt_select_village: "గ్రామం ఎంచుకోండి",
      ph_create_user: "యూజర్ నేమ్ సృష్టించండి",
      ph_create_pass: "పాస్‌వర్డ్ సృష్టించండి",
      btn_submit_register: "నమోదు చేయండి",
      link_have_account: "ఇప్పటికే ఖాతా ఉందా? లాగిన్ అవ్వండి",
      link_back_home: "← హోమ్ పేజీకి వెళ్ళండి",

      login_heading: "👤 గ్రామస్తుల లాగిన్",
      ph_username: "యూజర్ నేమ్",
      ph_password: "పాస్‌వర్డ్",
      btn_login: "లాగిన్",
      link_no_account: "కొత్తవారా? ఇక్కడ నమోదు చేసుకోండి",

      sarpanch_select_heading: "🏛️ సర్పంచ్ లాగిన్",
      btn_continue: "కొనసాగండి",
      sarpanch_login_heading: "🏛️ గ్రామ అడ్మిన్ లాగిన్",

      dash_heading: "📢 ఫిర్యాదు నమోదు చేయండి",
      welcome_label: "👋 స్వాగతం,",
      village_label: "🏡 గ్రామం:",
      mandal_label: "🏢 మండలం:",
      notif_title: "నోటిఫికేషన్లు",
      notif_mark_all: "అన్నీ చదివినట్లు గుర్తించు",
      notif_empty: "ఇంకా నోటిఫికేషన్లు లేవు.",
      opt_select_cat: "సమస్య రకం ఎంచుకోండి",
      cat_road: "రోడ్డు దెబ్బతినడం",
      cat_water: "తాగునీటి సరఫరా",
      cat_drainage: "డ్రైనేజీ సమస్య",
      cat_light: "వీధి దీపం",
      cat_garbage: "చెత్త సేకరణ",
      cat_other: "ఇతర సమస్య",
      opt_select_lang: "ఫిర్యాదు భాష",
      lang_english: "ఇంగ్లీష్ (English)",
      lang_telugu: "తెలుగు (Telugu)",
      lbl_priority: "🚦 ప్రాధాన్యత / అత్యవసరం",
      pri_low: "తక్కువ - సాధారణ సమస్య",
      pri_medium: "మధ్యస్థం - సాధారణ ఫిర్యాదు",
      pri_high: "అధికం - త్వరగా చర్య అవసరం",
      pri_urgent: "అత్యవసరం - ప్రమాదం / ఎమర్జెన్సీ 🚨",
      lbl_description: "📝 ఫిర్యాదు వివరాలు (వాయిస్ రికార్డ్ చేస్తే రాయడం తప్పనిసరి కాదు)",
      ph_description: "మీ సమస్యను వివరించండి (వాయిస్ రికార్డింగ్ ఉంటే టైప్ చేయడం ఐచ్ఛికం)",
      lbl_upload_image: "📷 ఫోటో అప్‌లోడ్ చేయండి (ఐచ్ఛికం)",
      lbl_voice_complaint: "🎤 వాయిస్ ఫిర్యాదు (రికార్డ్, ప్లే, పాజ్, డిలీట్ లేదా మళ్ళీ రికార్డ్)",
      btn_start_rec: "🎤 రికార్డ్",
      btn_pause_rec: "⏸ పాజ్",
      btn_resume_rec: "▶ కొనసాగించు",
      btn_stop_rec: "⏹ ఆపు",
      btn_play_rec: "▶ విని చూడండి",
      btn_pause_play: "⏸ పాజ్",
      btn_rerecord: "🔄 మళ్ళీ రికార్డ్",
      btn_delete_rec: "🗑️ తొలగించు",
      rec_idle: "వాయిస్ ఫిర్యాదు రికార్డ్ చేయడానికి సిద్ధంగా ఉంది",
      rec_recording: "రికార్డింగ్ జరుగుతోంది...",
      rec_paused: "రికార్డింగ్ పాజ్ చేయబడింది",
      rec_saved: "వాయిస్ రికార్డింగ్ సిద్ధంగా ఉంది — పంపే ముందు వినవచ్చు, తొలగించవచ్చు లేదా మళ్ళీ రికార్డ్ చేయవచ్చు.",
      dup_warning_title: "⚠️ మీ గ్రామంలో ఇలాంటి ఫిర్యాదు ఇప్పటికే నమోదైంది",
      dup_warning_note: "ఇది వేరే ప్రదేశం లేదా కొత్త సమస్య అయితే మీరు ఇప్పటికీ పంపవచ్చు.",
      btn_submit_complaint: "📩 ఫిర్యాదు పంపండి",
      my_complaints_heading: "📋 నా ఫిర్యాదులు & స్థితి ట్రాకింగ్",
      my_complaints_empty: "మీరు ఇంకా ఏ ఫిర్యాదులు నమోదు చేయలేదు.",
      btn_reopen: "🔄 మళ్ళీ తెరవండి",
      btn_feedback: "⭐ అభిప్రాయం తెలపండి",
      btn_logout: "🚪 లాగ్ అవుట్",

      status_pending: "పెండింగ్",
      status_in_progress: "పురోగతిలో ఉంది",
      status_resolved: "పరిష్కరించబడింది",
      voice_only_label: "(వాయిస్ ఫిర్యాదు మాత్రమే)",
      reopened_badge: "మళ్ళీ తెరవబడింది",
      duplicate_badge: "ఇలాంటి / పునరావృత సమస్య",
      official_note_label: "అధికారి గమనిక:",
      feedback_given: "మీ అభిప్రాయం:",
      solved_yes: "పరిష్కారమైంది",
      solved_no: "పరిష్కారం కాలేదు",

      reopen_modal_title: "🔄 ఫిర్యాదును మళ్ళీ తెరవండి",
      reopen_modal_desc: "సమస్య ఎందుకు ఇంకా పరిష్కారం కాలేదో సర్పంచ్‌కు తెలియజేయండి.",
      ph_reopen_reason: "ఇంకా ఏమి పరిష్కారం కాలేదో రాయండి...",
      btn_confirm_reopen: "మళ్ళీ తెరవండి",
      btn_cancel: "రద్దు చేయండి",

      fb_modal_title: "⭐ పరిష్కారంపై అభిప్రాయం తెలపండి",
      fb_question: "సమస్య నిజంగా పరిష్కారమైందా?",
      fb_yes: "✅ అవును, పూర్తిగా పరిష్కారమైంది",
      fb_no: "❌ లేదు, ఇంకా సమస్య ఉంది",
      fb_rating_label: "రేటింగ్ (1 నుండి 5 నక్షత్రాలు)",
      ph_fb_comment: "పని నాణ్యత గురించి మీ అభిప్రాయం (ఐచ్ఛికం)...",
      btn_submit_feedback: "అభిప్రాయం పంపండి",

      sarpanch_dash_title: "గ్రామ ఫిర్యాదుల డాష్‌బోర్డ్",
      sarpanch_urgent_banner: "🚨 అత్యవసర / అధిక ప్రాధాన్యత గల సమస్యలు",
      filter_all_status: "అన్ని స్థితులు",
      filter_all_priority: "అన్ని ప్రాధాన్యతలు",
      filter_duplicates_only: "పునరావృత ఫిర్యాదులు మాత్రమే",
      btn_change_password: "🔑 పాస్‌వర్డ్ మార్చండి"
    }
  };

  function getLang() {
    const saved = localStorage.getItem("uiLang");
    return saved === "te" ? "te" : "en";
  }

  function t(key) {
    const lang = getLang();
    return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
  }

  function translateStatus(status) {
    if (status === "In Progress") return t("status_in_progress");
    if (status === "Resolved" || status === "Completed") return t("status_resolved");
    return t("status_pending");
  }

  function translateCategory(cat) {
    const map = {
      "Road Damage": "cat_road",
      "Water Supply": "cat_water",
      "Drainage": "cat_drainage",
      "Street Light": "cat_light",
      "Garbage Collection": "cat_garbage",
      "Other": "cat_other"
    };
    return map[cat] ? t(map[cat]) : cat;
  }

  function translatePriority(priority) {
    if (getLang() !== "te") return priority || "Medium";
    const map = {
      Low: "తక్కువ (Low)",
      Medium: "మధ్యస్థం (Medium)",
      High: "అధికం (High)",
      Urgent: "అత్యవసరం (Urgent)"
    };
    return map[priority] || priority || "మధ్యస్థం";
  }

  function applyTranslations() {
    const lang = getLang();
    document.documentElement.lang = lang === "te" ? "te" : "en";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll(".lang-switch-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    // If user dashboard has complaint language select and it's empty, sync nicely
    const complaintLang = document.getElementById("language");
    if (complaintLang && !complaintLang.dataset.userChanged) {
      complaintLang.value = lang === "te" ? "Telugu" : "English";
    }
  }

  function setLang(lang) {
    const normalized = lang === "te" ? "te" : "en";
    localStorage.setItem("uiLang", normalized);
    applyTranslations();
    window.dispatchEvent(new CustomEvent("vv:langchange", { detail: { lang: normalized } }));
  }

  function mountSwitcher() {
    const target = document.getElementById("langSwitcherMount");
    const container = target || document.body;
    if (!container || document.querySelector(".vv-lang-switcher")) return;

    const wrapper = document.createElement("div");
    wrapper.className = target ? "vv-lang-switcher inline" : "vv-lang-switcher floating";
    wrapper.innerHTML = `
      <button type="button" class="lang-switch-btn" data-lang="en">English</button>
      <button type="button" class="lang-switch-btn" data-lang="te">తెలుగు</button>
    `;
    wrapper.querySelectorAll(".lang-switch-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.getAttribute("data-lang")));
    });

    if (target) {
      target.appendChild(wrapper);
    } else {
      document.body.prepend(wrapper);
    }
  }

  window.VV_I18N = {
    getLang,
    setLang,
    t,
    translateStatus,
    translateCategory,
    translatePriority,
    applyTranslations
  };

  document.addEventListener("DOMContentLoaded", () => {
    mountSwitcher();
    applyTranslations();
  });
})();
