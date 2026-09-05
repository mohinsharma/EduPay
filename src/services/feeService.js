/**
 * Fee Service - manages university fee structures, breakdown calculators, and department assignments.
 */

export const feeService = {
  getFeeStructures: async (feeStructuresState) => {
    return [...feeStructuresState];
  },

  addFeeStructure: async (feeStructuresState, newStructure) => {
    await new Promise((r) => setTimeout(r, 300));
    const total = Number(newStructure.tuition || 0) +
                  Number(newStructure.exam || 0) +
                  Number(newStructure.library || 0) +
                  Number(newStructure.hostel || 0) +
                  Number(newStructure.other || 0);

    const created = {
      ...newStructure,
      id: `FS_${newStructure.courseCode || 'GEN'}_S${newStructure.semester || 1}_${Date.now().toString().slice(-4)}`,
      total
    };
    return [created, ...feeStructuresState];
  },

  updateFeeStructure: async (feeStructuresState, structureId, updatedFields) => {
    await new Promise((r) => setTimeout(r, 250));
    return feeStructuresState.map(fs => {
      if (fs.id === structureId) {
        const merged = { ...fs, ...updatedFields };
        const total = Number(merged.tuition || 0) +
                      Number(merged.exam || 0) +
                      Number(merged.library || 0) +
                      Number(merged.hostel || 0) +
                      Number(merged.other || 0);
        return { ...merged, total };
      }
      return fs;
    });
  },

  deleteFeeStructure: async (feeStructuresState, structureId) => {
    await new Promise((r) => setTimeout(r, 200));
    return feeStructuresState.filter(fs => fs.id !== structureId);
  }
};
