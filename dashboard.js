(() => {
  "use strict";

  const YEARS = [
    "Second Year",
    "Third Year",
    "Fourth Year"
  ];

  const MENUS = {

    Sunday: {
      main: ["Veg"]
    },

    Monday: {
      main: ["Fish", "Veg"],
      bakery: ["Chicken Bakery", "Veg Bakery"]
    },

    Tuesday: {
      main: ["Chicken", "Veg"]
    },

    Wednesday: {
      main: ["Fish", "Veg"],
      bakery: ["Chicken Bakery", "Veg Bakery"]
    },

    Thursday: {
      main: ["Chicken", "Veg"],
      quantity: true
    },

    Friday: {
      main: ["Egg", "Veg"]
    },

    Saturday: {
      main: ["Chicken", "Veg"]
    }

  };


  let currentData = null;

  const $ = id => document.getElementById(id);


  // GET DAY NAME

  function getDayName(date) {

    return new Date(`${date}T12:00:00`)
      .toLocaleDateString("en-US", {
        weekday: "long"
      });

  }


  // GET ROSTER

  function getRoster(year) {

    return (window.MESS_STUDENTS?.[year] || [])
      .flatMap(room => {

        return (room.students || []).map(student => ({

          id: String(student.id),

          roomNo: String(room.roomNo)

        }));

      });

  }


  // CREATE EMPTY COUNTER

  function createEmptyCounts() {

    return {

      veg: 0,

      nonVeg: 0,

      chicken: 0,

      fish: 0,

      egg: 0,

      bakeryChicken: 0,

      bakeryVeg: 0,

      quantity: 0,

      valid: 0

    };

  }


  // VALIDATE RECORD

  function isValidRecord(record, day) {

    const menu = MENUS[day];

    if (!menu) return false;


    // Main dish validation

    if (!menu.main.includes(record.main_dish)) {

      return false;

    }


    // Bakery validation

    if (menu.bakery) {

      if (!menu.bakery.includes(record.bakery_preference)) {

        return false;

      }

    }


    // Thursday quantity validation

    if (menu.quantity) {

      const quantity = record.appam_pathiri_porotta_quantity;

      if (
        quantity === null ||
        quantity === "" ||
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < 0
      ) {

        return false;

      }

    }

    return true;

  }


  // ADD VALID RECORD TO COUNTS

  function addRecordToCounts(counts, record, day) {

    if (!isValidRecord(record, day)) {

      return;

    }

    counts.valid++;


    // VEG

    if (record.main_dish === "Veg") {

      counts.veg++;

    }


    // CHICKEN

    if (record.main_dish === "Chicken") {

      counts.nonVeg++;

      counts.chicken++;

    }


    // FISH

    if (record.main_dish === "Fish") {

      counts.nonVeg++;

      counts.fish++;

    }


    // EGG

    if (record.main_dish === "Egg") {

      counts.nonVeg++;

      counts.egg++;

    }


    // BAKERY

    if (record.bakery_preference === "Chicken Bakery") {

      counts.bakeryChicken++;

    }

    if (record.bakery_preference === "Veg Bakery") {

      counts.bakeryVeg++;

    }


    // THURSDAY QUANTITY

    if (day === "Thursday") {

      counts.quantity += Number(
        record.appam_pathiri_porotta_quantity || 0
      );

    }

  }


  // CALCULATE ALL COUNTS

  function calculateCounts(date, records) {

    const day = getDayName(date);

    const yearCounts = {};

    const roomCounts = {};


    YEARS.forEach(year => {

      yearCounts[year] = createEmptyCounts();

      roomCounts[year] = {};


      getRoster(year).forEach(student => {

        if (!roomCounts[year][student.roomNo]) {

          roomCounts[year][student.roomNo] =
            createEmptyCounts();

        }

      });

    });


    // Process valid records for the selected date

    records
      .filter(record => record.preference_date === date)
      .forEach(record => {

        const year = record.academic_year;

        if (!YEARS.includes(year)) {

          return;

        }

        if (!isValidRecord(record, day)) {

          return;

        }


        // Academic-year count

        addRecordToCounts(
          yearCounts[year],
          record,
          day
        );


        // Room-wise count

        const room = String(record.room_no);

        if (!roomCounts[year][room]) {

          roomCounts[year][room] =
            createEmptyCounts();

        }

        addRecordToCounts(
          roomCounts[year][room],
          record,
          day
        );

      });


    return {

      date,

      day,

      yearCounts,

      roomCounts

    };

  }


  // RENDER DASHBOARD

  function renderDashboard(data) {

    currentData = data;

    const total = createEmptyCounts();


    // Combine all academic years

    YEARS.forEach(year => {

      Object.keys(total).forEach(key => {

        total[key] += data.yearCounts[year][key];

      });

    });


    // Overall counts

    $("totalVeg").textContent = total.veg;

    $("totalNonVeg").textContent = total.nonVeg;

    $("totalValid").textContent = total.valid;

    $("totalQuantity").textContent =
      data.day === "Thursday"
        ? total.quantity
        : "—";


    // Academic-year breakdown

    $("yearCountRows").innerHTML = YEARS.map(year => {

      const count = data.yearCounts[year];

      return `

        <tr>

          <td>${year}</td>

          <td>${count.veg}</td>

          <td>${count.nonVeg}</td>

          <td>${count.valid}</td>

          <td>${count.bakeryChicken}</td>

          <td>${count.bakeryVeg}</td>

        </tr>

      `;

    }).join("");


    renderRoomCounts();

    renderFoodRequirements(data, total);


    $("countingStatus").textContent =

      `Showing ${data.day} counts for ${data.date}. ` +
      "Only valid saved submissions are included.";

  }


  // ROOM-WISE COUNTS

  function renderRoomCounts() {

    if (!currentData) return;

    const year = $("roomCountYear").value;

    const rooms = currentData.roomCounts[year] || {};

    const roomNumbers = Object.keys(rooms)
      .sort((a, b) =>
        a.localeCompare(b, undefined, {
          numeric: true
        })
      );


    if (!roomNumbers.length) {

      $("roomCountRows").innerHTML = `

        <tr>

          <td colspan="9">
            No rooms found.
          </td>

        </tr>

      `;

      return;

    }


    $("roomCountRows").innerHTML = roomNumbers.map(room => {

      const count = rooms[room];

      return `

        <tr>

          <td>${room}</td>

          <td>${count.veg}</td>

          <td>${count.nonVeg}</td>

          <td>${count.chicken}</td>

          <td>${count.fish}</td>

          <td>${count.egg}</td>

          <td>${count.bakeryChicken}</td>

          <td>${count.bakeryVeg}</td>

          <td>
            ${
              currentData.day === "Thursday"
                ? count.quantity
                : "—"
            }
          </td>

        </tr>

      `;

    }).join("");

  }


  // FOOD REQUIREMENTS

  function renderFoodRequirements(data, total) {

    const menu = MENUS[data.day];

    const items = [];


    // Main food

    menu.main.forEach(food => {

      let count = 0;

      if (food === "Veg") {

        count = total.veg;

      } else if (food === "Chicken") {

        count = total.chicken;

      } else if (food === "Fish") {

        count = total.fish;

      } else if (food === "Egg") {

        count = total.egg;

      }

      items.push([

        food,

        count,

        "Main dish"

      ]);

    });


    // Bakery

    if (menu.bakery) {

      items.push([

        "Chicken Bakery",

        total.bakeryChicken,

        "Bakery"

      ]);

      items.push([

        "Veg Bakery",

        total.bakeryVeg,

        "Bakery"

      ]);

    }


    // Thursday quantity

    if (menu.quantity) {

      items.push([

        "Appam / Pathiri / Porotta",

        total.quantity,

        "Combined quantity"

      ]);

    }


    $("foodRequirements").innerHTML = items.map(item => {

      return `

        <div class="food-requirement">

          <span>${item[2]}</span>

          <strong>${item[1]}</strong>

          <span>${item[0]}</span>

        </div>

      `;

    }).join("");

  }


  // LOAD DATA FROM SUPABASE

  async function loadDashboard() {

    const date =
      $("reportDate")?.value ||
      $("preferenceDate")?.value;


    if (!date) return;


    if (
      !window.MessEasyAPI ||
      !window.MessEasyAPI.isConfigured()
    ) {

      $("countingStatus").textContent =
        "Connect Supabase to load saved counts.";

      return;

    }


    $("countingStatus").textContent =
      "Updating counts…";


    try {

      const result =
        await window.MessEasyAPI.getReports(date);

      const records = result.records || [];

      const calculated = calculateCounts(
        date,
        records
      );

      renderDashboard(calculated);

    } catch (error) {

      $("countingStatus").textContent =

        `Could not load counts: ${
          error.message || "Please try again."
        }`;

    }

  }


  // PREPARE EXPORT DATA

  function getExportRows() {

    if (!currentData) {

      throw new Error(
        "Load the dashboard counts first."
      );

    }


    const rows = [

      ["Report date", currentData.date],

      ["Day", currentData.day],

      [],

      [

        "Academic Year",

        "Room",

        "Veg",

        "Non-Veg",

        "Chicken",

        "Fish",

        "Egg",

        "Chicken Bakery",

        "Veg Bakery",

        "Appam / Pathiri / Porotta Quantity",

        "Valid Submissions"

      ]

    ];


    YEARS.forEach(year => {

      const rooms = currentData.roomCounts[year];

      const roomNumbers = Object.keys(rooms)
        .sort((a, b) =>
          a.localeCompare(b, undefined, {
            numeric: true
          })
        );


      roomNumbers.forEach(room => {

        const count = rooms[room];

        rows.push([

          year,

          room,

          count.veg,

          count.nonVeg,

          count.chicken,

          count.fish,

          count.egg,

          count.bakeryChicken,

          count.bakeryVeg,

          count.quantity,

          count.valid

        ]);

      });

    });


    return rows;

  }


  // CSV EXPORT

  function exportCSV() {

    const rows = getExportRows();


    const csv = rows.map(row => {

      return row.map(value => {

        const text = String(value ?? "");

        return `"${text.replace(/"/g, '""')}"`;

      }).join(",");

    }).join("\r\n");


    const blob = new Blob(

      ["\uFEFF" + csv],

      {
        type: "text/csv;charset=utf-8;"
      }

    );


    downloadBlob(

      blob,

      `MESS_EASY_Counts_${currentData.date}.csv`

    );

  }


  // EXCEL EXPORT

  function exportExcel() {

    if (!window.XLSX) {

      throw new Error(
        "Excel library is unavailable."
      );

    }


    const rows = getExportRows();

    const workbook = XLSX.utils.book_new();

    const worksheet =
      XLSX.utils.aoa_to_sheet(rows);


    worksheet["!cols"] = [

      { wch: 18 },

      { wch: 14 },

      { wch: 10 },

      { wch: 12 },

      { wch: 10 },

      { wch: 10 },

      { wch: 10 },

      { wch: 18 },

      { wch: 14 },

      { wch: 32 },

      { wch: 18 }

    ];


    XLSX.utils.book_append_sheet(

      workbook,

      worksheet,

      "Food Counts"

    );


    XLSX.writeFile(

      workbook,

      `MESS_EASY_Counts_${currentData.date}.xlsx`

    );

  }


  // DOWNLOAD HELPER

  function downloadBlob(blob, filename) {

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

      URL.revokeObjectURL(url);

    }, 1000);

  }


  // INITIALIZATION

  document.addEventListener("DOMContentLoaded", () => {


    // Academic-year filter

    $("roomCountYear").addEventListener(
      "change",
      renderRoomCounts
    );


    // Report date change

    $("reportDate").addEventListener(
      "change",
      loadDashboard
    );


    // CSV button

    $("exportCountsCsvBtn").addEventListener(
      "click",
      () => {

        try {

          exportCSV();

        } catch (error) {

          $("countingStatus").textContent =
            error.message;

        }

      }
    );


    // Excel button

    $("exportCountsExcelBtn").addEventListener(
      "click",
      () => {

        try {

          exportExcel();

        } catch (error) {

          $("countingStatus").textContent =
            error.message;

        }

      }
    );


    // Initial dashboard load

    loadDashboard();


    // Refresh when the existing reports section updates
    // after saving a preference.

    const reportSummary = $("reportSummary");

    if (
      reportSummary &&
      window.MutationObserver
    ) {

      let refreshQueued = false;

      new MutationObserver(() => {

        if (refreshQueued) return;

        refreshQueued = true;

        Promise.resolve().then(() => {

          refreshQueued = false;

          loadDashboard();

        });

      }).observe(reportSummary, {

        childList: true,

        subtree: true

      });

    }

  });


  // PUBLIC API

  window.MessEasyDashboard = {

    refresh: loadDashboard

  };

})();