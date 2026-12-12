/**
 * Authoritative Server-Side Financial Calculation Service
 * Never allows client-manipulated payable amounts.
 */

function calculateGrossAmount(fees) {
  if (!fees) return 0;
  const gross = (Number(fees.tuition_fee) || 0) +
                (Number(fees.hostel_fee) || 0) +
                (Number(fees.library_fee) || 0) +
                (Number(fees.exam_fee) || 0) +
                (Number(fees.technology_fee) || 0) +
                (Number(fees.sports_fee) || 0) +
                (Number(fees.other_fee) || 0);
  return Number(gross.toFixed(2));
}

function calculateNetPayable({ grossAmount, scholarshipDiscount = 0, penaltyAmount = 0 }) {
  const gross = Number(grossAmount) || 0;
  const sch = Math.max(0, Number(scholarshipDiscount) || 0);
  const pen = Math.max(0, Number(penaltyAmount) || 0);

  const net = Math.max(0, gross + pen - sch);
  return Number(net.toFixed(2));
}

function calculateOutstanding({ netPayable, paidAmount = 0 }) {
  const net = Number(netPayable) || 0;
  const paid = Math.max(0, Number(paidAmount) || 0);
  return Number(Math.max(0, net - paid).toFixed(2));
}

function determineInvoiceStatus({ netPayable, paidAmount, dueDate }) {
  const net = Number(netPayable) || 0;
  const paid = Number(paidAmount) || 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (paid >= net && net > 0) {
    return 'Paid';
  }

  if (paid > 0 && paid < net) {
    return 'Partial';
  }

  if (dueDate) {
    const due = new Date(dueDate);
    if (due < today) {
      return 'Overdue';
    }
  }

  return 'Pending';
}

/**
 * Converts a numeric amount to Indian English words.
 */
function numberToWords(num) {
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  num = Math.floor(Number(num) || 0);
  if (num === 0) return 'Zero';
  if ((num.toString()).length > 9) return 'Excessive Amount';

  let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
  return str.trim();
}

module.exports = {
  calculateGrossAmount,
  calculateNetPayable,
  calculateOutstanding,
  determineInvoiceStatus,
  numberToWords
};
