/* ---------------------------------------------------------
   Global State
--------------------------------------------------------- */

let materials = {};
let materialNames = [];
let rows = [];
let selectedRowIndex = null;

/* ---------------------------------------------------------
   Initialization
--------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
    loadMaterials();
    setupEventHandlers();
});

/* ---------------------------------------------------------
   Load materials.json
--------------------------------------------------------- */

function loadMaterials() {
    fetch("materials.json")
        .then(res => res.json())
        .then(data => {
            materials = {};
            materialNames = [];

            data.forEach(item => {
                materials[item.Material] = item.R_per_inch;
                materialNames.push(item.Material);
            });

            populateFramingMaterialDropdown();
            createInitialRows();
            recalcAll();
        })
        .catch(err => console.error("Error loading materials.json:", err));
}

/* ---------------------------------------------------------
   UI Setup
--------------------------------------------------------- */

function setupEventHandlers() {
    document.getElementById("add-row-btn").addEventListener("click", insertRowBelow);
    document.getElementById("delete-row-btn").addEventListener("click", deleteSelectedRow);

    document.getElementById("ext-film").addEventListener("input", recalcAll);
    document.getElementById("int-film").addEventListener("input", recalcAll);

    document.getElementById("framing-width").addEventListener("input", recalcAll);
    document.getElementById("stud-spacing").addEventListener("input", recalcAll);
    document.getElementById("framing-material").addEventListener("change", recalcAll);
    document.getElementById("interrupted-layer").addEventListener("change", recalcAll);
}

/* ---------------------------------------------------------
   Initial Rows
--------------------------------------------------------- */

function createInitialRows() {
    addRow("Vinyl siding", "0.06");
    addRow("Wood - soft", "0.38");
    addRow("Fiberglass", "6.0");
    addRow("Drywall / Gypsum board", "0.5");

    updateInterruptedLayerOptions();
}

/* ---------------------------------------------------------
   Add Row
--------------------------------------------------------- */

function addRow(materialName = "", thicknessValue = "") {
    const tbody = document.getElementById("layers-body");
    const rowIndex = rows.length;

    const tr = document.createElement("tr");
    tr.addEventListener("click", () => {
        selectedRowIndex = rowIndex;
        highlightSelectedRow();
    });

    const tdIndex = document.createElement("td");
    tdIndex.textContent = rowIndex + 1;

    const tdMaterial = document.createElement("td");
    const materialSelect = document.createElement("select");
    materialNames.forEach(name => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        materialSelect.appendChild(opt);
    });
    materialSelect.value = materialName;
    materialSelect.addEventListener("change", recalcAll);
    tdMaterial.appendChild(materialSelect);

    const tdThickness = document.createElement("td");
    const thicknessInput = document.createElement("input");
    thicknessInput.type = "number";
    thicknessInput.step = "0.01";
    thicknessInput.value = thicknessValue;
    thicknessInput.addEventListener("input", recalcAll);
    tdThickness.appendChild(thicknessInput);

    const tdRPI = document.createElement("td");
    tdRPI.textContent = "0.00";

    const tdRValue = document.createElement("td");
    tdRValue.textContent = "0.00";

    tr.appendChild(tdIndex);
    tr.appendChild(tdMaterial);
    tr.appendChild(tdThickness);
    tr.appendChild(tdRPI);
    tr.appendChild(tdRValue);

    tbody.appendChild(tr);

    rows.push({
        tr,
        materialSelect,
        thicknessInput,
        rpiCell: tdRPI,
        rvalueCell: tdRValue
    });

    updateInterruptedLayerOptions();
}

/* ---------------------------------------------------------
   Insert Row Below (FIXED)
--------------------------------------------------------- */

function insertRowBelow() {
    if (selectedRowIndex === null) {
        addRow();
        recalcAll();
        return;
    }

    const insertIndex = selectedRowIndex + 1;

    // Insert a stable placeholder row
    rows.splice(insertIndex, 0, {
        materialSelect: { value: materialNames[0] },
        thicknessInput: { value: "" },
        rpiCell: null,
        rvalueCell: null,
        tr: null
    });

    // Rebuild table
    const tbody = document.getElementById("layers-body");
    tbody.innerHTML = "";

    const oldRows = [...rows];
    rows = [];

    oldRows.forEach(r => {
        addRow(r.materialSelect.value, r.thicknessInput.value);
    });

    // Select the newly inserted row
    selectedRowIndex = insertIndex;
    highlightSelectedRow();

    recalcAll();
}

/* ---------------------------------------------------------
   Delete Row
--------------------------------------------------------- */

function deleteSelectedRow() {
    if (selectedRowIndex === null || rows.length === 0) return;
    if (rows.length === 1) return;

    rows.splice(selectedRowIndex, 1);

    const tbody = document.getElementById("layers-body");
    tbody.innerHTML = "";

    const oldRows = [...rows];
    rows = [];

    oldRows.forEach(r => {
        addRow(r.materialSelect.value, r.thicknessInput.value);
    });

    selectedRowIndex = null;
    highlightSelectedRow();
    recalcAll();
}

/* ---------------------------------------------------------
   Highlight Selected Row
--------------------------------------------------------- */

function highlightSelectedRow() {
    rows.forEach((r, i) => {
        r.tr.classList.toggle("selected-row", i === selectedRowIndex);
    });
}

