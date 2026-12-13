/**
 * Report Service - calculates analytics, course-wise breakdowns, and ledger summaries dynamically.
 */

export const reportService = {
  getAnalytics: (students, payments, scholarships, penalties) => {
    const totalStudents = students.length;
    
    // Aggregations calculated directly from database records
    const totalFeeAssigned = students.reduce((sum, s) => sum + Number(s.totalFee || 0), 0);
    const totalCollected = students.reduce((sum, s) => sum + Number(s.paidAmount || 0), 0);
    const totalPending = students.reduce((sum, s) => sum + Number(s.pendingAmount || 0), 0);
    const totalScholarships = scholarships
      .filter(s => String(s.status || '').toUpperCase() === 'APPROVED')
      .reduce((sum, s) => sum + Number(s.approvedAmount ?? s.amount ?? 0), 0);
    const totalPenalties = penalties
      .filter(p => String(p.status || '').toUpperCase() === 'ACTIVE')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const paidStudents = students.filter(s => s.feeStatus === 'PAID').length;
    const partialPayments = students.filter(s => s.feeStatus === 'PARTIAL').length;
    const pendingStudents = students.filter(s => s.feeStatus === 'PENDING').length;

    // Course wise breakdown
    const courseStats = {};
    students.forEach(s => {
      const code = s.courseCode || 'OTHER';
      if (!courseStats[code]) {
        courseStats[code] = {
          name: s.course,
          code,
          students: 0,
          assigned: 0,
          collected: 0,
          pending: 0
        };
      }
      courseStats[code].students += 1;
      courseStats[code].assigned += Number(s.totalFee || 0);
      courseStats[code].collected += Number(s.paidAmount || 0);
      courseStats[code].pending += Number(s.pendingAmount || 0);
    });

    // Payment method distribution (normalized for live MySQL & gateway labels)
    const methodCounts = { UPI: 0, CARD: 0, 'NET BANKING': 0 };
    const methodAmounts = { UPI: 0, CARD: 0, 'NET BANKING': 0 };
    payments.forEach(p => {
      const raw = String(p.paymentMethod || 'UPI').toLowerCase();
      let bucket = 'UPI';
      if (raw.includes('card') || raw.includes('visa') || raw.includes('mastercard') || raw.includes('rupay')) {
        bucket = 'CARD';
      } else if (raw.includes('net bank') || raw.includes('netbank') || raw.includes('bank')) {
        bucket = 'NET BANKING';
      }
      methodCounts[bucket] = (methodCounts[bucket] || 0) + 1;
      methodAmounts[bucket] = (methodAmounts[bucket] || 0) + Number(p.amount || 0);
    });

    // Monthly collection trend (simulated for current academic cycle)
    const monthlyTrends = [
      { month: 'Jun 2026', collection: 45000, target: 80000 },
      { month: 'Jul 2026', collection: 140000, target: 120000 },
      { month: 'Aug 2026', collection: 283000, target: 250000 },
      { month: 'Sep 2026 (Est)', collection: 175000, target: 200000 },
    ];

    return {
      totalStudents,
      totalFeeAssigned,
      totalCollected,
      totalPending,
      totalScholarships,
      totalPenalties,
      paidStudents,
      partialPayments,
      pendingStudents,
      collectionRate: totalFeeAssigned > 0 ? ((totalCollected / totalFeeAssigned) * 100).toFixed(1) : '0',
      courseStats: Object.values(courseStats),
      methodStats: {
        counts: methodCounts,
        amounts: methodAmounts
      },
      monthlyTrends
    };
  }
};
