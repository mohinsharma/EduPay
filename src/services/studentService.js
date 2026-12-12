/**
 * Student Service - manages student CRUD, search, filter, and fee integrity synchronization.
 */

export const studentService = {
  getStudents: async (studentsState) => {
    // Returns current reactive student list
    return [...studentsState];
  },

  getStudentById: (studentsState, studentId) => {
    return studentsState.find(s => s.id === studentId || s.rollNo === studentId) || null;
  },

  calculateIntegrity: (student) => {
    const totalFee = Number(student.tuition || 0) +
                     Number(student.exam || 0) +
                     Number(student.library || 0) +
                     Number(student.hostel || 0) +
                     Number(student.other || 0);

    const scholarship = Number(student.scholarshipAmount || 0);
    const penalty = Number(student.penaltyAmount || 0);
    const payable = Math.max(0, totalFee - scholarship + penalty);
    const paid = Number(student.paidAmount || 0);
    const pending = Math.max(0, payable - paid);

    let feeStatus = 'PENDING';
    if (paid >= payable && payable > 0) {
      feeStatus = 'PAID';
    } else if (paid > 0 && paid < payable) {
      feeStatus = 'PARTIAL';
    } else if (paid === 0 && payable === 0) {
      feeStatus = 'PAID';
    }

    return {
      ...student,
      totalFee,
      payableAmount: payable,
      pendingAmount: pending,
      feeStatus
    };
  },

  addStudent: async (studentsState, newStudentData) => {
    await new Promise((r) => setTimeout(r, 300));
    const newId = `STU${1000 + studentsState.length + 1}`;
    const calculated = studentService.calculateIntegrity({
      ...newStudentData,
      id: newId,
      paidAmount: Number(newStudentData.paidAmount || 0),
      scholarshipAmount: Number(newStudentData.scholarshipAmount || 0),
      penaltyAmount: Number(newStudentData.penaltyAmount || 0),
      isActive: true,
      avatar: newStudentData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'
    });
    return [calculated, ...studentsState];
  },

  updateStudent: async (studentsState, studentId, updatedFields) => {
    await new Promise((r) => setTimeout(r, 250));
    return studentsState.map(s => {
      if (s.id === studentId) {
        const merged = { ...s, ...updatedFields };
        return studentService.calculateIntegrity(merged);
      }
      return s;
    });
  },

  toggleStudentStatus: async (studentsState, studentId) => {
    return studentsState.map(s => {
      if (s.id === studentId) {
        return { ...s, isActive: !s.isActive };
      }
      return s;
    });
  },

  deleteStudent: async (studentsState, studentId) => {
    await new Promise((r) => setTimeout(r, 200));
    return studentsState.filter(s => s.id !== studentId);
  }
};
