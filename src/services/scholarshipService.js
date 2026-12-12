/**
 * Scholarship Service - manages scholarship applications, awards, status updates, and fee reductions.
 */

export const scholarshipService = {
  getScholarships: async (scholarshipsState) => {
    return [...scholarshipsState];
  },

  applyScholarship: async (scholarshipsState, { student, scholarshipName, category, amount, remarks }) => {
    await new Promise((r) => setTimeout(r, 300));
    const newId = `SCH-${String(scholarshipsState.length + 1).padStart(2, '0')}`;
    const newRecord = {
      id: newId,
      studentId: student.id,
      studentName: student.name,
      rollNo: student.rollNo,
      scholarshipName,
      category,
      amount: Number(amount),
      appliedDate: new Date().toISOString().split('T')[0],
      approvedDate: null,
      status: 'PENDING',
      remarks: remarks || 'Student self-application submitted for administrative review.'
    };
    return [newRecord, ...scholarshipsState];
  },

  updateScholarshipStatus: async (scholarshipsState, scholarshipId, status) => {
    await new Promise((r) => setTimeout(r, 200));
    const dateStr = status === 'APPROVED' ? new Date().toISOString().split('T')[0] : null;
    return scholarshipsState.map(s => {
      if (s.id === scholarshipId) {
        return {
          ...s,
          status,
          approvedDate: dateStr
        };
      }
      return s;
    });
  }
};
