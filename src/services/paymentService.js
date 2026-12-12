/**
 * Payment Service - handles simulated gateway transactions, validation, receipt generation, and ledger updates.
 */

export const paymentService = {
  getPayments: async (paymentsState) => {
    return [...paymentsState];
  },

  getStudentPayments: (paymentsState, studentId) => {
    return paymentsState.filter(p => p.studentId === studentId || p.rollNo === studentId);
  },

  getPaymentById: (paymentsState, txnId) => {
    return paymentsState.find(p => p.id === txnId || p.receiptNo === txnId) || null;
  },

  processPayment: async ({
    student,
    amount,
    paymentMethod,
    methodDetails,
    feeType = 'Semester Dues Installment'
  }) => {
    // Step-by-step simulated gateway delay
    await new Promise((r) => setTimeout(r, 1200));

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      throw new Error('Please enter a valid payment amount.');
    }

    if (numAmount > student.pendingAmount) {
      throw new Error(`Amount cannot exceed current pending dues (₹${student.pendingAmount.toLocaleString('en-IN')}).`);
    }

    const nextTxnNum = 100010 + Math.floor(Math.random() * 900);
    const txnId = `TXN${nextTxnNum}`;
    const receiptNo = `RCPT-2026-${String(nextTxnNum).slice(-4)}`;

    const dateStr = new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());

    const newPayment = {
      id: txnId,
      studentId: student.id,
      studentName: student.name,
      rollNo: student.rollNo,
      course: `${student.courseCode || 'CSE'} (Sem ${student.semester})`,
      amount: numAmount,
      paymentMethod,
      ...methodDetails,
      referenceNo: `EDUPAY/${new Date().getFullYear()}/${Math.floor(10000000 + Math.random() * 90000000)}`,
      paymentDate: dateStr,
      feeType,
      status: 'SUCCESS',
      receiptNo,
      breakdown: {
        tuition: Math.round(numAmount * 0.65),
        hostel: Math.round(numAmount * 0.25),
        exam: Math.round(numAmount * 0.10)
      }
    };

    return newPayment;
  }
};
