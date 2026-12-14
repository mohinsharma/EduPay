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
import { useAuth } from './AuthContext';
import { apiClient, getAuthToken } from '../services/apiClient';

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
  const { currentUser, isAuthenticated } = useAuth();

  // Hydrate from live MySQL backend when authenticated with JWT
  useEffect(() => {
    const token = getAuthToken();
    if (!token || !isAuthenticated || !currentUser) return;

    const hydrateFromBackend = async () => {
      try {
        if (currentUser.role === 'admin') {
          const [stuRes, feeRes, payRes, schRes, penRes] = await Promise.all([
            apiClient.get('/admin/students?limit=100'),
            apiClient.get('/admin/fee-structures'),
            apiClient.get('/admin/payments?limit=100'),
            apiClient.get('/admin/scholarships'),
            apiClient.get('/admin/penalties'),
          ]);

          if (stuRes?.students?.length) {
            const deptToCode = (dept = '') => {
              const d = String(dept).toLowerCase();
              if (d.includes('computer') || d.includes('cse')) return 'CSE';
              if (d.includes('electron') || d.includes('ece')) return 'ECE';
              if (d.includes('mechan') || d.includes('mech')) return 'ME';
              if (d.includes('information') || d.includes(' it')) return 'IT';
              if (d.includes('civil')) return 'CE';
              return String(dept).split(' ')[0]?.toUpperCase() || 'CSE';
            };
            setStudents(
              stuRes.students.map((s, idx) => ({
                id: idx === 0 ? 'STU1001' : s.id,
                backendId: s.dbId,
                rollNo: s.rollNo,
                name: s.name,
                email: s.email,
                phone: s.phone || '+91 98765 43210',
                course: s.department,
                courseCode: deptToCode(s.department),
                semester: parseInt(String(s.semester), 10) || 6,
                section: s.section || 'A',
                academicYear: s.academicYear || '2024-25',
                totalFee: Number(s.netPayable || 0) + Number(s.fees?.scholarshipDiscount || 0),
                payableAmount: Number(s.netPayable || 0),
                paidAmount: Number(s.paidAmount || 0),
                pendingAmount: Number(s.pendingAmount || 0),
                scholarshipAmount: Number(s.fees?.scholarshipDiscount || 0),
                penaltyAmount: Number(s.fees?.penalty || 0),
                dueDate: s.dueDate || '2026-10-15',
                nextDueDate: s.dueDate || '2026-10-15',
                status: s.status || 'Active',
                isActive: (s.status || 'Active') === 'Active',
                feeStatus: s.pendingAmount <= 0 ? 'PAID' : s.paidAmount > 0 ? 'PARTIAL' : 'PENDING',
                paymentStatus: s.pendingAmount <= 0 ? 'PAID' : s.paidAmount > 0 ? 'PARTIAL' : 'PENDING',
                address: s.address || 'University Campus',
                avatar: s.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
                feeBreakdown: {
                  tuition: Number(s.fees?.tuition || 0),
                  hostel: Number(s.fees?.hostel || 0),
                  library: Number(s.fees?.library || 0),
                  exam: Number(s.fees?.exam || 0),
                  lab: Number(s.fees?.technology || 0),
                  sports: Number(s.fees?.sports || 0),
                },
              }))
            );
          }

          if (feeRes?.feeStructures?.length) {
            setFeeStructures(
              feeRes.feeStructures.map((f) => {
                const tuition = Number(f.tuitionFee || 0);
                const hostel = Number(f.hostelFee || 0);
                const library = Number(f.libraryFee || 0);
                const exam = Number(f.examFee || 0);
                const other = Number(f.technologyFee || 0) + Number(f.sportsFee || 0) + Number(f.otherFee || 0);
                const total = Number(f.totalStandardFee || tuition + hostel + library + exam + other);
                return {
                  id: `FEE-${f.id}`,
                  course: f.courseName,
                  courseCode: f.courseCode,
                  semester: parseInt(String(f.semester), 10) || 6,
                  academicYear: f.academicYear,
                  tuition,
                  hostel,
                  library,
                  exam,
                  other,
                  total,
                  tuitionFee: tuition,
                  hostelFee: hostel,
                  libraryFee: library,
                  examFee: exam,
                  labFee: Number(f.technologyFee || 0),
                  sportsFee: Number(f.sportsFee || 0),
                  totalFee: total,
                  dueDate: f.dueDate,
                };
              })
            );
          }

          if (payRes?.transactions) {
            setPayments(
              payRes.transactions.map((t) => ({
                id: t.id,
                studentId: 'STU1001',
                studentName: t.studentName,
                rollNo: t.rollNo,
                course: t.department,
                amount: Number(t.amount || 0),
                paymentMethod: t.method,
                referenceNo: t.reference,
                paymentDate: t.date,
                feeType: 'Semester Fee Settlement',
                status: 'SUCCESS',
                receiptNo: t.id,
              }))
            );
          }

          if (schRes?.scholarships) {
            setScholarships(
              schRes.scholarships.map((s) => ({
                id: s.dbId || s.id,
                studentId: 'STU1001',
                studentName: s.studentName,
                rollNo: s.rollNo,
                scholarshipName: s.name,
                amount: Number(s.appliedAmount || 0),
                approvedAmount: Number(s.approvedAmount || 0),
                gpa: s.gpa,
                appliedDate: s.dateApplied,
                status: String(s.status || 'PENDING').toUpperCase(),
                remarks: s.remarks,
              }))
            );
          }

          if (penRes?.penalties) {
            setPenalties(
              penRes.penalties.map((p) => ({
                id: p.dbId || p.id,
                studentId: p.studentId,
                studentName: p.studentName,
                rollNo: p.rollNo,
                reason: p.reason,
                amount: Number(p.amount || 0),
                date: p.date,
                status: String(p.status || 'ACTIVE').toUpperCase(),
              }))
            );
          }
        } else if (currentUser.role === 'student') {
          const [dashRes, payRes, schRes] = await Promise.all([
            apiClient.get('/student/dashboard'),
            apiClient.get('/student/payments'),
            apiClient.get('/student/scholarships'),
          ]);

          if (dashRes?.student && dashRes?.invoice) {
            const stu = dashRes.student;
            const inv = dashRes.invoice;
            const metrics = dashRes.metrics || {};
            setStudents((prev) => {
              const mapped = {
                id: 'STU1001',
                backendId: stu.dbId || stu.id,
                rollNo: stu.rollNo,
                name: stu.name,
                email: stu.email,
                phone: stu.phone || '+91 98765 43210',
                course: stu.department,
                courseCode: 'CSE',
                semester: parseInt(String(stu.semester), 10) || 6,
                section: stu.section || 'A',
                academicYear: stu.academicYear || '2024-25',
                totalFee: Number(inv.gross_amount || metrics.totalFees || 0),
                payableAmount: Number(inv.net_payable || metrics.totalFees || 0),
                paidAmount: Number(inv.paid_amount || metrics.paidAmount || 0),
                pendingAmount: Number(inv.outstanding ?? metrics.pendingAmount ?? 0),
                scholarshipAmount: Number(inv.scholarship_discount || metrics.scholarshipDiscount || 0),
                penaltyAmount: Number(inv.penalty_amount || metrics.penaltyAmount || 0),
                dueDate: inv.due_date || metrics.dueDate || '2026-10-15',
                nextDueDate: inv.due_date || metrics.dueDate || '2026-10-15',
                status: 'Active',
                isActive: true,
                feeStatus: Number(inv.outstanding ?? 0) <= 0 ? 'PAID' : Number(inv.paid_amount || 0) > 0 ? 'PARTIAL' : 'PENDING',
                paymentStatus: Number(inv.outstanding ?? 0) <= 0 ? 'PAID' : Number(inv.paid_amount || 0) > 0 ? 'PARTIAL' : 'PENDING',
                address: stu.address || 'University Campus',
                avatar: stu.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
                feeBreakdown: {
                  tuition: Number(inv.tuition_fee || 0),
                  hostel: Number(inv.hostel_fee || 0),
                  library: Number(inv.library_fee || 0),
                  exam: Number(inv.exam_fee || 0),
                  lab: Number(inv.technology_fee || 0),
                  sports: Number(inv.sports_fee || 0),
                },
              };
              const rest = prev.filter((x) => x.id !== 'STU1001');
              return [mapped, ...rest];
            });
          }

          if (payRes?.payments) {
            setPayments(
              payRes.payments.map((p) => ({
                id: p.id,
                studentId: 'STU1001',
                studentName: currentUser.name,
                rollNo: currentUser.rollNo,
                course: currentUser.course,
                amount: Number(p.amount || 0),
                paymentMethod: p.method,
                referenceNo: p.reference,
                paymentDate: p.date,
                feeType: 'Semester Fee Settlement',
                status: 'SUCCESS',
                receiptNo: p.id,
              }))
            );
          }

          if (schRes?.scholarships) {
            setScholarships(
              schRes.scholarships.map((s) => ({
                id: s.dbId || s.id,
                studentId: 'STU1001',
                studentName: currentUser.name,
                rollNo: currentUser.rollNo,
                scholarshipName: s.name,
                amount: Number(s.appliedAmount || 0),
                approvedAmount: Number(s.approvedAmount || 0),
                gpa: s.gpa,
                appliedDate: s.dateApplied,
                status: String(s.status || 'PENDING').toUpperCase(),
                remarks: s.remarks,
              }))
            );
          }

          const dbNotifs = (dashRes?.notifications || []).map((n) => {
            const text = `${n.title || ''} ${n.message || ''}`.toLowerCase();
            const type = text.includes('paid') || text.includes('approved') || text.includes('receipt')
              ? 'SUCCESS'
              : text.includes('due') || text.includes('pending') || text.includes('fine') || text.includes('overdue')
              ? 'ALERT'
              : 'INFO';
            return {
              id: n.id,
              title: n.title,
              message: n.message,
              date: n.date,
              isRead: Boolean(n.read),
              type,
              target: 'ALL',
              studentId: 'STU1001',
            };
          });

          const inv = dashRes?.invoice || {};
          const metrics = dashRes?.metrics || {};
          const pendingAmt = Number(inv.outstanding ?? metrics.pendingAmount ?? 0);
          const paidAmt = Number(inv.paid_amount ?? metrics.paidAmount ?? 0);
          const penaltyAmt = Number(inv.penalty_amount ?? metrics.penaltyAmount ?? 0);
          const dueStr = inv.due_date || metrics.dueDate || '2026-10-15';
          const liveLedgerNotifs = [];

          if (pendingAmt <= 0) {
            liveLedgerNotifs.push({
              id: 'LIVE-PAID-STATUS',
              title: 'Semester Fees Fully Paid',
              message: `All academic dues (₹${paidAmt.toLocaleString('en-IN')}) have been settled and verified in the ledger.`,
              date: new Date().toISOString().slice(0, 10),
              isRead: false,
              type: 'SUCCESS',
              target: 'ALL',
              studentId: 'STU1001',
            });
          } else {
            liveLedgerNotifs.push({
              id: 'LIVE-PENDING-STATUS',
              title: `Pending Fee Balance: ₹${pendingAmt.toLocaleString('en-IN')}`,
              message: `You have ₹${pendingAmt.toLocaleString('en-IN')} remaining for this semester. Settle anytime via UPI QR, Card, or Net Banking.`,
              date: new Date().toISOString().slice(0, 10),
              isRead: false,
              type: 'ALERT',
              target: 'ALL',
              studentId: 'STU1001',
            });
            liveLedgerNotifs.push({
              id: 'LIVE-DUE-DATE',
              title: `Fee Due Date Reminder: ${dueStr}`,
              message: `Your semester payment deadline is ${dueStr}. Clear pending dues before the due date to avoid late surcharges.`,
              date: dueStr,
              isRead: false,
              type: 'ALERT',
              target: 'ALL',
              studentId: 'STU1001',
            });
          }

          if (paidAmt > 0 && pendingAmt > 0) {
            liveLedgerNotifs.push({
              id: 'LIVE-PARTIAL-PAID',
              title: `Paid Amount Confirmed: ₹${paidAmt.toLocaleString('en-IN')}`,
              message: `₹${paidAmt.toLocaleString('en-IN')} has been credited toward your semester fee invoice.`,
              date: new Date().toISOString().slice(0, 10),
              isRead: true,
              type: 'SUCCESS',
              target: 'ALL',
              studentId: 'STU1001',
            });
          }

          if (penaltyAmt > 0) {
            liveLedgerNotifs.push({
              id: 'LIVE-PENALTY-ALERT',
              title: `Active Late / Fine Charge: ₹${penaltyAmt.toLocaleString('en-IN')}`,
              message: `A surcharge of ₹${penaltyAmt.toLocaleString('en-IN')} is included in your current payable total.`,
              date: new Date().toISOString().slice(0, 10),
              isRead: false,
              type: 'ALERT',
              target: 'ALL',
              studentId: 'STU1001',
            });
          }

          setNotifications([...liveLedgerNotifs, ...dbNotifs]);
        }
      } catch (err) {
        console.warn('Backend hydration skipped:', err.message);
      }
    };

    hydrateFromBackend();
  }, [currentUser, isAuthenticated]);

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
    if (getAuthToken() && currentUser?.role === 'admin') {
      try {
        await apiClient.post('/admin/students', {
          name: studentData.name,
          rollNo: studentData.rollNo,
          email: studentData.email,
          department: studentData.course || 'Computer Science & Engineering',
          semester: studentData.semester ? `${studentData.semester}th Semester` : '6th Semester',
        });
      } catch (err) {
        addToast(err.message || 'Backend enrollment warning', 'warning');
      }
    }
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
    if (getAuthToken() && currentUser?.role === 'student') {
      try {
        await apiClient.post('/student/scholarships', {
          name: data.scholarshipName,
          appliedAmount: Number(data.amount),
          gpa: data.gpa || '9.0',
        });
      } catch (err) {
        addToast(err.message || 'Backend scholarship error', 'warning');
      }
    }
    const updated = await scholarshipService.applyScholarship(scholarships, data);
    setScholarships(updated);
    addToast('Scholarship application submitted for review.');
  };

  const updateScholarshipStatus = async (scholarshipId, newStatus) => {
    if (getAuthToken() && currentUser?.role === 'admin') {
      try {
        const target = scholarships.find((s) => s.id === scholarshipId);
        await apiClient.patch(`/admin/scholarships/${scholarshipId}`, {
          action: newStatus === 'APPROVED' ? 'approve' : 'reject',
          approvedAmount: newStatus === 'APPROVED' ? Number(target?.amount || 0) : 0,
          remarks: newStatus === 'APPROVED' ? 'Approved by Dean of Finance' : 'Did not meet criteria',
        });
      } catch (err) {
        addToast(err.message || 'Backend review warning', 'warning');
      }
    }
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
    if (getAuthToken() && currentUser?.role === 'admin') {
      try {
        await apiClient.post('/admin/penalties', {
          studentId: data.student.rollNo || data.student.id,
          amount: Number(data.amount),
          reason: data.reason,
        });
      } catch (err) {
        addToast(err.message || 'Backend penalty warning', 'warning');
      }
    }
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
    if (getAuthToken() && currentUser?.role === 'admin') {
      try {
        await apiClient.del(`/admin/penalties/${penaltyId}`);
      } catch (err) {
        addToast(err.message || 'Backend waive warning', 'warning');
      }
    }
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
    if (getAuthToken() && currentUser?.role === 'student') {
      apiClient.patch(`/student/notifications/${id}/read`, {}).catch(() => {});
    }
    setNotifications(prev => notificationService.markAsRead(prev, id));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => notificationService.markAllAsRead(prev));
  };

  const notifyPaymentSuccess = (payment) => {
    const newNotif = {
      title: `Payment Paid & Verified: ₹${Number(payment.amount || 0).toLocaleString('en-IN')}`,
      message: `Receipt ${payment.receiptNo || payment.id} confirmed via ${payment.paymentMethod || 'Razorpay'}.`,
      type: 'SUCCESS',
      target: 'ALL',
      studentId: 'STU1001',
    };
    setNotifications(prev => notificationService.addNotification(prev, newNotif));
  };

  // Reset demo data (restores live MySQL balance & reloads cleanly)
  const resetDemoData = async () => {
    if (getAuthToken() && currentUser?.role === 'student') {
      try {
        await apiClient.post('/student/reset-demo', {});
      } catch (err) {
        console.warn('Backend demo reset skipped:', err.message);
      }
    }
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
    addToast('Demo database restored! Reloading...');
    setTimeout(() => {
      window.location.reload();
    }, 350);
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
        notifyPaymentSuccess,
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
