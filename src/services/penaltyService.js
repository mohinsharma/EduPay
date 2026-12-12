/**
 * Penalty Service - calculates late surcharges, applies and waives administrative fines.
 */

export const penaltyService = {
  getPenalties: async (penaltiesState) => {
    return [...penaltiesState];
  },

  applyPenalty: async (penaltiesState, { student, amount, reason, daysLate = 10 }) => {
    await new Promise((r) => setTimeout(r, 250));
    const newId = `PEN-${String(penaltiesState.length + 1).padStart(2, '0')}`;
    const newRecord = {
      id: newId,
      studentId: student.id,
      studentName: student.name,
      rollNo: student.rollNo,
      amount: Number(amount),
      reason,
      appliedDate: new Date().toISOString().split('T')[0],
      daysLate: Number(daysLate),
      status: 'ACTIVE'
    };
    return [newRecord, ...penaltiesState];
  },

  waivePenalty: async (penaltiesState, penaltyId) => {
    await new Promise((r) => setTimeout(r, 200));
    return penaltiesState.map(p => {
      if (p.id === penaltyId) {
        return { ...p, status: 'WAIVED' };
      }
      return p;
    });
  }
};
