const test = require('node:test');
const assert = require('node:assert/strict');
const calculationService = require('../src/services/calculationService');

test('Financial Calculations: Gross Fee Calculation', () => {
  const fees = {
    tuition_fee: 65000,
    hostel_fee: 25000,
    library_fee: 3500,
    exam_fee: 2500,
    technology_fee: 4000,
    sports_fee: 1500,
    other_fee: 0
  };
  const gross = calculationService.calculateGrossAmount(fees);
  assert.equal(gross, 101500);
});

test('Financial Calculations: Net Payable with Scholarship and Penalty', () => {
  const net = calculationService.calculateNetPayable({
    grossAmount: 101500,
    scholarshipDiscount: 15000,
    penaltyAmount: 500
  });
  // 101500 + 500 - 15000 = 87000
  assert.equal(net, 87000);
});

test('Financial Calculations: Outstanding Balance cannot be negative', () => {
  const outstanding = calculationService.calculateOutstanding({
    netPayable: 50000,
    paidAmount: 60000 // Overpaid case
  });
  assert.equal(outstanding, 0);
});

test('Financial Calculations: Status determination', () => {
  assert.equal(
    calculationService.determineInvoiceStatus({ netPayable: 10000, paidAmount: 10000, dueDate: '2026-12-31' }),
    'Paid'
  );
  assert.equal(
    calculationService.determineInvoiceStatus({ netPayable: 10000, paidAmount: 5000, dueDate: '2026-12-31' }),
    'Partial'
  );
  assert.equal(
    calculationService.determineInvoiceStatus({ netPayable: 10000, paidAmount: 0, dueDate: '2020-01-01' }),
    'Overdue'
  );
});

test('Financial Calculations: Number to Words (Indian format)', () => {
  const words = calculationService.numberToWords(87500);
  assert.match(words, /Eighty Seven Thousand Five Hundred/i);
});
