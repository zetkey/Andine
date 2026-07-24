document.addEventListener("DOMContentLoaded", function () {
  initializePopup();
});

const TARGET_HOST = "satu.kemenkeu.go.id";
const BASE_URL = "https://service.kemenkeu.go.id/nadine-nanas";
const SERVICE_BASE_URL = `${BASE_URL}/gateway/grid`;
const TAGS_URL = `${BASE_URL}/gateway/rekam/tagnd?limit=1000`;
const MANUAL_TOKEN_KEY = "manualToken";
let currentData = [];
const DEFAULT_HEADERS = {
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
  Connection: "keep-alive",
  "Content-Type": "application/json",
  DNT: "1",
  Origin: "https://satu.kemenkeu.go.id",
  Referer: "https://satu.kemenkeu.go.id/",
  "Sec-Fetch-Dest": "empty",
  "Sec-Fetch-Mode": "cors",
  "Sec-Fetch-Site": "same-site",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0",
  roleId: "5",
  "sec-ch-ua":
    '"Chromium";v="134", "Not:A-Brand";v="24", "Microsoft Edge";v="134"',
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": '"macOS"',
  unitId: "12558",
};

function initializePopup() {
  updateStatus("Inisialisasi...");
  loadSettings();
  attachEventListeners();
  setExtensionVersion();
  initializeHeaderTabs();
  initializeTagSelect();

  // Check if current tab is on correct URL
  checkCurrentTab();
}

function initializeHeaderTabs() {
  const configTab = document.getElementById("tab-config");
  const exitConfigButton = document.getElementById("exit-config-btn");
  const mainPage = document.getElementById("main-page");
  const configPage = document.getElementById("config-page");

  if (!configTab || !exitConfigButton || !mainPage || !configPage) {
    return;
  }

  const setActiveTab = (isConfig) => {
    configTab.classList.toggle("active", isConfig);
    mainPage.classList.toggle("hidden", isConfig);
    configPage.classList.toggle("hidden", !isConfig);
  };

  configTab.addEventListener("click", () => setActiveTab(true));
  exitConfigButton.addEventListener("click", () => setActiveTab(false));
  setActiveTab(false);
}

function setExtensionVersion() {
  const versionElement = document.getElementById("extension-version");
  if (!versionElement) {
    return;
  }

  try {
    const manifest = chrome.runtime.getManifest();
    versionElement.textContent = manifest?.version || "0.0.0";
  } catch (error) {
    console.error("Failed to read manifest version:", error);
    versionElement.textContent = "0.0.0";
  }
}

function initializeTagSelect() {
  const tagContainer = document.getElementById("text-tag");
  if (!tagContainer) {
    return;
  }
  const dropdown = document.getElementById("tag-dropdown");
  const selectedLabel = document.getElementById("tag-selected");
  if (!dropdown || !selectedLabel) {
    return;
  }

  dropdown.innerHTML = "";
  getTags().then((tags) => {
    dropdown.innerHTML = "";
    if (!Array.isArray(tags) || tags.length === 0) {
      const empty = document.createElement("div");
      empty.className = "multi-select-empty";
      empty.textContent = "Tag tidak tersedia";
      dropdown.appendChild(empty);
      updateTagSelectedLabel();
      return;
    }

    tags.forEach((tag) => {
      const option = document.createElement("label");
      option.className = "multi-select-option";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = tag.Name;
      checkbox.addEventListener("change", updateTagSelectedLabel);

      const text = document.createElement("span");
      text.textContent = tag.Name;

      option.appendChild(checkbox);
      option.appendChild(text);
      dropdown.appendChild(option);
    });

    updateTagSelectedLabel();
  });
}

function toggleTagDropdown(forceOpen) {
  const trigger = document.getElementById("tag-trigger");
  const dropdown = document.getElementById("tag-dropdown");
  const container = document.getElementById("text-tag");
  if (!trigger || !dropdown) {
    return;
  }
  const shouldOpen =
    typeof forceOpen === "boolean"
      ? forceOpen
      : dropdown.classList.contains("hidden");
  dropdown.classList.toggle("hidden", !shouldOpen);
  trigger.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
  if (container) {
    container.classList.toggle("open", shouldOpen);
  }
}

