import { create } from 'zustand';

export const useCaseStore = create((set) => ({
  activeCase: null,
  extractedData: null,
  actionPlan: null,
  verificationState: {
    fieldEdits: {},
    directionApprovals: {},
    reviewStartedAt: null,
    approveUnlocksAt: null,
  },
  approvedRecords: [],

  setActiveCase: (caseData) => set({ activeCase: caseData }),
  setExtractedData: (data) => set({ extractedData: data }),
  setActionPlan: (plan) => set({ actionPlan: plan }),

  editField: (fieldId, newValue) => set((state) => ({
    verificationState: {
      ...state.verificationState,
      fieldEdits: { ...state.verificationState.fieldEdits, [fieldId]: newValue }
    }
  })),

  approveDirection: (dirId) => set((state) => ({
    verificationState: {
      ...state.verificationState,
      directionApprovals: { ...state.verificationState.directionApprovals, [dirId]: 'approved' }
    }
  })),

  rejectDirection: (dirId, reason, assignedTo = 'Review Officer') => set((state) => ({
    verificationState: {
      ...state.verificationState,
      directionApprovals: { ...state.verificationState.directionApprovals, [dirId]: 'rejected' },
    }
  })),

  approveRecord: (record) => set((state) => ({
    approvedRecords: [...state.approvedRecords, record],
    activeCase: null,
    extractedData: null,
    actionPlan: null,
    verificationState: {
      fieldEdits: {},
      directionApprovals: {},
      reviewStartedAt: null,
      approveUnlocksAt: null,
    }
  })),

  rejectRecord: () => set((state) => ({
    activeCase: null,
    extractedData: null,
    actionPlan: null,
    verificationState: {
      fieldEdits: {},
      directionApprovals: {},
      reviewStartedAt: null,
      approveUnlocksAt: null,
    }
  })),

  startVerificationTimer: () => set((state) => {
    if (state.verificationState.reviewStartedAt) return state; // Already started
    const now = Date.now();
    return {
      verificationState: {
        ...state.verificationState,
        reviewStartedAt: now,
        approveUnlocksAt: now + 45000 // 45 seconds MUST BE EXPERIENCED
      }
    };
  })
}));
