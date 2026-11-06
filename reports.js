
(() => {
  "use strict";

  const years = [
    "Second Year",
    "Third Year",
    "Fourth Year"
  ];

  const menus = {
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

  function dayName(date) {
    return new Date(`${date}T12:00:00`)
      .toLocaleDateString("en-US", {
        weekday: "long"
      });
  }

  function allStudents(year) {
    return (window.MESS_STUDENTS?.[year] || [])
      .flatMap(room =>
        (room.students || []).map(student => ({
          ...student,
          id: String(student.id),
          roomNo: String(room.roomNo),
          academic_year: year
        }))
      );
  }

  function isValidRecord(record, menu) {
    if (!record) return false;

    if (!menu.main.includes(record.main_dish)) {
      return false;
    }

    if (
      menu.bakery &&
      !menu.bakery.includes(record.bakery_preference)
    ) {
      return false;
    }

    if (menu.quantity) {
      const quantity =
        record.appam_pathiri_porotta_quantity;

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

  // APPLY HIGHLIGHT STYLE TO TOTAL ROWS
  function highlightTotalRows(ws, startRow, endRow, columnCount) {
    for (let r = startRow; r <= endRow; r++) {
      for (let c = 0; c < columnCount; c++) {
        const address = XLSX.utils.encode_cell({
          r,
          c
        });

        if (!ws[address]) continue;

        ws[address].s = {
          fill: {
            patternType: "solid",
            fgColor: { rgb: "FFF2CC" }
          },
          font: {
            bold: true,
            color: { rgb: "7F6000" }
          },
          alignment: {
            vertical: "center"
          },
          border: {
            top: {
              style: "medium",
              color: { rgb: "C9A227" }
            },
            bottom: {
              style: "thin",
              color: { rgb: "C9A227" }
            }
          }
        };
      }
    }
  }

  // BUILD WORKBOOK
  function buildWorkbook(year, date, records) {
    const day = dayName(date);
    const menu = menus[day];

    if (!menu) {
      throw new Error("Invalid report date.");
    }

    const byId = new Map(
      records.map(record => [
        String(record.student_id),
        record
      ])
    );

    const students = allStudents(year).sort(
      (a, b) =>
        a.roomNo.localeCompare(
          b.roomNo,
          undefined,
          { numeric: true }
        ) ||
        a.name.localeCompare(b.name)
    );

    // EXCEL HEADERS
    const headers = [
      "Room Number",
      "Student ID",
      "Student Name",
      "Academic Year",
      "Preference Date",
      "Day of Week",
      "Main-Dish Preference"
    ];

    if (menu.bakery) {
      headers.push("Bakery Preference");
    }

    if (menu.quantity) {
      headers.push(
        "Appam / Pathiri / Porotta Quantity"
      );
    }

    headers.push("Submission Status");

    // TOTAL COUNTERS
    const totals = {
      veg: 0,
      nonVeg: 0,
      chicken: 0,
      fish: 0,
      egg: 0,
      chickenBakery: 0,
      vegBakery: 0,
      quantity: 0,
      submitted: 0
    };

    // STUDENT ROWS
    const rows = students.map(student => {
      const record = byId.get(student.id);
      const valid = isValidRecord(record, menu);

      let mainDish = "";
      let bakery = "";
      let quantity = "";

      if (valid) {
        mainDish = record.main_dish;
        bakery = record.bakery_preference || "";

        if (mainDish === "Veg") {
          totals.veg++;
        }

        if (mainDish === "Chicken") {
          totals.nonVeg++;
          totals.chicken++;
        }

        if (mainDish === "Fish") {
          totals.nonVeg++;
          totals.fish++;
        }

        if (mainDish === "Egg") {
          totals.nonVeg++;
          totals.egg++;
        }

        if (bakery === "Chicken Bakery") {
          totals.chickenBakery++;
        }

        if (bakery === "Veg Bakery") {
          totals.vegBakery++;
        }

        if (menu.quantity) {
          quantity = Number(
            record.appam_pathiri_porotta_quantity
          );

          totals.quantity += quantity;
        }

        totals.submitted++;
      }

      const row = [
        student.roomNo,
        student.id,
        student.name,
        year,
        date,
        day,
        mainDish
      ];

      if (menu.bakery) {
        row.push(bakery);
      }

      if (menu.quantity) {
        row.push(quantity);
      }

      row.push(
        valid ? "Submitted" : "Not Submitted"
      );

      return row;
    });

    // CREATE TOTAL ROWS AT THE BOTTOM
    // No extra total columns are added.

    const totalRows = [];

    function createTotalRow(label, value, valueColumn) {
      const row = Array(headers.length).fill("");

      row[2] = label;
      row[valueColumn] = value;

      totalRows.push(row);
    }

    // Put the count in the final column for these totals.
    const countColumn = headers.length - 1;

    createTotalRow("TOTAL VEG", totals.veg, countColumn);
    createTotalRow("TOTAL NON-VEG", totals.nonVeg, countColumn);

    if (menu.bakery) {
      createTotalRow(
        "TOTAL CHICKEN BAKERY",
        totals.chickenBakery,
        countColumn
      );

      createTotalRow(
        "TOTAL VEG BAKERY",
        totals.vegBakery,
        countColumn
      );
    }

    // Thursday quantity gets its own highlighted row.
    if (menu.quantity) {
      const quantityColumn = headers.indexOf(
        "Appam / Pathiri / Porotta Quantity"
      );

      createTotalRow(
        "TOTAL APPAM / PATHIRI / POROTTA",
        totals.quantity,
        quantityColumn
      );
    }

    const allRows = [
      ...rows,
      ...totalRows
    ];

    // STUDENT PREFERENCES SHEET
    const ws1 = XLSX.utils.aoa_to_sheet([
      headers,
      ...allRows
    ]);

    ws1["!cols"] = headers.map(header => ({
      wch: Math.max(
        15,
        Math.min(34, header.length + 4)
      )
    }));

    ws1["!freeze"] = {
      xSplit: 0,
      ySplit: 1
    };

    // Highlight all total rows.
    const firstTotalRow = rows.length + 1;
    const lastTotalRow = rows.length + totalRows.length;

    if (totalRows.length > 0) {
      highlightTotalRows(
        ws1,
        firstTotalRow,
        lastTotalRow,
        headers.length
      );

      ws1["!rows"] = ws1["!rows"] || [];

      for (
        let r = firstTotalRow;
        r <= lastTotalRow;
        r++
      ) {
        ws1["!rows"][r] = {
          hpt: 25
        };
      }
    }

    // FOOD SUMMARY SHEET
    const summary = [
      ["Food Category", "Count / Quantity"],
      ["Total Veg", totals.veg],
      ["Total Non-Veg", totals.nonVeg],
      ["Chicken count", totals.chicken],
      ["Fish count", totals.fish],
      ["Egg count", totals.egg],
      ["Chicken Bakery count", totals.chickenBakery],
      ["Veg Bakery count", totals.vegBakery]
    ];

    if (menu.quantity) {
      summary.push([
        "Total Appam / Pathiri / Porotta quantity",
        totals.quantity
      ]);
    }

    const ws2 = XLSX.utils.aoa_to_sheet(summary);

    ws2["!cols"] = [
      { wch: 42 },
      { wch: 22 }
    ];

    ws2["!freeze"] = {
      xSplit: 0,
      ySplit: 1
    };

    // SUBMISSION STATUS SHEET
    const total = students.length;
    const submitted = totals.submitted;

    const missing = Math.max(
      0,
      total - submitted
    );

    const percentage = total
      ? `${(submitted / total * 100).toFixed(1)}%`
      : "N/A";

    const status = [
      ["Metric", "Value"],
      ["Academic Year", year],
      ["Selected Date", date],
      ["Day", day],
      ["Total students in roster", total],
      ["Valid submissions", submitted],
      ["Missing submissions", missing],
      ["Submission percentage", percentage]
    ];

    const ws3 = XLSX.utils.aoa_to_sheet(status);

    ws3["!cols"] = [
      { wch: 30 },
      { wch: 24 }
    ];

    ws3["!freeze"] = {
      xSplit: 0,
      ySplit: 1
    };

    // CREATE WORKBOOK
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      wb,
      ws1,
      "Student Preferences"
    );

    XLSX.utils.book_append_sheet(
      wb,
      ws2,
      "Food Summary"
    );

    XLSX.utils.book_append_sheet(
      wb,
      ws3,
      "Submission Status"
    );

    return wb;
  }

  // FETCH YEAR-WISE RECORDS
  async function fetchYear(date, year) {
    const result =
      await window.MessEasyAPI.getReports(date);

    const allRecords = result.records || [];

    return allRecords.filter(record =>
      record.academic_year === year &&
      record.preference_date === date
    );
  }

  // DOWNLOAD INDIVIDUAL YEAR REPORT
  async function downloadYear(year, date) {
    if (!date) {
      throw new Error("Choose a report date first.");
    }

    try {
      if (!window.MessEasyAPI.isConfigured()) {
        throw new Error(
          "Configure Supabase before generating reports."
        );
      }

      const records = await fetchYear(date, year);

      const wb = buildWorkbook(
        year,
        date,
        records
      );

      XLSX.writeFile(
        wb,
        `MESS_EASY_${year.replaceAll(" ", "_")}_Report_${date}.xlsx`
      );

      window.MessEasyApp.showToast(
        `${year} report downloaded.`,
        "success"
      );

    } catch (error) {
      window.MessEasyApp.showToast(
        error.message || "Report download failed.",
        "error"
      );
    }
  }

  // DOWNLOAD ALL THREE REPORTS AS ZIP
  async function downloadAll(date) {
    if (!date) {
      window.MessEasyApp.showToast(
        "Choose a report date first.",
        "error"
      );
      return;
    }

    if (!window.MessEasyAPI.isConfigured()) {
      window.MessEasyApp.showToast(
        "Configure Supabase before generating reports.",
        "error"
      );
      return;
    }

    const button =
      document.getElementById("downloadAllBtn");

    const original = button.innerHTML;

    button.disabled = true;
    button.innerHTML = "Preparing reports…";

    try {
      const result =
        await window.MessEasyAPI.getReports(date);

      const records = result.records || [];
      const zip = new JSZip();

      years.forEach(year => {
        const filtered = records.filter(record =>
          record.academic_year === year &&
          record.preference_date === date
        );

        const wb = buildWorkbook(
          year,
          date,
          filtered
        );

        const fileName =
          `MESS_EASY_${year.replaceAll(" ", "_")}_Report_${date}.xlsx`;

        zip.file(
          fileName,
          XLSX.write(wb, {
            bookType: "xlsx",
            type: "array"
          })
        );
      });

      const blob = await zip.generateAsync({
        type: "blob"
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");

      a.href = url;
      a.download =
        `MESS_EASY_All_Years_Reports_${date}.zip`;

      document.body.appendChild(a);
      a.click();
      a.remove();

      URL.revokeObjectURL(url);

      window.MessEasyApp.showToast(
        "All three separate Excel reports are ready.",
        "success"
      );

    } catch (error) {
      window.MessEasyApp.showToast(
        error.message || "Could not generate reports.",
        "error"
      );

    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  }

  // EXPOSE REPORT FUNCTIONS
  window.MessEasyReports = {
    downloadYear,
    downloadAll,
    buildWorkbook
  };

})();
