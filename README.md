# **README – Effective R‑Value Calculator (Web Tool)**

## **Overview**
This web‑based tool calculates the **nominal** and **effective** R‑value of a wall assembly from **exterior to interior**.  
It allows you to build a custom layer stack, adjust film coefficients, visualize the assembly, and account for framing effects such as studs interrupting insulation.

The interface is divided into two main columns:

- **Left Column:** Wall layers, film coefficients, summary, and visual diagram  
- **Right Column:** Framing configuration and thermal bridging adjustments

---

## **1. Wall Layers Table**

### **Adding Layers**
- Click **“Insert Layer Below”** to add a new layer beneath the currently selected row.
- Each layer includes:
  - **Material**
  - **Thickness (inches)**
  - **R per inch**
  - **Calculated R‑value** (auto‑computed)

### **Deleting Layers**
- Select a row in the table.
- Click **“Delete Selected Layer”** to remove it.

### **Layer Order**
Layers are listed **from exterior (top) to interior (bottom)**.  
The order affects the visual diagram and the final R‑value.

---

## **2. Film Coefficients**

These represent the thermal resistance of the air films on each side of the wall.

- **Exterior Film Coefficient**  
  Default: `0.17035`

- **Interior Film Coefficient**  
  Default: `0.68139`

You may adjust these values depending on climate, wind exposure, or design standards.

---

## **3. R‑Value Summary**

This section displays two key results:

- **Nominal R‑Value**  
  Sum of all layer R‑values plus film coefficients.

- **Effective Wall Cavity R‑Value**  
  Adjusted for framing effects (thermal bridging).

Values update automatically as you modify layers or framing parameters.

---

## **4. Visual Layer Diagram**

A graphical representation of the wall assembly is shown here.  
Each layer is displayed in order, helping you verify the structure visually.

---

## **5. Framing Section (Right Column)**

This section models the thermal impact of studs interrupting insulation.

### **Framing Material**
Choose the stud material (e.g., wood, steel).  
The tool displays the **R‑value of the framing** automatically.

### **Framing Width (inches)**
Width of the stud (default: `1.5 in` for typical 2× framing).

### **Stud Spacing (inches)**
Center‑to‑center spacing (default: `16 in`).

### **Interrupted Layer**
Select which wall layer is interrupted by the studs (typically the insulation layer).

### **% Area**
Displays the percentage of the wall area occupied by framing vs. insulation.

### **R‑Value Decrease**
Shows how much the effective R‑value is reduced due to thermal bridging.

---

## **6. How Calculations Work**

### **Nominal R‑Value**
\[
R_\text{nominal} = R_\text{ext film} + \sum R_\text{layers} + R_\text{int film}
\]

### **Effective R‑Value**
Accounts for:
- Stud spacing  
- Stud width  
- Framing material R‑value  
- Interrupted layer R‑value  

The tool blends the R‑values of the insulated cavity and the framing path based on area percentage.

---

## **7. Saving or Exporting**
This version of the tool does not include built‑in export functions.  
Users may:
- Take screenshots  
- Copy values manually  
- Integrate export features in future versions via `app.js`

---

## **8. File Structure**
The tool uses:

- `index.html` – UI layout  
- `style.css` – Styling  
- `app.js` – All calculation logic and dynamic behavior

Ensure all files remain in the same directory for proper operation.

---

## **9. Browser Compatibility**
The tool works in any modern browser supporting:

- JavaScript  
- HTML5  
- CSS3  

Recommended: Chrome, Edge, Firefox, Safari

---

## **10. Getting Started**
1. Open `index.html` in your browser.  
2. Add or modify wall layers.  
3. Adjust film coefficients if needed.  
4. Configure framing parameters.  
5. Review the **Nominal** and **Effective** R‑values.  
6. Use the visual diagram to verify assembly order.
