/**
 * FBT Calculator Australia 2025
 * Fringe Benefits Tax — 2024–25 FBT Year
 * Author: DarnOsint
 * License: MIT
 */

'use strict';

/* ============================================================
   CONSTANTS — 2024–25 FBT Year (1 April 2024 – 31 March 2025)
   ============================================================ */
const FBT = {
  RATE:              0.47,           // 47% FBT rate
  GROSS_UP_TYPE1:    2.0802,         // GST-creditable benefits
  GROSS_UP_TYPE2:    1.8868,         // No GST credit
  CAR_STATUTORY_FRAC: 0.20,         // 20% flat statutory fraction (post-2014)
  LOAN_BENCHMARK:    0.0877,         // 8.77% p.a. benchmark rate 2024-25
  LCT_THRESHOLD:     89332,          // Luxury Car Tax threshold for EV exemption
  FBT_DAYS:          365,            // Standard FBT year days
  YEAR_LABEL:        '1 April 2024 – 31 March 2025',
};

/* ============================================================
   UTILITY FUNCTIONS
   ============================================================ */

/**
 * Format a number as AUD currency string.
 * @param {number} value
 * @returns {string}
 */
function formatAUD(value) {
  if (!isFinite(value) || isNaN(value)) return '$0.00';
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a number as a percentage string.
 * @param {number} value  (e.g. 0.47 → "47.00%")
 * @returns {string}
 */
function formatPct(value) {
  return (value * 100).toFixed(2) + '%';
}

/**
 * Parse a float from an input element value; return 0 if invalid/empty.
 * @param {string} id  Element ID
 * @returns {number}
 */
function getFloat(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const v = parseFloat(el.value);
  return isFinite(v) && !isNaN(v) ? Math.max(0, v) : 0;
}

/**
 * Get the value of the checked radio button in a named group.
 * @param {string} name  Radio group name
 * @returns {string}
 */
function getRadio(name) {
  const checked = document.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : '';
}

/**
 * Map a GST type string ('type1' | 'type2') to the correct gross-up rate.
 * @param {string} gstType
 * @returns {{ rate: number, label: string }}
 */
function grossUpInfo(gstType) {
  if (gstType === 'type1') {
    return { rate: FBT.GROSS_UP_TYPE1, label: 'Type 1 (GST creditable) — 2.0802' };
  }
  return { rate: FBT.GROSS_UP_TYPE2, label: 'Type 2 (no GST credit) — 1.8868' };
}

/* ============================================================
   CALCULATION ENGINES
   ============================================================ */

/**
 * Car Benefit — Statutory Method
 *
 * Taxable Value = (Base Value × 20%) × (Days Private Use / 365) − Employee Contributions
 * FBT Payable   = Taxable Value × Type 1 Gross-Up Rate × 47%
 *
 * Note: Cars are GST-creditable (Type 1) when the employer is registered for GST.
 * The standard assumption is Type 1 for car benefits (employer claims GST credit on purchase).
 */
function calcCarStatutory() {
  const baseValue     = getFloat('carBaseValue');
  const daysPrivate   = getFloat('carDaysPrivate');
  const contrib       = getFloat('employeeContrib');
  const isEV          = document.getElementById('evExemption').checked;

  if (baseValue <= 0) return null;

  const annualStatutory = baseValue * FBT.CAR_STATUTORY_FRAC;
  const prorated        = annualStatutory * (Math.min(daysPrivate, FBT.FBT_DAYS) / FBT.FBT_DAYS);
  const taxableValue    = Math.max(0, prorated - contrib);

  // EV Exemption check
  const evExempt = isEV && baseValue <= FBT.LCT_THRESHOLD;

  const grossUp     = grossUpInfo('type1');
  const grossedUp   = taxableValue * grossUp.rate;
  const fbtBefore   = grossedUp * FBT.RATE;
  const contribReduction = Math.min(contrib * grossUp.rate * FBT.RATE, fbtBefore);
  const netFBT      = evExempt ? 0 : Math.max(0, fbtBefore);

  const breakdown = [
    `Base Value (GST-incl)           = ${formatAUD(baseValue)}`,
    `Statutory Fraction              = 20%`,
    `Annual Statutory Amount         = ${formatAUD(baseValue)} × 20% = ${formatAUD(annualStatutory)}`,
    `Days Private Use                = ${daysPrivate} / ${FBT.FBT_DAYS}`,
    `Pro-Rated Statutory Amount      = ${formatAUD(annualStatutory)} × (${daysPrivate}/${FBT.FBT_DAYS}) = ${formatAUD(prorated)}`,
    `Employee Contributions          = ${formatAUD(contrib)}`,
    `Taxable Value                   = ${formatAUD(prorated)} − ${formatAUD(contrib)} = ${formatAUD(taxableValue)}`,
    ``,
    `Gross-Up Rate (Type 1)          = ${FBT.GROSS_UP_TYPE1}`,
    `Grossed-Up Amount               = ${formatAUD(taxableValue)} × ${FBT.GROSS_UP_TYPE1} = ${formatAUD(grossedUp)}`,
    `FBT Rate                        = 47%`,
    `FBT Payable (before EV check)   = ${formatAUD(grossedUp)} × 47% = ${formatAUD(fbtBefore)}`,
    evExempt
      ? `\n⚡ EV EXEMPTION APPLIES — Base value (${formatAUD(baseValue)}) ≤ LCT threshold (${formatAUD(FBT.LCT_THRESHOLD)})`
      : '',
    `Net FBT Payable                 = ${formatAUD(netFBT)}`,
  ].filter(l => l !== undefined).join('\n');

  return {
    taxableValue,
    grossUpLabel: grossUp.label,
    grossUpRate:  grossUp.rate,
    grossedUp,
    fbtBefore,
    contribReduction,
    netFBT,
    evExempt,
    breakdown,
    showLCTRef: true,
  };
}

/**
 * Car Benefit — Operating Cost Method
 *
 * Taxable Value = Total Operating Costs × (Private Use % − Employee Payment %)
 * FBT Payable   = Taxable Value × Type 1 Gross-Up Rate × 47%
 *
 * Requires a valid logbook substantiating the business use percentage.
 */
function calcCarOperating() {
  const totalOpCosts      = getFloat('carTotalOpCosts');
  const privateUsePct     = getFloat('carPrivateUsePct') / 100;
  const employeePayPct    = getFloat('carEmployeePaymentPct') / 100;
  const contrib           = getFloat('employeeContrib');

  if (totalOpCosts <= 0) return null;

  const netPct        = Math.max(0, privateUsePct - employeePayPct);
  const taxableValue  = Math.max(0, totalOpCosts * netPct - contrib);

  const grossUp     = grossUpInfo('type1');
  const grossedUp   = taxableValue * grossUp.rate;
  const fbtBefore   = grossedUp * FBT.RATE;
  const netFBT      = Math.max(0, fbtBefore);

  const breakdown = [
    `Total Operating Costs           = ${formatAUD(totalOpCosts)}`,
    `Private Use %                   = ${(privateUsePct * 100).toFixed(2)}%`,
    `Employee Payment %              = ${(employeePayPct * 100).toFixed(2)}%`,
    `Net Private Use %               = ${(privateUsePct * 100).toFixed(2)}% − ${(employeePayPct * 100).toFixed(2)}% = ${(netPct * 100).toFixed(2)}%`,
    `Taxable Value (before contrib)  = ${formatAUD(totalOpCosts)} × ${(netPct * 100).toFixed(2)}% = ${formatAUD(totalOpCosts * netPct)}`,
    `Employee Contributions          = ${formatAUD(contrib)}`,
    `Taxable Value                   = ${formatAUD(taxableValue)}`,
    ``,
    `Gross-Up Rate (Type 1)          = ${FBT.GROSS_UP_TYPE1}`,
    `Grossed-Up Amount               = ${formatAUD(taxableValue)} × ${FBT.GROSS_UP_TYPE1} = ${formatAUD(grossedUp)}`,
    `FBT Rate                        = 47%`,
    `FBT Payable                     = ${formatAUD(grossedUp)} × 47% = ${formatAUD(fbtBefore)}`,
  ].join('\n');

  return {
    taxableValue,
    grossUpLabel: grossUp.label,
    grossUpRate:  grossUp.rate,
    grossedUp,
    fbtBefore,
    contribReduction: 0,
    netFBT,
    evExempt: false,
    breakdown,
    showLCTRef: false,
  };
}

/**
 * Loan Benefit
 *
 * Taxable Value = (Loan Amount × Benchmark Rate) − (Loan Amount × Employee Rate)
 *               = Loan Amount × (BenchmarkRate − EmployeeRate)
 * FBT Payable   = Taxable Value × Type 2 Gross-Up Rate × 47%
 *
 * Loan benefits do not attract GST, so Type 2 gross-up applies.
 * 2024–25 benchmark rate: 8.77% p.a.
 */
function calcLoan() {
  const loanAmount      = getFloat('loanAmount');
  const employeeRatePct = getFloat('loanRateEmployee') / 100;
  const contrib         = getFloat('employeeContrib');

  if (loanAmount <= 0) return null;

  const benchmarkInterest  = loanAmount * FBT.LOAN_BENCHMARK;
  const employeeInterest   = loanAmount * employeeRatePct;
  const taxableValue       = Math.max(0, benchmarkInterest - employeeInterest - contrib);

  const grossUp   = grossUpInfo('type2');
  const grossedUp = taxableValue * grossUp.rate;
  const fbtBefore = grossedUp * FBT.RATE;
  const netFBT    = Math.max(0, fbtBefore);

  const breakdown = [
    `Loan Amount                     = ${formatAUD(loanAmount)}`,
    `ATO Benchmark Rate (2024-25)    = ${(FBT.LOAN_BENCHMARK * 100).toFixed(2)}% p.a.`,
    `Benchmark Interest              = ${formatAUD(loanAmount)} × ${(FBT.LOAN_BENCHMARK * 100).toFixed(2)}% = ${formatAUD(benchmarkInterest)}`,
    `Employee Interest Rate          = ${(employeeRatePct * 100).toFixed(2)}% p.a.`,
    `Interest Paid by Employee       = ${formatAUD(loanAmount)} × ${(employeeRatePct * 100).toFixed(2)}% = ${formatAUD(employeeInterest)}`,
    `Taxable Value (before contrib)  = ${formatAUD(benchmarkInterest)} − ${formatAUD(employeeInterest)} = ${formatAUD(benchmarkInterest - employeeInterest)}`,
    `Employee Contributions          = ${formatAUD(contrib)}`,
    `Taxable Value                   = ${formatAUD(taxableValue)}`,
    ``,
    `Gross-Up Rate (Type 2)          = ${FBT.GROSS_UP_TYPE2}  (no GST on loan)`,
    `Grossed-Up Amount               = ${formatAUD(taxableValue)} × ${FBT.GROSS_UP_TYPE2} = ${formatAUD(grossedUp)}`,
    `FBT Rate                        = 47%`,
    `FBT Payable                     = ${formatAUD(grossedUp)} × 47% = ${formatAUD(fbtBefore)}`,
  ].join('\n');

  return {
    taxableValue,
    grossUpLabel: grossUp.label,
    grossUpRate:  grossUp.rate,
    grossedUp,
    fbtBefore,
    contribReduction: 0,
    netFBT,
    evExempt: false,
    breakdown,
    showLCTRef: false,
    showLoanRef: true,
  };
}

/**
 * Expense Payment Benefit
 *
 * Taxable Value = Amount paid by employer
 * Type 1 if employer can claim GST credit; Type 2 if not.
 * FBT Payable   = Taxable Value × Gross-Up Rate × 47%
 */
function calcExpense() {
  const amount  = getFloat('expenseAmount');
  const gstType = getRadio('expenseGST') || 'type2';
  const contrib = getFloat('employeeContrib');

  if (amount <= 0) return null;

  const taxableValue = Math.max(0, amount - contrib);
  const grossUp   = grossUpInfo(gstType);
  const grossedUp = taxableValue * grossUp.rate;
  const fbtBefore = grossedUp * FBT.RATE;
  const netFBT    = Math.max(0, fbtBefore);

  const breakdown = [
    `Employer Expense Payment        = ${formatAUD(amount)}`,
    `Employee Contributions          = ${formatAUD(contrib)}`,
    `Taxable Value                   = ${formatAUD(taxableValue)}`,
    ``,
    `GST Credit Type                 = ${gstType === 'type1' ? 'Type 1 (GST creditable)' : 'Type 2 (no GST credit)'}`,
    `Gross-Up Rate                   = ${grossUp.rate}`,
    `Grossed-Up Amount               = ${formatAUD(taxableValue)} × ${grossUp.rate} = ${formatAUD(grossedUp)}`,
    `FBT Rate                        = 47%`,
    `FBT Payable                     = ${formatAUD(grossedUp)} × 47% = ${formatAUD(fbtBefore)}`,
  ].join('\n');

  return {
    taxableValue,
    grossUpLabel: grossUp.label,
    grossUpRate:  grossUp.rate,
    grossedUp,
    fbtBefore,
    contribReduction: 0,
    netFBT,
    evExempt: false,
    breakdown,
    showLCTRef: false,
  };
}

/**
 * Property Benefit
 *
 * Taxable Value = Market value of property provided
 * Type 1 if GST creditable; Type 2 if not.
 * FBT Payable   = Taxable Value × Gross-Up Rate × 47%
 */
function calcProperty() {
  const value   = getFloat('propertyValue');
  const gstType = getRadio('propertyGST') || 'type2';
  const contrib = getFloat('employeeContrib');

  if (value <= 0) return null;

  const taxableValue = Math.max(0, value - contrib);
  const grossUp   = grossUpInfo(gstType);
  const grossedUp = taxableValue * grossUp.rate;
  const fbtBefore = grossedUp * FBT.RATE;
  const netFBT    = Math.max(0, fbtBefore);

  const breakdown = [
    `Market Value of Property        = ${formatAUD(value)}`,
    `Employee Contributions          = ${formatAUD(contrib)}`,
    `Taxable Value                   = ${formatAUD(taxableValue)}`,
    ``,
    `GST Credit Type                 = ${gstType === 'type1' ? 'Type 1 (GST creditable)' : 'Type 2 (no GST credit)'}`,
    `Gross-Up Rate                   = ${grossUp.rate}`,
    `Grossed-Up Amount               = ${formatAUD(taxableValue)} × ${grossUp.rate} = ${formatAUD(grossedUp)}`,
    `FBT Rate                        = 47%`,
    `FBT Payable                     = ${formatAUD(grossedUp)} × 47% = ${formatAUD(fbtBefore)}`,
  ].join('\n');

  return {
    taxableValue,
    grossUpLabel: grossUp.label,
    grossUpRate:  grossUp.rate,
    grossedUp,
    fbtBefore,
    contribReduction: 0,
    netFBT,
    evExempt: false,
    breakdown,
    showLCTRef: false,
  };
}

/**
 * Residual Benefit
 *
 * Catch-all for benefits not covered by other categories.
 * Taxable Value = Notional value or cost to employer.
 * Type 1 or Type 2 depending on GST credit entitlement.
 */
function calcResidual() {
  const value   = getFloat('residualValue');
  const gstType = getRadio('residualGST') || 'type2';
  const contrib = getFloat('employeeContrib');

  if (value <= 0) return null;

  const taxableValue = Math.max(0, value - contrib);
  const grossUp   = grossUpInfo(gstType);
  const grossedUp = taxableValue * grossUp.rate;
  const fbtBefore = grossedUp * FBT.RATE;
  const netFBT    = Math.max(0, fbtBefore);

  const breakdown = [
    `Residual Benefit Value          = ${formatAUD(value)}`,
    `Employee Contributions          = ${formatAUD(contrib)}`,
    `Taxable Value                   = ${formatAUD(taxableValue)}`,
    ``,
    `GST Credit Type                 = ${gstType === 'type1' ? 'Type 1 (GST creditable)' : 'Type 2 (no GST credit)'}`,
    `Gross-Up Rate                   = ${grossUp.rate}`,
    `Grossed-Up Amount               = ${formatAUD(taxableValue)} × ${grossUp.rate} = ${formatAUD(grossedUp)}`,
    `FBT Rate                        = 47%`,
    `FBT Payable                     = ${formatAUD(grossedUp)} × 47% = ${formatAUD(fbtBefore)}`,
  ].join('\n');

  return {
    taxableValue,
    grossUpLabel: grossUp.label,
    grossUpRate:  grossUp.rate,
    grossedUp,
    fbtBefore,
    contribReduction: 0,
    netFBT,
    evExempt: false,
    breakdown,
    showLCTRef: false,
  };
}

/* ============================================================
   UI — BENEFIT TYPE SWITCHER
   ============================================================ */

const BENEFIT_HINTS = {
  car_statutory: 'Statutory fraction of 20% applies uniformly (post-2014 rules)',
  car_operating: 'Requires a logbook covering at least 12 continuous weeks',
  loan:          'Taxable value = difference between benchmark rate (8.77%) and rate charged',
  expense:       'Employer pays an expense on behalf of the employee',
  property:      'Employer provides property (goods/assets) to the employee',
  residual:      'Any fringe benefit not covered by a specific category',
};

function switchBenefitType(type) {
  // Hide all benefit field groups
  document.querySelectorAll('.benefit-fields').forEach(el => el.classList.add('hidden'));
  // Show selected
  const active = document.getElementById('fields-' + type);
  if (active) active.classList.remove('hidden');
  // Update hint
  document.getElementById('benefitTypeHint').textContent = BENEFIT_HINTS[type] || '';
  // Show/hide employee contrib section (always visible for all types)
  // Show/hide EV exemption section
  const evSection = document.getElementById('fields-car_statutory');
  // EV checkbox only in car_statutory — already part of that fields block

  // Show loan benchmark ref only for loan type
  clearResults();
}

/* ============================================================
   UI — RESULTS RENDERER
   ============================================================ */

function clearResults() {
  document.getElementById('resultsContent').classList.remove('hidden');
  document.getElementById('resultsTable').classList.add('hidden');
  document.getElementById('calcBreakdown').classList.add('hidden');
  document.getElementById('refData').classList.add('hidden');
  document.getElementById('evExemptBanner').classList.add('hidden');
  document.getElementById('resultsContent').innerHTML = `
    <div class="results-placeholder">
      <div class="placeholder-icon">📊</div>
      <p>Enter your benefit details and click <strong>Calculate FBT</strong> to see your results.</p>
    </div>`;
}

function showError(msg) {
  document.getElementById('resultsContent').innerHTML = `
    <div class="results-placeholder">
      <div class="placeholder-icon" style="font-size:2rem">⚠️</div>
      <p style="color:#f87171">${msg}</p>
    </div>`;
}

function renderResults(result) {
  if (!result) {
    showError('Please enter a valid amount to calculate FBT.');
    return;
  }

  // Hide placeholder
  document.getElementById('resultsContent').innerHTML = '';

  // EV Exemption banner
  if (result.evExempt) {
    document.getElementById('evExemptBanner').classList.remove('hidden');
  } else {
    document.getElementById('evExemptBanner').classList.add('hidden');
  }

  // Results table
  document.getElementById('rTaxableValue').textContent   = formatAUD(result.taxableValue);
  document.getElementById('rGrossUpType').textContent    = result.grossUpLabel;
  document.getElementById('rGrossUpRate').textContent    = result.grossUpRate.toFixed(4);
  document.getElementById('rGrossedUp').textContent      = formatAUD(result.grossedUp);
  document.getElementById('rFBTPayable').textContent     = result.evExempt ? '$0.00 (EXEMPT)' : formatAUD(result.fbtBefore);
  document.getElementById('rContribReduction').textContent = result.contribReduction > 0
    ? '−' + formatAUD(result.contribReduction)
    : '—';
  document.getElementById('rNetFBT').textContent         = result.evExempt ? '$0.00 (EXEMPT)' : formatAUD(result.netFBT);

  // Show/hide contrib row
  const contribRow = document.getElementById('contribRow');
  contribRow.style.display = result.contribReduction > 0 ? '' : 'none';

  document.getElementById('resultsTable').classList.remove('hidden');

  // Breakdown
  document.getElementById('breakdownText').textContent = result.breakdown;
  document.getElementById('calcBreakdown').classList.remove('hidden');

  // Reference data
  document.getElementById('refData').classList.remove('hidden');
  const loanRow = document.getElementById('refLoanRow');
  const lctRow  = document.getElementById('refLCTRow');
  loanRow.classList.toggle('hidden', !result.showLoanRef);
  lctRow.classList.toggle('hidden',  !result.showLCTRef);
}

/* ============================================================
   MAIN CALCULATE HANDLER
   ============================================================ */

function calculate() {
  const type = document.getElementById('benefitType').value;
  let result = null;

  switch (type) {
    case 'car_statutory': result = calcCarStatutory(); break;
    case 'car_operating': result = calcCarOperating(); break;
    case 'loan':          result = calcLoan();         break;
    case 'expense':       result = calcExpense();      break;
    case 'property':      result = calcProperty();     break;
    case 'residual':      result = calcResidual();     break;
    default:
      showError('Unknown benefit type selected.');
      return;
  }

  renderResults(result);
}

/* ============================================================
   RESET HANDLER
   ============================================================ */

function resetForm() {
  // Reset all number inputs to blank
  document.querySelectorAll('input[type="number"]').forEach(el => {
    if (el.id === 'carDaysPrivate' || el.id === 'loanRateEmployee' ||
        el.id === 'employeeContrib' || el.id === 'carEmployeePaymentPct') {
      el.value = el.defaultValue || '0';
    } else {
      el.value = '';
    }
  });
  // Reset checkboxes
  document.querySelectorAll('input[type="checkbox"]').forEach(el => { el.checked = false; });
  // Reset radios to first option
  document.querySelectorAll('input[type="radio"]').forEach(el => { el.checked = el.defaultChecked; });
  // Reset select to first
  document.getElementById('benefitType').selectedIndex = 0;
  switchBenefitType('car_statutory');
  clearResults();
}

/* ============================================================
   EVENT LISTENERS — INIT
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const benefitTypeEl = document.getElementById('benefitType');
  const calcBtn       = document.getElementById('calculateBtn');
  const resetBtn      = document.getElementById('resetBtn');

  // Benefit type change
  benefitTypeEl.addEventListener('change', () => {
    switchBenefitType(benefitTypeEl.value);
  });

  // Calculate button
  calcBtn.addEventListener('click', calculate);

  // Reset button
  resetBtn.addEventListener('click', resetForm);

  // Allow Enter key to trigger calculation from any input field
  document.querySelectorAll('input[type="number"]').forEach(el => {
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') calculate();
    });
  });

  // EV exemption checkbox — re-run calc if already shown
  document.getElementById('evExemption').addEventListener('change', () => {
    if (!document.getElementById('resultsTable').classList.contains('hidden')) {
      calculate();
    }
  });

  // Initial state
  switchBenefitType('car_statutory');
});