/* ---------------------------------------------------------
   Update Interrupted Layer Dropdown
--------------------------------------------------------- */

function updateInterruptedLayerOptions() {
    const dropdown = document.getElementById("interrupted-layer");
    dropdown.innerHTML = "";

    rows.forEach(r => {
        const opt = document.createElement("option");
        opt.value = r.materialSelect.value;
        opt.textContent = r.materialSelect.value;
        dropdown.appendChild(opt);
    });

    let maxT = -1;
    let maxMat = rows[0]?.materialSelect.value || "";

    rows.forEach(r => {
        const t = parseFloat(r.thicknessInput.value) || 0;
        if (t > maxT) {
            maxT = t;
            maxMat = r.materialSelect.value;
        }
    });

    dropdown.value = maxMat;
}

/* ---------------------------------------------------------
   Populate Framing Material Dropdown
--------------------------------------------------------- */

function populateFramingMaterialDropdown() {
    const dropdown = document.getElementById("framing-material");
    dropdown.innerHTML = "";

    materialNames.forEach(name => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        dropdown.appendChild(opt);
    });

    dropdown.value = "Wood - soft";
}

/* ---------------------------------------------------------
   Recalculate Everything
--------------------------------------------------------- */

function recalcAll() {
    let totalCavityR = 0;
    let cavityLayerR = 0;
    let interruptedThickness = 0;

    const interruptedMaterial = document.getElementById("interrupted-layer").value;

    rows.forEach(r => {
        const material = r.materialSelect.value;
        const rpi = materials[material] || 0;
        const thickness = parseFloat(r.thicknessInput.value) || 0;

        const layerR = rpi * thickness;

        r.rpiCell.textContent = rpi.toFixed(2);
        r.rvalueCell.textContent = layerR.toFixed(2);

        totalCavityR += layerR;

        if (material === interruptedMaterial) {
            cavityLayerR = layerR;
            interruptedThickness = thickness;
        }
    });

    let extFilm = parseFloat(document.getElementById("ext-film").value) || 0;
    let intFilm = parseFloat(document.getElementById("int-film").value) || 0;

    extFilm = parseFloat(extFilm.toFixed(5));
    intFilm = parseFloat(intFilm.toFixed(5));

    document.getElementById("ext-film").value = extFilm.toFixed(5);
    document.getElementById("int-film").value = intFilm.toFixed(5);

    const filmsR = extFilm + intFilm;

    const nominalR = totalCavityR + filmsR;
    document.getElementById("nominal-r").textContent = `Nominal R Value: R${nominalR.toFixed(2)}`;

    const fw = parseFloat(document.getElementById("framing-width").value) || 0;
    const ss = parseFloat(document.getElementById("stud-spacing").value) || 0;

    let f = ss > 0 ? fw / ss : 0;
    f = Math.min(Math.max(f, 0), 1);

    const framingMaterial = document.getElementById("framing-material").value;
    const framingRPI = materials[framingMaterial] || 0;

    const framingLayerR = framingRPI * interruptedThickness;
    document.getElementById("framing-r").textContent = `R${framingLayerR.toFixed(2)}`;

    const rDecrease = f * (framingLayerR - cavityLayerR);
    document.getElementById("r-decrease").textContent = `R${rDecrease.toFixed(2)}`;

    const areaPercent = f * 100;
    document.getElementById("area-percent").textContent = `${areaPercent.toFixed(1)}%`;

    const effectiveR = nominalR + rDecrease;
    document.getElementById("effective-r").textContent =
        `Effective Wall Cavity R Value: R${effectiveR.toFixed(2)}`;

    updateVisualDiagram();
}

/* ---------------------------------------------------------
   Visual Layer Diagram
--------------------------------------------------------- */

function updateVisualDiagram() {
    const container = document.getElementById("layer-visual");
    container.innerHTML = "";

    const SCALE = 12;

    rows.forEach(r => {
        const material = r.materialSelect.value;
        const thickness = parseFloat(r.thicknessInput.value) || 0;
        const rpi = materials[material] || 0;
        const layerR = rpi * thickness;

        const bar = document.createElement("div");
        bar.className = "layer-bar";

        bar.style.height = `${Math.max(10, thickness * SCALE)}px`;
        bar.style.backgroundColor = getMaterialColor(material);

        const label = document.createElement("span");
        label.textContent = `${material} — R${layerR.toFixed(2)}`;

        bar.appendChild(label);
        container.appendChild(bar);
    });
}

/* ---------------------------------------------------------
   Material Color Mapping
--------------------------------------------------------- */

function getMaterialColor(material) {
    const name = material.toLowerCase();

    if (name.includes("wood")) return "#b07d48";
    if (name.includes("fiberglass")) return "#e8c84a";
    if (name.includes("poly") || name.includes("xps") || name.includes("eps") || name.includes("foam"))
        return "#4aa3df";
    if (name.includes("gypsum") || name.includes("drywall"))
        return "#cfcfcf";
    if (name.includes("brick")) return "#b44a3a";
    if (name.includes("concrete")) return "#8a8a8a";
    if (name.includes("osb") || name.includes("plywood"))
        return "#a67c52";
    if (name.includes("mineral") || name.includes("wool"))
        return "#6aa84f";

    return "#4a6fa5";
}