function updateTagSelectedLabel() {
  const selectedLabel = document.getElementById("tag-selected");
  const dropdown = document.getElementById("tag-dropdown");
  if (!selectedLabel || !dropdown) {
    return;
  }

  const selected = Array.from(
    dropdown.querySelectorAll('input[type="checkbox"]:checked'),
  )
    .map((input) => input.value)
    .filter(Boolean);

  if (selected.length === 0) {
    selectedLabel.textContent = "Pilih Tag";
    selectedLabel.classList.add("multi-select-placeholder");
    return;
  }

  selectedLabel.textContent = selected.join(", ");
  selectedLabel.classList.remove("multi-select-placeholder");
}

// Check current tab URL and show appropriate message
async function checkCurrentTab() {
  try {
    const tab = await getActiveTab();

    if (!tab || !tab.url) {
      updateStatus("Tidak ada tab peramban yang aktif");
      hideAll();
      return;
    }

    const url = new URL(tab.url);
    const isTargetPage =
      url.hostname === TARGET_HOST &&
      url.pathname.includes("/nadine") &&
      url.pathname.includes("/mejaku");

    if (!isTargetPage) {
      updateStatus("Salah alamat");
      setTokenAvailability(false);
      hideAll();
      showWrongInfo();
    } else {
      autoFetchToken();
    }
  } catch (error) {
    console.error("Error checking tab:", error);
    updateStatus("Galat mengecek tab");
    hideAll();
  }
}

// Hide all feature sections and buttons
function hideAll() {
  const ids = ["options-section", "actions-section", "data-list-section", "status-bar"];
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
}

// Show informational content about page requirements
function showWrongInfo() {
  const main = document.querySelector("main");
  if (!main) return;

  // Create info section
  let infoSection = document.getElementById("page-info");
  if (!infoSection) {
    infoSection = document.createElement("div");
    infoSection.id = "page-info";
    infoSection.className = "page-info-section";
    infoSection.innerHTML = `
            <div class="info-content">
                <h3>� Monmaap! Salah alamat!</h3>
                <p>Ekstensi ini cuman bisa berjalan di aplikasi keren:</p>
                <div class="target-url">
                    <strong>Nadine Numero Uno</strong>
                    <span class="mini-emoji">✨</span>
                </div>
                <div class="help-section">
                    <h4>Bingung? Sama:</h4>
                    <ul>
                        <li>Pastiin udah masuk Nadine</li>
                        <li>Pastiin alamatnya /mejaku</li>
                    </ul>
                </div>
                <div class="fun-section">
                    <ul>
                        <li>Ngarsip kok dikit-dikit, pake ini bisa banyak sekaligus!</li>
                        <li>Ditinggal nyeruput kopi bentar udah beres</li>
                    </ul>
                </div>
                <div class="mascot-section">
                    <p>"Andine, Pasangannya Nadine"</p>
                    <p><small>mencari laman yang pas...</small></p>
                </div>
            </div>
        `;
    main.appendChild(infoSection);
  }
}

// Show page warning with styling
function showPageWarning() {
  const statusText = document.getElementById("status-text");
  const tokenStatus = document.getElementById("status-token");

  if (statusText) {
    statusText.style.color = "#ff9800";
    statusText.style.fontWeight = "bold";
  }

  if (tokenStatus) {
    tokenStatus.style.color = "#ff9800";
    tokenStatus.style.fontWeight = "bold";
  }
}

// Auto-fetch token when popup opens
async function autoFetchToken() {
  try {
    setTokenAvailability(false);
    const { token, source } = await getTokenWithSource();
    if (token) {
      setTokenAvailability(true, token);
      setTokenSourceLabel(source);
      updateStatus("Menunggu arahan...");
      hideButton("token-btn");
    } else {
      setTokenAvailability(false);
      setTokenSourceLabel("-");
      updateStatus("Perlu Token");
    }
  } catch (error) {
    console.error("Auto token fetch error:", error);
    setTokenAvailability(false);
    setTokenSourceLabel("-");
  }
}

