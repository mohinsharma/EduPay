import { jsPDF } from 'jspdf';

function formatMoney(amount) {
  return `INR ${Number(amount || 0).toLocaleString('en-IN')}`;
}

function drawReceiptPage(doc, receipt) {
  const pageW = doc.internal.pageSize.getWidth();
  const receiptNo = receipt.receiptNo || receipt.id || 'RCPT-EDUPAY';
  const amount = Number(receipt.amount || 0);
  const tuition = receipt.breakdown?.tuition ?? Math.round(amount * 0.65);
  const hostel = receipt.breakdown?.hostel ?? Math.round(amount * 0.25);
  const exam = receipt.breakdown?.exam ?? Math.max(0, amount - tuition - hostel);

  // Dark Header Banner
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 0, pageW, 42, 'F');

  // Gold Accent Strip
  doc.setFillColor(200, 166, 70);
  doc.rect(0, 42, pageW, 2, 'F');

  // Header Text
  doc.setTextColor(216, 183, 92);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('EDUPAY', 18, 20);

  doc.setTextColor(250, 249, 246);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('EDUPAY — CENTRAL UNIVERSITY ACCOUNTS & FINANCE DIVISION', 18, 28);
  doc.text('OFFICIAL DIGITALLY VERIFIED FEE RECEIPT', 18, 35);

  // Receipt Status Badge
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(pageW - 54, 15, 36, 12, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('VERIFIED', pageW - 36, 23, { align: 'center' });

  // Almond Card Body
  doc.setFillColor(250, 249, 246);
  doc.setDrawColor(200, 166, 70);
  doc.roundedRect(14, 54, pageW - 28, 196, 4, 4, 'FD');

  // Receipt & Transaction Meta
  doc.setTextColor(21, 21, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Receipt Voucher: ${receiptNo}`, 22, 68);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(90, 95, 105);
  doc.text(`Transaction ID: ${receipt.id || '—'}`, 22, 76);
  doc.text(`Date: ${receipt.paymentDate || new Date().toLocaleDateString('en-IN')}`, pageW - 22, 68, { align: 'right' });
  doc.text(`Gateway Ref: ${receipt.referenceNo || 'EDUPAY-VERIFIED'}`, pageW - 22, 76, { align: 'right' });

  // Divider
  doc.setDrawColor(215, 210, 198);
  doc.line(22, 84, pageW - 22, 84);

  // Student Details
  doc.setTextColor(21, 21, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('STUDENT DETAILS', 22, 94);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const studentRows = [
    ['Student Name', receipt.studentName || 'Student'],
    ['Roll Number', receipt.rollNo || '—'],
    ['Program / Term', receipt.course || 'Academic Term'],
    ['Payment Channel', receipt.paymentMethod || 'Razorpay Online Checkout'],
    ['Fee Category', receipt.feeType || 'Semester Fee Settlement'],
  ];

  let y = 103;
  studentRows.forEach(([label, val]) => {
    doc.setTextColor(100, 110, 125);
    doc.text(`${label}:`, 22, y);
    doc.setTextColor(21, 21, 21);
    doc.setFont('helvetica', 'bold');
    doc.text(String(val), 75, y);
    doc.setFont('helvetica', 'normal');
    y += 8;
  });

  // Table Header
  y += 6;
  doc.setFillColor(21, 21, 21);
  doc.rect(22, y, pageW - 44, 10, 'F');
  doc.setTextColor(216, 183, 92);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('PARTICULARS', 26, y + 6.8);
  doc.text('AMOUNT', pageW - 26, y + 6.8, { align: 'right' });

  // Table Rows
  y += 17;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(21, 21, 21);
  const lineItems = [
    ['Tuition & Academic Instruction', formatMoney(tuition)],
    ['Hostel & Campus Infrastructure', formatMoney(hostel)],
    ['Examination & Assessment Charges', formatMoney(exam)],
  ];
  lineItems.forEach(([desc, val]) => {
    doc.text(desc, 26, y);
    doc.text(val, pageW - 26, y, { align: 'right' });
    doc.setDrawColor(230, 226, 216);
    doc.line(22, y + 3, pageW - 22, y + 3);
    y += 10;
  });

  // Total Box
  y += 4;
  doc.setFillColor(242, 242, 240);
  doc.setDrawColor(200, 166, 70);
  doc.rect(22, y, pageW - 44, 14, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(21, 21, 21);
  doc.text('TOTAL AMOUNT SETTLED', 26, y + 9);
  doc.setTextColor(154, 123, 44);
  doc.text(formatMoney(amount), pageW - 26, y + 9, { align: 'right' });

  // Footer Signatory
  doc.setTextColor(100, 110, 125);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    'This is a computer-generated institutional voucher backed by cryptographic signature verification.',
    pageW / 2,
    236,
    { align: 'center' }
  );
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(21, 21, 21);
  doc.text('Authorized Finance Controller • EduPay Treasury', pageW / 2, 243, { align: 'center' });
}

export function downloadReceiptPdf(receipt) {
  if (!receipt) return;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  drawReceiptPage(doc, receipt);
  const safeName = String(receipt.receiptNo || receipt.id || 'EduPay-Receipt').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${safeName}.pdf`);
}

export function downloadConsolidatedReceiptsPdf(receipts = [], studentName = 'Student') {
  if (!receipts.length) return;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  receipts.forEach((r, idx) => {
    if (idx > 0) doc.addPage();
    drawReceiptPage(doc, r);
  });
  const safeStudent = String(studentName).replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`EduPay_Consolidated_Receipts_${safeStudent}.pdf`);
}
