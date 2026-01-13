// Utility: format RM
function formatRM(n) { return `RM ${Number(n || 0).toFixed(2)}`; }

function calc() {
  const qty = parseFloat(document.getElementById('qty').value) || 0;
  const materials = parseFloat(document.getElementById('materials').value) || 0;
  const labourHours = parseFloat(document.getElementById('labourHours').value) || 0;
  const labourRate = parseFloat(document.getElementById('labourRate').value) || 0;
  const equipment = parseFloat(document.getElementById('equipment').value) || 0;
  const subcontract = parseFloat(document.getElementById('subcontract').value) || 0;
  const overheadsPct = parseFloat(document.getElementById('overheadsPct').value) || 0;
  const profitPct = parseFloat(document.getElementById('profitPct').value) || 0;
  const contingencyPct = parseFloat(document.getElementById('contingencyPct').value) || 0;
  const taxPct = parseFloat(document.getElementById('taxPct').value) || 0;

  const directLabour = labourHours * labourRate;
  const directCost = materials + directLabour + equipment + subcontract;
  const overheads = directCost * (overheadsPct/100);
  const profit = (directCost + overheads) * (profitPct/100);
  const contingency = (directCost + overheads + profit) * (contingencyPct/100);
  const preTax = directCost + overheads + profit + contingency;
  const tax = preTax * (taxPct/100);
  const totalCost = preTax + tax;
  const unitRate = qty > 0 ? totalCost / qty : 0;

  document.getElementById('directCost').textContent = formatRM(directCost);
  document.getElementById('overheads').textContent = formatRM(overheads);
  document.getElementById('profit').textContent = formatRM(profit);
  document.getElementById('contingency').textContent = formatRM(contingency);
  document.getElementById('tax').textContent = formatRM(tax);
  document.getElementById('totalCost').textContent = formatRM(totalCost);
  const unit = document.getElementById('unit').value;
  document.getElementById('unitRate').textContent = `${formatRM(unitRate)} per ${unit}`;

  return { qty, unit, directCost, overheads, profit, contingency, tax, totalCost, unitRate };
}

function resetForm() {
  document.querySelectorAll('input').forEach(i => i.value = '');
  document.getElementById('unit').value = 'm2';
  document.getElementById('itemName').value = '';
  calc();
}

function saveEntry() {
  const res = calc();
  const itemName = document.getElementById('itemName').value || 'Unnamed item';
  const entry = {
    ts: new Date().toISOString(),
    itemName,
    inputs: {
      qty: document.getElementById('qty').value,
      unit: document.getElementById('unit').value,
      materials: document.getElementById('materials').value,
      labourHours: document.getElementById('labourHours').value,
      labourRate: document.getElementById('labourRate').value,
      equipment: document.getElementById('equipment').value,
      subcontract: document.getElementById('subcontract').value,
      overheadsPct: document.getElementById('overheadsPct').value,
      profitPct: document.getElementById('profitPct').value,
      contingencyPct: document.getElementById('contingencyPct').value,
      taxPct: document.getElementById('taxPct').value
    },
    results: res
  };
  const list = JSON.parse(localStorage.getItem('savedEntries') || '[]');
  list.push(entry);
  localStorage.setItem('savedEntries', JSON.stringify(list));
  renderSaved();
}

function renderSaved() {
  const list = JSON.parse(localStorage.getItem('savedEntries') || '[]');
  const container = document.getElementById('savedList');
  container.innerHTML = '';
  list.slice().reverse().forEach((e, idx) => {
    const div = document.createElement('div');
    div.className = 'saved-item';
    div.innerHTML = `
      <strong>${e.itemName}</strong><br>
      <small>${new Date(e.ts).toLocaleString()}</small>
      <div style="margin-top:6px; display:flex; justify-content:space-between;">
        <span>Total:</span><span>${formatRM(e.results.totalCost)}</span>
      </div>
      <div style="display:flex; justify-content:space-between;">
        <span>Unit rate:</span><span>${formatRM(e.results.unitRate)} per ${e.results.unit}</span>
      </div>
      <div style="margin-top:6px; display:flex; gap:6px;">
        <button class="secondary" data-idx="${list.length - 1 - idx}" onclick="loadEntry(this)">Load</button>
        <button class="secondary" data-idx="${list.length - 1 - idx}" onclick="deleteEntry(this)">Delete</button>
      </div>
    `;
    container.appendChild(div);
  });
}

function loadEntry(btn) {
  const idx = parseInt(btn.getAttribute('data-idx'));
  const list = JSON.parse(localStorage.getItem('savedEntries') || '[]');
  const e = list[idx];
  if (!e) return;
  document.getElementById('itemName').value = e.itemName;
  document.getElementById('qty').value = e.inputs.qty;
  document.getElementById('unit').value = e.inputs.unit;
  document.getElementById('materials').value = e.inputs.materials;
  document.getElementById('labourHours').value = e.inputs.labourHours;
  document.getElementById('labourRate').value = e.inputs.labourRate;
  document.getElementById('equipment').value = e.inputs.equipment;
  document.getElementById('subcontract').value = e.inputs.subcontract;
  document.getElementById('overheadsPct').value = e.inputs.overheadsPct;
  document.getElementById('profitPct').value = e.inputs.profitPct;
  document.getElementById('contingencyPct').value = e.inputs.contingencyPct;
  document.getElementById('taxPct').value = e.inputs.taxPct;
  calc();
}

function deleteEntry(btn) {
  const idx = parseInt(btn.getAttribute('data-idx'));
  const list = JSON.parse(localStorage.getItem('savedEntries') || '[]');
  list.splice(idx, 1);
  localStorage.setItem('savedEntries', JSON.stringify(list));
  renderSaved();
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('calcBtn').addEventListener('click', calc);
  document.getElementById('resetBtn').addEventListener('click', resetForm);
  document.getElementById('saveBtn').addEventListener('click', saveEntry);
  calc();
  renderSaved();
});
