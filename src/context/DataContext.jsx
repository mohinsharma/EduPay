import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  initialStudents,
  initialFeeStructures,
  initialPayments,
  initialScholarships,
  initialPenalties,
  initialNotifications,
  initialAdminProfile
} from '../data/mockDatabase';
import { studentService } from '../services/studentService';
import { feeService } from '../services/feeService';
import { paymentService } from '../services/paymentService';
import { scholarshipService } from '../services/scholarshipService';
import { penaltyService } from '../services/penaltyService';
import { reportService } from '../services/reportService';
import { notificationService } from '../services/notificationService';
import { useToast } from './ToastContext';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem('edupay_students_v1');
    return saved ? JSON.parse(saved) : initialStudents;
  });

  const [feeStructures, setFeeStructures] = useState(() => {
    const saved = localStorage.getItem('edupay_feestructures_v1');
    return saved ? JSON.parse(saved) : initialFeeStructures;
  });

  const [payments, setPayments] = useState(() => {
    const saved = localStorage.getItem('edupay_payments_v1');
    return saved ? JSON.parse(saved) : initialPayments;
  });

  const [scholarships, setScholarships] = useState(() => {
    const saved = localStorage.getItem('edupay_scholarships_v1');
    return saved ? JSON.parse(saved) : initialScholarships;
  });

  const [penalties, setPenalties] = useState(() => {
    const saved = localStorage.getItem('edupay_penalties_v1');
    return saved ? JSON.parse(saved) : initialPenalties;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('edupay_notifications_v1');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [adminProfile] = useState(initialAdminProfile);
  const { addToast } = useToast();

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('edupay_students_v1', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('edupay_feestructures_v1', JSON.stringify(feeStructures));
  }, [feeStructures]);

  useEffect(() => {
    localStorage.setItem('edupay_payments_v1', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('edupay_scholarships_v1', JSON.stringify(scholarships));
  }, [scholarships]);

  useEffect(() => {
    localStorage.setItem('edupay_penalties_v1', JSON.stringify(penalties));
  }, [penalties]);

  useEffect(() => {
    localStorage.setItem('edupay_notifications_v1', JSON.stringify(notifications));
  }, [notifications]);

  // Helper to recalculate a student's full balance based on their individual components
  const refreshStudentBalance = (studentId) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return studentService.calculateIntegrity(s);
      }
      return s;
    }));
  };

  // Process a new payment and update student ledger
  const recordPayment = async (paymentPayload) => {
    const newTxn = await paymentService.processPayment(paymentPayload);

    // Update payments list
    setPayments(prev => [newTxn, ...prev]);

    // Update student's paidAmount and recalculated pendingAmount
    setStudents(prev => prev.map(s => {
      if (s.id === paymentPayload.student.id) {
        const updatedPaid = (Number(s.paidAmount) || 0) + Number(paymentPayload.amount);
        const updated = {
          ...s,
          paidAmount: updatedPaid
        };
        return studentService.calculateIntegrity(updated);
      }
      return s;
    }));

    // Add notification
    const newNotif = {
      title: 'Payment Recorded',
      message: `Transaction ${newTxn.id} of ₹${newTxn.amount.toLocaleString('en-IN')} confirmed via ${newTxn.paymentMethod}.`,
      type: 'SUCCESS',
      target: 'ALL',
      studentId: paymentPayload.student.id
    };
    setNotifications(prev => notificationService.addNotification(prev, newNotif));

    addToast(`Payment of ₹${newTxn.amount.toLocaleString('en-IN')} successful! Transaction ID: ${newTxn.id}`);
    return newTxn;
  };

  // Student CRUD
  const addStudent = async (studentData) => {
    const updatedList = await studentService.addStudent(students, studentData);
    setStudents(updatedList);
    addToast(`Student ${studentData.name} enrolled successfully.`);
  };

  const updateStudent = async (studentId, fields) => {
    const updatedList = await studentService.updateStudent(students, studentId, fields);
    setStudents(updatedList);
    addToast('Student details updated successfully.');
  };

  const toggleStudentStatus = async (studentId) => {
    const updatedList = await studentService.toggleStudentStatus(students, studentId);
    setStudents(updatedList);
    addToast('Student status changed.');
  };

  const deleteStudent = async (studentId) => {
    const updatedList = await studentService.deleteStudent(students, studentId);
    setStudents(updatedList);
    addToast('Student record archived.', 'info');
  };

  // Fee Structure CRUD
  const addFeeStructure = async (feeData) => {
    const updated = await feeService.addFeeStructure(feeStructures, feeData);
    setFeeStructures(updated);
    addToast('New fee structure created.');
  };

  const updateFeeStructure = async (id, fields) => {
    const updated = await feeService.updateFeeStructure(feeStructures, id, fields);
    setFeeStructures(updated);
    addToast('Fee structure updated.');
  };

  // Scholarship Management
  const applyScholarship = async (data) => {
    const updated = await scholarshipService.applyScholarship(scholarships, data);
    setScholarships(updated);
    addToast('Scholarship application submitted for review.');
  };

  const updateScholarshipStatus = async (scholarshipId, newStatus) => {
    const updated = await scholarshipService.updateScholarshipStatus(scholarships, scholarshipId, newStatus);
    setScholarships(updated);

    // If approved, reflect discount in student's record
    const targetSch = scholarships.find(s => s.id === scholarshipId);
    if (targetSch) {
      setStudents(prev => prev.map(s => {
        if (s.id === targetSch.studentId) {
          const discount = newStatus === 'APPROVED' ? Number(targetSch.amount) : 0;
          const statusText = newStatus === 'APPROVED' ? 'APPROVED' : (newStatus === 'REJECTED' ? 'REJECTED' : 'PENDING');
          const mod = {
            ...s,
            scholarshipAmount: discount,
            scholarshipName: targetSch.scholarshipName,
            scholarshipStatus: statusText
          };
          return studentService.calculateIntegrity(mod);
        }
        return s;
      }));
    }

    addToast(`Scholarship status marked as ${newStatus}.`);
  };

  // Penalty Management
  const applyPenalty = async (data) => {
    const updated = await penaltyService.applyPenalty(penalties, data);
    setPenalties(updated);

    // Apply penalty to student balance
    setStudents(prev => prev.map(s => {
      if (s.id === data.student.id) {
        const mod = {
          ...s,
          penaltyAmount: (Number(s.penaltyAmount) || 0) + Number(data.amount),
          penaltyReason: data.reason
        };
        return studentService.calculateIntegrity(mod);
      }
      return s;
    }));

    addToast(`Penalty of ₹${Number(data.amount).toLocaleString('en-IN')} added to ${data.student.name}.`, 'info');
  };

  const waivePenalty = async (penaltyId) => {
    const targetPen = penalties.find(p => p.id === penaltyId);
    const updated = await penaltyService.waivePenalty(penalties, penaltyId);
    setPenalties(updated);

    if (targetPen) {
      setStudents(prev => prev.map(s => {
        if (s.id === targetPen.studentId) {
          const mod = {
            ...s,
            penaltyAmount: Math.max(0, (Number(s.penaltyAmount) || 0) - Number(targetPen.amount))
          };
          return studentService.calculateIntegrity(mod);
        }
        return s;
      }));
    }

    addToast('Penalty waived successfully.');
  };

  // Notification methods
  const markNotificationRead = (id) => {
    setNotifications(prev => notificationService.markAsRead(prev, id));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => notificationService.markAllAsRead(prev));
  };

  // Reset demo data
  const resetDemoData = () => {
    setStudents(initialStudents);
    setFeeStructures(initialFeeStructures);
    setPayments(initialPayments);
    setScholarships(initialScholarships);
    setPenalties(initialPenalties);
    setNotifications(initialNotifications);
    localStorage.removeItem('edupay_students_v1');
    localStorage.removeItem('edupay_feestructures_v1');
    localStorage.removeItem('edupay_payments_v1');
    localStorage.removeItem('edupay_scholarships_v1');
    localStorage.removeItem('edupay_penalties_v1');
    localStorage.removeItem('edupay_notifications_v1');
    addToast('Demo database restored to default seed values.');
  };

  // Computed live analytics
  const analytics = reportService.getAnalytics(students, payments, scholarships, penalties);

  return (
    <DataContext.Provider
      value={{
        students,
        feeStructures,
        payments,
        scholarships,
        penalties,
        notifications,
        adminProfile,
        analytics,
        recordPayment,
        addStudent,
        updateStudent,
        toggleStudentStatus,
        deleteStudent,
        addFeeStructure,
        updateFeeStructure,
        applyScholarship,
        updateScholarshipStatus,
        applyPenalty,
        waivePenalty,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