// Toggle show and hide button
async function hideButton(buttonId) {
  const element = document.getElementById(buttonId);
  if (element) {
    element.style.display = "none";
  }
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

function buildAuthHeaders(token) {
  return {
    ...DEFAULT_HEADERS,
    Authorization: `Bearer ${token}`,
  };
}

// Token captured by background worker via webRequest
async function getCapturedToken() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'getCapturedToken' });
    return response?.token || null;
  } catch (error) {
    console.error('Error getting captured token:', error);
    return null;
  }
}

// Token extraction from active tab
async function getTokenFromPage() {
  try {
    const tab = await getActiveTab();
    if (!tab || !tab.id) {
      return null;
    }

    // Execute script in the page to get token
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
	      func: function () {
	        // Try sessionStorage key "0-eperf2"
	        var eperfData = sessionStorage.getItem("0-eperf2");
	        if (eperfData) {
	          try {
	            var parsed = JSON.parse(eperfData);
	            if (parsed.authzData) {
	              return parsed.authzData.trim().replace("Bearer ", "");
	            }
	          } catch(e) {}
	        }

	        // Fallback to localStorage
	        var token = localStorage.getItem("token") || localStorage.getItem("accessToken");
	        if (token) return token.trim().replace("Bearer ", "");

	        // Fallback to cookies
	        var cookies = document.cookie.split(";");
	        for (var i = 0; i < cookies.length; i++) {
	          var parts = cookies[i].trim().split("=");
	          if (parts[0] === "token" || parts[0] === "accessToken") {
	            return decodeURIComponent(parts.slice(1).join("="));
	          }
	        }

	        return null;
	      },
    });

    return results[0]?.result;
  } catch (error) {
    console.error("Error getting token from page:", error);
    return null;
  }
}

// Get options from form
function getOptions() {
  return {
    limit: parseInt(document.getElementById("limit-field").value) || 10,
    jenis: document.getElementById("jenis-field").value || "disposisi",
    status: document.getElementById("status-field").value || "all",
    urgensi: document.getElementById("urgensi-field").value || "",
    latest: document.getElementById("latest-field").value || "true",
    startDate: (document.getElementById("start-date-field").value || "").trim(),
    endDate: (document.getElementById("end-date-field").value || "").trim(),
    searchText: (document.getElementById("text-search").value || "").trim(),
  };
}

function normalizeDateInput(value) {
  if (!value) {
    return "";
  }

  const match = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) {
    return "";
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return "";
  }

  return `${match[1]}-${match[2]}-${match[3]}`;
}

// ── Data list rendering ──

function renderDataList(items) {
  const section = document.getElementById("data-list-section");
  const list = document.getElementById("data-list");
  const selectAll = document.getElementById("select-all");
  if (!section || !list) return;

  currentData = items;

  if (!items || items.length === 0) {
    list.innerHTML = '<div class="data-list-empty">Tidak ada data. Coba ubah filter atau cek token.</div>';
    section.classList.remove("hidden");
    selectAll.checked = false;
    updateSelectedCount();
    return;
  }

  selectAll.checked = true;
  list.innerHTML = items.map((item, idx) => {
    const urgensiLabel = (item.Urgensi || "").toLowerCase();
    let urgensiBadge = "";
    if (urgensiLabel.includes("sangat") || urgensiLabel.includes("segera") && urgensiLabel.includes("sangat")) {
      urgensiBadge = '<span class="badge badge-urgent">Sangat Segera</span>';
    } else if (urgensiLabel.includes("segera")) {
      urgensiBadge = '<span class="badge badge-high">Segera</span>';
    } else if (urgensiLabel.includes("biasa")) {
      urgensiBadge = '<span class="badge badge-normal">Biasa</span>';
    }

    const readBadge = item.IsRead
      ? '<span class="badge badge-read">Sudah Baca</span>'
      : '<span class="badge badge-unread">Belum Baca</span>';

    const dateStr = item.Tanggal ? formatDate(item.Tanggal) : "";

    return `
      <label class="data-item selected" data-index="${idx}">
        <input type="checkbox" class="data-checkbox" data-index="${idx}" checked>
        <div class="data-item-body">
          <div class="data-item-title">${escapeHtml(item.Perihal)}</div>
          <div class="data-item-meta">
            ${dateStr ? `<span class="data-item-date">${dateStr}</span>` : ""}
            ${urgensiBadge}
            ${readBadge}
          </div>
        </div>
      </label>
    `;
  }).join("");

  // Attach checkbox listeners
  list.querySelectorAll(".data-checkbox").forEach(cb => {
    cb.addEventListener("change", function () {
      const row = this.closest(".data-item");
      if (row) row.classList.toggle("selected", this.checked);
      updateSelectedCount();
      updateSelectAllCheckbox();
    });
  });

  // Click on row toggles checkbox
  list.querySelectorAll(".data-item").forEach(row => {
    row.addEventListener("click", function (e) {
      if (e.target.tagName === "INPUT") return; // let checkbox handle itself
      const cb = this.querySelector(".data-checkbox");
      if (cb) {
        cb.checked = !cb.checked;
        this.classList.toggle("selected", cb.checked);
        updateSelectedCount();
        updateSelectAllCheckbox();
      }
    });
  });

  section.classList.remove("hidden");
  updateSelectedCount();
}

