
(() => {
  "use strict";

  const YEARS = ["Second Year", "Third Year", "Fourth Year"];

  const MENUS = {
    Sunday: {
      description: "A simple vegetarian choice.",
      main: ["Veg"]
    },
    Monday: {
      description: "Choose your main dish and bakery preference.",
      main: ["Fish", "Veg"],
      bakery: ["Chicken Bakery", "Veg Bakery"]
    },
    Tuesday: {
      description: "Choose Chicken or Veg.",
      main: ["Chicken", "Veg"]
    },
    Wednesday: {
      description: "Choose your main dish and bakery preference.",
      main: ["Fish", "Veg"],
      bakery: ["Chicken Bakery", "Veg Bakery"]
    },
    Thursday: {
      description: "Choose Chicken or Veg and enter the combined Appam / Pathiri / Porotta quantity.",
      main: ["Chicken", "Veg"],
      quantity: true
    },
    Friday: {
      description: "Choose Egg or Veg.",
      main: ["Egg", "Veg"]
    },
    Saturday: {
      description: "Choose Chicken or Veg.",
      main: ["Chicken", "Veg"]
    }
  };

  const state = {
    year: "",
    roomNo: "",
    date: getLocalDate(),
    records: new Map()
  };

  const $ = id => document.getElementById(id);

  const dateInput = $("preferenceDate");
  const roomSelect = $("roomSelect");
  const studentsContainer = $("studentsContainer");
  const menuBanner = $("menuBanner");

  function getLocalDate() {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  }

  function getDayName(dateString) {
    return new Date(`${dateString}T12:00:00`).toLocaleDateString(
      "en-US",
      { weekday: "long" }
    );
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function escapeSelector(value) {
    if (window.CSS && typeof window.CSS.escape === "function") {
      return window.CSS.escape(String(value));
    }

    return String(value).replace(/["\\]/g, "\\$&");
  }

  function getRooms(year) {
    const rooms = window.MESS_STUDENTS?.[year];
    return Array.isArray(rooms) ? rooms : [];
  }

  function getAllStudents(year) {
    return getRooms(year).flatMap(room =>
      (room.students || []).map(student => ({
        ...student,
        id: String(student.id),
        roomNo: String(room.roomNo),
        academicYear: year
      }))
    );
  }

  function getSelectedStudents() {
    return getAllStudents(state.year).filter(
      student => student.roomNo === String(state.roomNo)
    );
  }

  function showToast(message, type = "") {
    const region = $("toastRegion");
    if (!region) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`.trim();
    toast.textContent = message;
    region.appendChild(toast);

    window.setTimeout(() => toast.remove(), 4500);
  }

  function updateMenuLabels() {
    const day = getDayName(state.date);
    const menu = MENUS[day];

    $("dayLabel").textContent = `${day} menu selected.`;
    $("dayBadgeText").textContent = day;
    $("menuDescription").textContent = menu.description;

    menuBanner.classList.remove("hidden");

    menuBanner.textContent =
      `${day}: ${menu.main.join(" / ")}` +
      (menu.bakery ? ` + ${menu.bakery.join(" / ")}` : "") +
      (menu.quantity ? " + Appam / Pathiri / Porotta quantity" : "");
  }

  function updateYearButtons() {
    document.querySelectorAll(".year-option").forEach(button => {
      const selected = button.dataset.year === state.year;

      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderRooms() {
    const rooms = getRooms(state.year);

    roomSelect.innerHTML =
      '<option value="">Choose a room</option>' +
      rooms.map(room => `
        <option value="${escapeHTML(room.roomNo)}">
          ${escapeHTML(room.roomNo)}
        </option>
      `).join("");

    roomSelect.disabled = !state.year || rooms.length === 0;

    const matchingRoom = rooms.find(
      room => String(room.roomNo) === state.roomNo
    );

    if (matchingRoom) {
      roomSelect.value = state.roomNo;
    } else {
      state.roomNo = "";
    }
  }

  function renderChoiceButtons(student, field, options, label, selectedValue) {
    return `
      <div class="choice-group">
        <span class="choice-label">${escapeHTML(label)}</span>

        <div class="choice-buttons" role="group"
             aria-label="${escapeHTML(student.name)} ${escapeHTML(label)}">

          ${options.map(option => {
            const selected = selectedValue === option;

            return `
              <button
                type="button"
                class="choice-button ${selected ? "selected" : ""}"
                data-student="${escapeHTML(student.id)}"
                data-field="${escapeHTML(field)}"
                data-value="${escapeHTML(option)}"
                aria-pressed="${selected}">
                ${escapeHTML(option)}
              </button>
            `;
          }).join("")}

        </div>
      </div>
    `;
  }

  function renderStudents() {
    if (!state.year || !state.roomNo) {
      studentsContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">↗</div>
          <h3>Your room, your choices</h3>
          <p>Select an academic year and room to load student preference forms.</p>
        </div>
      `;
      return;
    }

    const students = getSelectedStudents();

    if (!students.length) {
      studentsContainer.innerHTML = `
        <div class="empty-state">
          <h3>No students in this room</h3>
          <p>Please check the room roster in students.js.</p>
        </div>
      `;
      return;
    }

    const day = getDayName(state.date);
    const menu = MENUS[day];

    studentsContainer.innerHTML = students.map(student => {
      const record = state.records.get(student.id) || {};
      const status = record.__status || "Not Submitted";
      const initials = student.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0] || "")
        .join("")
        .toUpperCase();

      return `
        <article class="student-card" data-card="${escapeHTML(student.id)}">

          <div class="student-identity">
            <div class="avatar">${escapeHTML(initials)}</div>

            <div>
              <div class="student-name">${escapeHTML(student.name)}</div>
              <div class="student-meta">
                Room ${escapeHTML(student.roomNo)}
              </div>
            </div>
          </div>

          <div class="preference-controls">

            ${renderChoiceButtons(
              student,
              "main_dish",
              menu.main,
              day === "Sunday" ? "Food preference" : "Main dish",
              record.main_dish || ""
            )}

            ${menu.bakery ? renderChoiceButtons(
              student,
              "bakery_preference",
              menu.bakery,
              "Bakery preference",
              record.bakery_preference || ""
            ) : ""}

            ${menu.quantity ? `
              <div class="quantity-control">
                <label for="qty-${escapeHTML(student.id)}">
                  Appam / Pathiri / Porotta quantity
                </label>

                <input
                  id="qty-${escapeHTML(student.id)}"
                  type="number"
                  min="0"
                  step="1"
                  inputmode="numeric"
                  data-student="${escapeHTML(student.id)}"
                  data-field="appam_pathiri_porotta_quantity"
                  value="${record.appam_pathiri_porotta_quantity ?? ""}"
                  placeholder="Enter quantity">
              </div>
            ` : ""}

          </div>

          <div class="student-actions">
            <span
              class="save-status"
              data-status="${escapeHTML(student.id)}">
              ${escapeHTML(status)}
            </span>

            <button
              type="button"
              class="button button-save"
              data-save="${escapeHTML(student.id)}">
              ${record.id ? "Update preference" : "Save preference"}
            </button>
          </div>

        </article>
      `;
    }).join("");
  }

  function createPreferenceDraft(studentId) {
    const oldRecord = state.records.get(String(studentId)) || {};

    const card = studentsContainer.querySelector(
      `[data-card="${escapeSelector(studentId)}"]`
    );

    const student = getSelectedStudents().find(
      item => item.id === String(studentId)
    );

    if (!card || !student) {
      throw new Error("Could not find this student's preference form.");
    }

    const day = getDayName(state.date);
    const menu = MENUS[day];

    const selectedMain = card.querySelector(
      '[data-field="main_dish"].selected'
    );

    const selectedBakery = card.querySelector(
      '[data-field="bakery_preference"].selected'
    );

    const quantityInput = card.querySelector(
      '[data-field="appam_pathiri_porotta_quantity"]'
    );

    return {
      student_id: student.id,
      student_name: student.name,
      academic_year: state.year,
      room_no: state.roomNo,
      preference_date: state.date,
      day_of_week: day,
      main_dish: selectedMain?.dataset.value || "",
      bakery_preference: menu.bakery
        ? selectedBakery?.dataset.value || ""
        : null,
      appam_pathiri_porotta_quantity: menu.quantity
        ? quantityInput?.value === ""
          ? null
          : Number(quantityInput.value)
        : null,
      ...(oldRecord.id ? { id: oldRecord.id } : {})
    };
  }

  function validatePreference(record) {
    const menu = MENUS[record.day_of_week];

    if (!menu || !menu.main.includes(record.main_dish)) {
      return "Please select a main-dish preference.";
    }

    if (
      menu.bakery &&
      !menu.bakery.includes(record.bakery_preference)
    ) {
      return "Please select a bakery preference.";
    }

    if (menu.quantity) {
      const quantity = record.appam_pathiri_porotta_quantity;

      if (!Number.isInteger(quantity) || quantity < 0) {
        return "Enter a whole-number quantity of zero or more.";
      }
    }

    return "";
  }

  async function saveStudent(studentId, button) {
    const api = window.MessEasyAPI;

    if (!api || !api.isConfigured()) {
      showToast(
        "Supabase is not configured. Check supabase.js and your backend setup.",
        "error"
      );
      return;
    }

    let record;

    try {
      record = createPreferenceDraft(studentId);
    } catch (error) {
      showToast(error.message, "error");
      return;
    }

    const validationError = validatePreference(record);
    const status = studentsContainer.querySelector(
      `[data-status="${escapeSelector(studentId)}"]`
    );

    if (validationError) {
      if (status) {
        status.textContent = validationError;
        status.className = "save-status error";
      }

      return;
    }

    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Saving…";

    if (status) {
      status.textContent = "Saving…";
      status.className = "save-status";
    }

    try {
      // Keep the existing API contract: savePreference handles the
      // insert/update operation for this student and date.
      const result = await api.savePreference(record);

      const savedRecord = result?.record || record;

      state.records.set(String(studentId), {
        ...record,
        ...savedRecord,
        __status: "Saved"
      });

      if (status) {
        status.textContent = "Saved";
        status.className = "save-status saved";
      }

      button.textContent = "Update preference";
      showToast(`${record.student_name}'s preference saved.`, "success");

      await loadReports();
    } catch (error) {
      if (status) {
        status.textContent = "Error";
        status.className = "save-status error";
      }

      showToast(error.message || "Could not save this preference.", "error");
      button.textContent = originalText;
    } finally {
      button.disabled = false;
    }
  }

  async function loadRoomPreferences() {
    state.records.clear();

    if (!state.year || !state.roomNo) {
      renderStudents();
      return;
    }

    const students = getSelectedStudents();

    students.forEach(student => {
      state.records.set(student.id, {
        __status: "Not Submitted"
      });
    });

    renderStudents();

    const api = window.MessEasyAPI;

    if (!api || !api.isConfigured()) {
      return;
    }

    try {
      const result = await api.loadPreferences(
        state.date,
        state.year,
        state.roomNo
      );

      (result.records || []).forEach(record => {
        state.records.set(String(record.student_id), {
          ...record,
          __status: "Saved"
        });
      });

      renderStudents();
    } catch (error) {
      showToast(
        `Could not load saved preferences: ${error.message}`,
        "error"
      );
    }
  }

  // This list appears inside the corresponding academic-year card.
  // There is no separate overall missing-rooms panel.
  function renderReportCard(year, summary, index, records, reportDate) {
    const roster = getAllStudents(year);
    const total = Number(summary.total ?? roster.length);
    const submitted = Number(summary.submitted ?? 0);
    const missing = Number(summary.missing ?? Math.max(total - submitted, 0));

    const percentage = total > 0
      ? Math.max(0, Math.min(100, Number(
          summary.percentage ?? (submitted / total) * 100
        )))
      : 0;

    const submittedIds = new Set(
      records
        .filter(record =>
          record.academic_year === year &&
          record.preference_date === reportDate
        )
        .map(record => String(record.student_id))
    );

    const missingRooms = getRooms(year)
      .map(room => {
        const students = room.students || [];

        const missingCount = students.filter(
          student => !submittedIds.has(String(student.id))
        ).length;

        return {
          roomNo: String(room.roomNo),
          missing: missingCount,
          total: students.length
        };
      })
      .filter(room => room.missing > 0)
      .sort((a, b) =>
        a.roomNo.localeCompare(b.roomNo, undefined, {
          numeric: true
        })
      );

    const roomList = missingRooms.length
      ? `
        <div class="year-missing-rooms">
          <p class="year-missing-label">Rooms with missing submissions</p>

          ${missingRooms.map(room => `
            <div class="year-missing-room">
              <strong>Room ${escapeHTML(room.roomNo)}</strong>
              <span>${room.missing} of ${room.total} missing</span>
            </div>
          `).join("")}
        </div>
      `
      : `
        <div class="year-missing-rooms year-missing-complete">
          <p class="year-missing-label">Room status</p>
          <div class="year-missing-room">
            <strong>All rooms complete</strong>
            <span>✓</span>
          </div>
        </div>
      `;

    return `
      <article class="report-card">

        <div class="report-card-top">
          <h3>${escapeHTML(year)}</h3>
          <span class="report-symbol">${["02", "03", "04"][index]}</span>
        </div>

        <div class="report-stat-row">
          <strong>
            ${submitted}
            <span style="font-size:12px;color:#8a9295;font-weight:500">
              / ${total}
            </span>
          </strong>
          <span>submitted</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width:${percentage}%"></div>
        </div>

        <div class="report-detail">
          <span>${missing} missing</span>
          <span>${percentage.toFixed(0)}% complete</span>
        </div>

        ${roomList}

        <button
          class="report-download"
          type="button"
          data-download-year="${escapeHTML(year)}">
          ↓ &nbsp; Download ${escapeHTML(year)} report
        </button>

      </article>
    `;
  }

  async function loadReports() {
    const container = $("reportSummary");
    const reportDate = $("reportDate").value || state.date;
    const api = window.MessEasyAPI;

    if (!api || !api.isConfigured()) {
      container.innerHTML = YEARS.map((year, index) => {
        const total = getAllStudents(year).length;

        return renderReportCard(
          year,
          {
            total,
            submitted: 0,
            missing: total,
            percentage: 0
          },
          index,
          [],
          reportDate
        );
      }).join("");

      attachReportDownloadHandlers();
      return;
    }

    container.innerHTML = YEARS.map(
      () => '<div class="summary-skeleton"></div>'
    ).join("");

    try {
      const result = await api.getReports(reportDate);
      const summaries = result.summary || {};
      const records = result.records || [];

      container.innerHTML = YEARS.map((year, index) => {
        const summary = summaries[year] || {};
        const rosterCount = getAllStudents(year).length;

        return renderReportCard(
          year,
          {
            total: summary.total ?? rosterCount,
            submitted: summary.submitted ?? 0,
            missing: summary.missing ??
              Math.max(rosterCount - Number(summary.submitted || 0), 0),
            percentage: summary.percentage
          },
          index,
          records,
          reportDate
        );
      }).join("");

      attachReportDownloadHandlers();
    } catch (error) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Reports unavailable</h3>
          <p>${escapeHTML(error.message || "Please try again.")}</p>
        </div>
      `;
    }
  }

  function attachReportDownloadHandlers() {
    $("reportSummary")
      .querySelectorAll("[data-download-year]")
      .forEach(button => {
        button.addEventListener("click", async () => {
          try {
            if (!window.MessEasyReports?.downloadYear) {
              throw new Error("The report download function is unavailable.");
            }

            await window.MessEasyReports.downloadYear(
              button.dataset.downloadYear,
              $("reportDate").value
            );
          } catch (error) {
            showToast(error.message || "Could not download report.", "error");
          }
        });
      });
  }

  async function openClearDialog() {
    $("clearPassword").value = "";
    $("clearError").classList.add("hidden");
    $("passwordStatus").textContent = "Checking password status…";
    $("passwordStatus").className = "password-status";
    $("verifyClearBtn").disabled = true;

    $("clearDialog").showModal();

    try {
      const api = window.MessEasyAPI;

      if (!api || !api.isConfigured()) {
        throw new Error("Supabase is not configured.");
      }

      const result = await api.getPasswordStatus();

      if (!result.configured || result.expired) {
        $("passwordStatus").textContent = result.expired
          ? "The weekly password has expired. An authorized administrator must renew it."
          : "The weekly password has not been configured yet.";

        $("passwordStatus").className = "password-status expired";
        return;
      }

      $("passwordStatus").textContent =
        `Weekly password is active until ${new Date(result.expiresAt).toLocaleString()}.`;

      $("passwordStatus").className = "password-status valid";
      $("verifyClearBtn").disabled = false;
    } catch (error) {
      $("passwordStatus").textContent = error.message;
      $("passwordStatus").className = "password-status expired";
    }
  }

  async function verifyClearPassword() {
    $("clearError").classList.add("hidden");

    const password = $("clearPassword").value;

    if (!password) {
      $("clearError").textContent = "Enter the current weekly password.";
      $("clearError").classList.remove("hidden");
      return;
    }

    const button = $("verifyClearBtn");
    button.disabled = true;
    button.textContent = "Verifying…";

    try {
      const api = window.MessEasyAPI;
      const status = await api.getPasswordStatus();

      if (!status.configured || status.expired) {
        throw new Error("The weekly password is missing or expired.");
      }

      // Requires a backend API that supports verification-only mode.
      const result = await api.clearAll(password, false);

      if (!result?.passwordValid) {
        throw new Error("Password verification failed.");
      }

      $("clearDialog").close();
      $("confirmClearCheck").checked = false;
      $("confirmClearBtn").disabled = true;
      $("confirmClearError").classList.add("hidden");
      $("confirmClearDialog").showModal();
    } catch (error) {
      $("clearError").textContent =
        error.message || "Password verification failed.";
      $("clearError").classList.remove("hidden");
    } finally {
      button.disabled = false;
      button.textContent = "Verify password";
    }
  }

  async function performClear() {
    if (!$("confirmClearCheck").checked) return;

    const button = $("confirmClearBtn");
    button.disabled = true;
    button.textContent = "Clearing…";

    try {
      const result = await window.MessEasyAPI.clearAll(
        $("clearPassword").value,
        true
      );

      $("confirmClearDialog").close();
      state.records.clear();

      await loadRoomPreferences();
      await loadReports();

      showToast(
        `All preference submissions cleared. ${result.deletedCount ?? 0} records deleted.`,
        "success"
      );
    } catch (error) {
      $("confirmClearError").textContent =
        error.message || "The submissions could not be cleared.";
      $("confirmClearError").classList.remove("hidden");
    } finally {
      button.disabled = false;
      button.textContent = "Confirm clear all";
    }
  }

  async function renewPassword() {
    $("renewError").classList.add("hidden");

    const secret = $("renewalSecret").value;
    const newPassword = $("newClearPassword").value;

    if (newPassword.length < 12) {
      $("renewError").textContent =
        "Use a password with at least 12 characters.";
      $("renewError").classList.remove("hidden");
      return;
    }

    const button = $("submitRenewBtn");
    button.disabled = true;
    button.textContent = "Renewing…";

    try {
      await window.MessEasyAPI.renewPassword(secret, newPassword);

      $("renewDialog").close();
      showToast("Weekly password renewed successfully.", "success");
    } catch (error) {
      $("renewError").textContent =
        error.message || "Password renewal failed.";
      $("renewError").classList.remove("hidden");
    } finally {
      button.disabled = false;
      button.textContent = "Renew password";
    }
  }

  function init() {
    dateInput.value = state.date;
    $("reportDate").value = state.date;

    updateMenuLabels();
    updateYearButtons();

    document.querySelectorAll(".year-option").forEach(button => {
      button.addEventListener("click", async () => {
        state.year = button.dataset.year;
        state.roomNo = "";

        updateYearButtons();
        renderRooms();
        await loadRoomPreferences();
      });
    });

    roomSelect.addEventListener("change", async () => {
      state.roomNo = roomSelect.value;
      await loadRoomPreferences();
    });

    dateInput.addEventListener("change", async () => {
      if (!dateInput.value) return;

      state.date = dateInput.value;
      updateMenuLabels();

      await loadRoomPreferences();

      $("reportDate").value = state.date;
      await loadReports();
    });

    $("reportDate").addEventListener("change", loadReports);

    studentsContainer.addEventListener("click", event => {
      const choice = event.target.closest("[data-field][data-value]");

      if (choice) {
        const card = choice.closest(".student-card");
        const field = choice.dataset.field;

        card.querySelectorAll(
          `[data-field="${field}"][data-value]`
        ).forEach(button => {
          button.classList.remove("selected");
          button.setAttribute("aria-pressed", "false");
        });

        choice.classList.add("selected");
        choice.setAttribute("aria-pressed", "true");
        return;
      }

      const saveButton = event.target.closest("[data-save]");

      if (saveButton) {
        saveStudent(saveButton.dataset.save, saveButton);
      }
    });

    $("downloadAllBtn").addEventListener("click", async () => {
      try {
        if (!window.MessEasyReports?.downloadAll) {
          throw new Error("The combined report download is unavailable.");
        }

        await window.MessEasyReports.downloadAll($("reportDate").value);
      } catch (error) {
        showToast(error.message || "Could not download reports.", "error");
      }
    });

    $("clearAllBtn").addEventListener("click", openClearDialog);

    $("cancelClearBtn").addEventListener("click", () => {
      $("clearDialog").close();
    });

    $("verifyClearBtn").addEventListener("click", verifyClearPassword);

    $("cancelConfirmClearBtn").addEventListener("click", () => {
      $("confirmClearDialog").close();
    });

    $("confirmClearCheck").addEventListener("change", event => {
      $("confirmClearBtn").disabled = !event.target.checked;
    });

    $("confirmClearBtn").addEventListener("click", performClear);

    $("cancelRenewBtn").addEventListener("click", () => {
      $("renewDialog").close();
    });

    $("submitRenewBtn").addEventListener("click", renewPassword);

    loadReports();
  }

  window.MessEasyApp = {
    state,
    YEARS,
    MENUS,
    getAllStudents,
    getDayName,
    showToast,
    loadReports
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