function getSelectedItems() {
  const checkboxes = document.querySelectorAll("#data-list .data-checkbox:checked");
  return Array.from(checkboxes).map(cb => {
    const idx = parseInt(cb.dataset.index);
    return currentData[idx];
  }).filter(Boolean);
}

function updateSelectedCount() {
  const countEl = document.getElementById("selected-count");
  const checkboxes = document.querySelectorAll("#data-list .data-checkbox");
  const checked = document.querySelectorAll("#data-list .data-checkbox:checked");
  if (countEl) {
    countEl.textContent = `${checked.length}/${checkboxes.length} dipilih`;
  }
}

function updateSelectAllCheckbox() {
  const selectAll = document.getElementById("select-all");
  const checkboxes = document.querySelectorAll("#data-list .data-checkbox");
  const checked = document.querySelectorAll("#data-list .data-checkbox:checked");
  if (selectAll) {
    selectAll.checked = checkboxes.length > 0 && checked.length === checkboxes.length;
  }
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch(e) {
    return dateStr;
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function clearDataList() {
  const section = document.getElementById("data-list-section");
  const list = document.getElementById("data-list");
  const selectAll = document.getElementById("select-all");
  if (section) section.classList.add("hidden");
  if (list) list.innerHTML = "";
  if (selectAll) selectAll.checked = false;
  currentData = [];
}

// ── API helpers ──

async function getTags() {
  const response = await fetch(TAGS_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${await resolveToken()}`,
    },
  });
  const data = await response.json();
  if (data && data.Success && Array.isArray(data.Data)) {
    return data.Data;
  }
  return [];
}

async function getIdsFromPopup(actionRead) {
  const options = getOptions();
  const token = await resolveToken();
  if (!token) {
    throw new Error("No authentication token found");
  }

  // ubah status menjadi unread jika actionRead true, untuk mengambil yang belum dibaca
  if (actionRead) {
    options.status = "unread";
  }

  const url = `${SERVICE_BASE_URL}/mejaku/${options.jenis}`;

  const params = new URLSearchParams({
    limit: options.limit.toString(),
    offset: "0",
    latest: options.latest,
    tagNd: "",
    read: options.status === "all" ? "" : options.status,
    urgensi: options.urgensi === "all" ? "" : options.urgensi,
    general: options.searchText,
    startDate: normalizeDateInput(options.startDate),
    endDate: normalizeDateInput(options.endDate),
    tenggat: "",
    perihal: "",
    noNd: "",
    ndId: "",
    unitPengirim: "",
  });

  const headers = buildAuthHeaders(token);

  try {
    const response = await fetch(`${url}?${params}`, {
      method: "GET",
      headers: headers,
    });

    if (response && !response.ok) {
      if (response.status === 401 || response.status === 403) {
        updateStatus(
          "Akses ditolak (401/403). Token tidak valid/expired. Ambil token ulang atau isi manual token.",
        );
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const fullData = await response.json();

    if ("Data" in fullData) {
      const sourceData = fullData["Data"].filter(
        (item) => "NdId" in item && "Id" in item,
      );
      const mappedData = sourceData.map((item) => ({
        NdId: item["NdId"],
        Id: item["Id"],
        Perihal: item["Perihal"] || "(tanpa perihal)",
        Tanggal: item["Tanggal"] || item["CreatedAt"] || "",
        Urgensi: item["Urgensi"] || item["urgensi"] || "",
        IsRead: item["IsRead"] || item["isRead"] || item["Read"] || false,
        Status: item["Status"] || "",
        NoNd: item["NoNd"] || "",
        UnitPengirim: item["UnitPengirim"] || "",
        Type: item["Type"] || "",
      }));
      return mappedData;
    } else {
      throw new Error("'Data' field not found in API response");
    }
  } catch (error) {
    console.error("Error making request:", error);
    throw error;
  }
}

async function archiveDispositionsFromPopup(data, jenis) {
  const token = await resolveToken();
  if (!token) {
    throw new Error("No authentication token found");
  }

  const url = `${SERVICE_BASE_URL}/${jenis === "AmplopDisposisi" ? "Disposisi" : "AmplopNaskah"}/Arsipkan`;
  const headers = buildAuthHeaders(token);

  const dropdown = document.getElementById("tag-dropdown");
  const tags = dropdown
    ? Array.from(dropdown.querySelectorAll('input[type="checkbox"]:checked'))
        .map((input) => input.value)
        .filter(Boolean)
    : [];

  const payload = {
    Alasan: "",
    Tags: tags,
    Ids: data,
  };

  try {
    const response = await fetch(url, {
      method: "PATCH",
      headers: headers,
      body: JSON.stringify(payload),
    });

    console.log(`Archive Status Code: ${response.status}`);

    if (response.ok) {
      const result = await response.json();
      console.log("Archive Response:", result);
      return true;
    } else {
      console.error("Archive failed:", response.statusText);
      return false;
    }
  } catch (error) {
    console.error("Error archiving dispositions:", error);
    return false;
  }
}

async function readDispositionsFromPopup(data) {
  const token = await resolveToken();
  if (!token) {
    throw new Error("No authentication token found");
  }

  const baseUrl = `${SERVICE_BASE_URL}/disposisi/read`;
  const headers = buildAuthHeaders(token);

  let successCount = 0;

  try {
    for (const item of data) {
      const url = `${baseUrl}/${item["Id"]}/${item["NdId"]}`;

      const response = await fetch(url, {
        method: "PATCH",
        headers: headers,
      });

      console.log(`Read Status Code: ${response.status}`);

      if (response.ok) {
        const result = await response.json();
        console.log("Read Response:", result);
        successCount++;
      } else {
        console.error(
          `Failed to read item ${item["Id"]}:`,
          response.statusText,
        );
      }
    }

    console.log(
      `Successfully read ${successCount}/${data.length} dispositions`,
    );
    return successCount === data.length;
  } catch (error) {
    console.error("Error reading dispositions:", error);
    return false;
  }
}

function updateStatus(message) {
  const statusText = document.getElementById("status-text");
  if (statusText) {
    statusText.textContent = message;
  }
}

function updateTokenStatus(message) {
  if (!message) {
    setTokenAvailability(false);
    return;
  }

  if (message.toLowerCase().startsWith("token")) {
    const token = message
      .replace(/^token:?\s*/i, "")
      .replace(/\.{3}$/, "")
      .trim();
    setTokenAvailability(Boolean(token), token);
    return;
  }

  setTokenAvailability(false);
}

function setTokenAvailability(isAvailable, token = "") {
  const statusToken = document.getElementById("status-token");
  const tokenDot = document.getElementById("token-dot");
  if (!statusToken) return;

  statusToken.textContent = isAvailable ? "Tersedia" : "Tidak tersedia";
  if (tokenDot) {
    tokenDot.classList.toggle("ok", isAvailable);
  }

  if (isAvailable && token) {
    const tokenSuffix = token.slice(-8);
    statusToken.dataset.tooltip = `...${tokenSuffix}`;
    statusToken.classList.add("has-token");
  } else {
    delete statusToken.dataset.tooltip;
    statusToken.classList.remove("has-token");
  }
}

function loadSettings() {
  // Load general settings from sync storage
  chrome.storage.sync.get(
    ["limit", "jenis", "status", "urgensi", "latest", "startDate", "endDate"],
    function (result) {
      document.getElementById("limit-field").value = result.limit || 10;
      document.getElementById("jenis-field").value =
        result.jenis || "disposisi";
      document.getElementById("status-field").value = result.status || "all";
      document.getElementById("urgensi-field").value = result.urgensi || "";
      document.getElementById("latest-field").value = result.latest || "true";
      document.getElementById("start-date-field").value =
        result.startDate || "";
      document.getElementById("end-date-field").value = result.endDate || "";
    },
  );

  // Load auth token from local storage (not synced across devices)
  chrome.storage.local.get([MANUAL_TOKEN_KEY], function (result) {
    document.getElementById("manual-token-field").value =
      result[MANUAL_TOKEN_KEY] || "";
    const hasManualToken = Boolean(result[MANUAL_TOKEN_KEY]);
    setTokenAvailability(hasManualToken, result[MANUAL_TOKEN_KEY] || "");
    setTokenSourceLabel(hasManualToken ? "Manual" : "-");
  });
}

function attachEventListeners() {
  const tagTrigger = document.getElementById("tag-trigger");
  const tagDropdown = document.getElementById("tag-dropdown");
  if (tagTrigger && tagDropdown) {
    tagTrigger.addEventListener("click", function (event) {
      event.preventDefault();
      toggleTagDropdown();
    });

    document.addEventListener("click", function (event) {
      const container = document.getElementById("text-tag");
      if (!container || container.contains(event.target)) {
        return;
      }
      toggleTagDropdown(false);
    });
  }

  // Options event listeners
  document
    .getElementById("limit-field")
    .addEventListener("change", function (e) {
      saveSetting("limit", parseInt(e.target.value));
    });

  document
    .getElementById("jenis-field")
    .addEventListener("change", function (e) {
      saveSetting("jenis", e.target.value);
    });

  document
    .getElementById("status-field")
    .addEventListener("change", function (e) {
      saveSetting("status", e.target.value);
    });

  document
    .getElementById("urgensi-field")
    .addEventListener("change", function (e) {
      saveSetting("urgensi", e.target.value);
    });

  document
    .getElementById("latest-field")
    .addEventListener("change", function (e) {
      saveSetting("latest", e.target.value);
    });

  document
    .getElementById("start-date-field")
    .addEventListener("change", function (e) {
      saveSetting("startDate", e.target.value.trim());
    });

  document
    .getElementById("end-date-field")
    .addEventListener("change", function (e) {
      saveSetting("endDate", e.target.value.trim());
    });

  document
    .getElementById("save-token-btn")
    .addEventListener("click", function () {
      const tokenValue = document
        .getElementById("manual-token-field")
        .value.trim();
      if (tokenValue) {
        chrome.storage.local.set({ [MANUAL_TOKEN_KEY]: tokenValue }, function () {
          console.log("Manual token saved to local storage");
        });
        setTokenAvailability(true, tokenValue);
        setTokenSourceLabel("Manual");
        updateStatus("Manual token saved");
      } else {
        updateStatus("Manual token is empty");
      }
    });

  document
    .getElementById("clear-token-btn")
    .addEventListener("click", function () {
      document.getElementById("manual-token-field").value = "";
      chrome.storage.local.remove([MANUAL_TOKEN_KEY], function () {
        console.log("Manual token removed from local storage");
      });
      setTokenAvailability(false);
      setTokenSourceLabel("-");
      updateStatus("Manual token cleared");
    });

  // Action buttons
  document
    .getElementById("token-btn")
    .addEventListener("click", async function () {
      updateStatus("Getting Token...");
      setTokenAvailability(false);
      console.log("Manual token button clicked");

      try {
        let token = await getCapturedToken();
        if (!token) {
          token = await getTokenFromPage();
        }

        if (token) {
          setTokenAvailability(true, token);
          setTokenSourceLabel("Otomatis");
          updateStatus("Ready");
        } else {
          setTokenAvailability(false);
          setTokenSourceLabel("-");
          updateStatus("Ready");
        }
      } catch (error) {
        console.error("Manual token error:", error);
        setTokenAvailability(false);
        setTokenSourceLabel("-");
        updateStatus("Ready");
      }
    });

  document
    .getElementById("archive-btn")
    .addEventListener("click", async function () {
      const selected = getSelectedItems();
      if (selected.length === 0) {
        updateStatus("Pilih data dulu");
        return;
      }

      updateStatus(`Mengarsipkan ${selected.length}...`);
      console.log("Archive button clicked");

      try {
        const ids = selected.map(s => ({ NdId: s.NdId, Id: s.Id }));
        const jenis = selected[0].Type;
        const success = await archiveDispositionsFromPopup(ids, jenis);
        // const success = false;
        if (success) {
          updateStatus(`Berhasil mengarsipkan ${ids.length} disposisi/amplop`);
          // Remove archived items from list
          const archivedIndices = new Set(selected.map(s => currentData.indexOf(s)));
          currentData = currentData.filter((_, i) => !archivedIndices.has(i));
          renderDataList(currentData);
          toggleActionButtons(currentData.length > 0);
        } else {
          updateStatus("Gagal mengarsipkan disposisi/amplop");
        }
      } catch (error) {
        console.error("Archive error:", error);
        updateStatus("Galat: " + error.message);
      }
    });

  document
    .getElementById("read-btn")
    .addEventListener("click", async function () {
      const selected = getSelectedItems();
      if (selected.length === 0) {
        updateStatus("Pilih data dulu");
        return;
      }

      updateStatus(`Membaca ${selected.length}...`);
      console.log("Read button clicked");

      try {
        const ids = selected.map(s => ({ NdId: s.NdId, Id: s.Id }));
        const success = await readDispositionsFromPopup(ids);
        if (success) {
          updateStatus(`Berhasil membaca ${ids.length} disposisi/amplop`);
        } else {
          updateStatus("Gagal membaca disposisi/amplop");
        }
      } catch (error) {
        console.error("Read error:", error);
        updateStatus("Galat: " + error.message);
      }
    });

  // Select all / deselect all
  document.getElementById("select-all").addEventListener("change", function () {
    const checkboxes = document.querySelectorAll("#data-list .data-checkbox");
    checkboxes.forEach(cb => {
      cb.checked = this.checked;
      const row = cb.closest(".data-item");
      if (row) row.classList.toggle("selected", this.checked);
    });
    updateSelectedCount();
    toggleActionButtons(currentData.length > 0);
  });

  document.getElementById("refresh-btn").addEventListener("click", function () {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.reload(tabs[0].id);
    });
  });

  document
    .getElementById("check-id-btn")
    .addEventListener("click", async function () {
      updateStatus("Memeriksa data...");
      console.log("Check id button clicked");

      try {
        const items = await getIdsFromPopup();
        renderDataList(items);
        toggleActionButtons(items.length > 0);
        if (items.length > 0) {
          updateStatus(`Terdapat ${items.length} disposisi/amplop`);
        } else {
          updateStatus("Tidak ada data");
        }
      } catch (error) {
        console.error("Check error:", error);
        updateStatus("Galat: " + error.message);
      }
    });

  document
    .getElementById("read-archive-btn")
    .addEventListener("click", async function () {
      const selected = getSelectedItems();
      if (selected.length === 0) {
        updateStatus("Pilih data dulu");
        return;
      }

      updateStatus(`Baca & arsip ${selected.length}...`);
      console.log("Read and archive button clicked");

      try {
        const ids = selected.map(s => ({ NdId: s.NdId, Id: s.Id }));
        const jenis = selected[0].Type;
        const readOk = await readDispositionsFromPopup(ids);
        if (readOk) {
          updateStatus(`Dibaca. Mengarsipkan...`);
          const archiveOk = await archiveDispositionsFromPopup(ids, jenis);
          if (archiveOk) {
            updateStatus(`Berhasil baca & arsip ${ids.length}`);
            // Remove archived items
            const doneIndices = new Set(selected.map(s => currentData.indexOf(s)));
            currentData = currentData.filter((_, i) => !doneIndices.has(i));
            renderDataList(currentData);
            toggleActionButtons(currentData.length > 0);
          } else {
            updateStatus("Gagal mengarsipkan");
          }
        } else {
          updateStatus("Gagal membaca");
        }
      } catch (error) {
        console.error("Read and archive error:", error);
        updateStatus("Galat: " + error.message);
      }
    });
}

function toggleActionButtons(hasData) {
  const archiveButton = document.getElementById("archive-btn");
  const readButton = document.getElementById("read-btn");
  const readArchiveButton = document.getElementById("read-archive-btn");

  if (archiveButton) archiveButton.classList.toggle("hidden", !hasData);
  if (readButton) readButton.classList.toggle("hidden", !hasData);
  if (readArchiveButton) readArchiveButton.classList.toggle("hidden", !hasData);

  // Update button text with count
  const selected = getSelectedItems();
  const count = selected.length || (hasData ? currentData.length : 0);
  if (archiveButton && !archiveButton.classList.contains("hidden")) {
    archiveButton.textContent = `Arsipkan (${count})`;
  }
  if (readButton && !readButton.classList.contains("hidden")) {
    readButton.textContent = `Tandai Baca (${count})`;
  }
  if (readArchiveButton && !readArchiveButton.classList.contains("hidden")) {
    readArchiveButton.textContent = `Baca & Arsip (${count})`;
  }
}

async function getStoredManualToken() {
  const result = await chrome.storage.local.get([MANUAL_TOKEN_KEY]);
  return result[MANUAL_TOKEN_KEY] || "";
}

async function getTokenWithSource() {
  const manualToken = await getStoredManualToken();
  if (manualToken) {
    return {
      token: manualToken.trim().replace("Bearer ", ""),
      source: "Manual",
    };
  }

  const captured = await getCapturedToken();
  if (captured) {
    return { token: captured, source: "Otomatis" };
  }

  const autoToken = await getTokenFromPage();
  if (autoToken) {
    return { token: autoToken, source: "Otomatis" };
  }

  return { token: "", source: "-" };
}

async function resolveToken() {
  const manualToken = await getStoredManualToken();
  if (manualToken) {
    return manualToken.trim().replace("Bearer ", "");
  }
  const captured = await getCapturedToken();
  if (captured) return captured;
  return getTokenFromPage();
}

function setTokenSourceLabel(source) {
  const tokenSource = document.getElementById("token-source");
  if (!tokenSource) {
    return;
  }
  tokenSource.textContent = `Sumber: ${source}`;
}

function saveSetting(key, value) {
  chrome.storage.sync.set({ [key]: value }, function () {
    console.log(`Saved ${key}: ${value}`);
  });
}

function notifyContentScript(feature, enabled) {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    chrome.tabs.sendMessage(
      tabs[0].id,
      {
        type: "featureToggle",
        feature: feature,
        enabled: enabled,
      },
      function (response) {
        if (chrome.runtime.lastError) {
          console.log("Error sending message:", chrome.runtime.lastError);
        } else {
          updateStatus(`${feature} ${enabled ? "enabled" : "disabled"}`);
        }
      },
    );
  });
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  console.log("Popup received message:", request);

  if (request.type === "updateStatus") {
    updateStatus(request.message);
  } else if (request.type === "updateTokenStatus") {
    console.log("receive from content script:", request.message);
    updateTokenStatus(request.message);
  }
  sendResponse({ status: "received" });
});
