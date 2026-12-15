import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { useToast } from '../../context/ToastContext';
import { apiClient, getAuthToken } from '../../services/apiClient';

export const PaymentCheckoutPage = () => {
  const { currentUser } = useAuth();
  const { students, recordPayment, notifyPaymentSuccess } = useData();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const student = students.find(s => s.id === (currentUser?.id || 'STU1001')) || students[0];

  const pendingAmount = student.pendingAmount || 0;

  // Form states
  const [payOption, setPayOption] = useState('full'); // 'full' | 'custom'
  const [customAmount, setCustomAmount] = useState(pendingAmount > 0 ? pendingAmount : 10000);
  const [paymentMethod] = useState('RAZORPAY');

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Live Backend Razorpay state
  const [liveInvoice, setLiveInvoice] = useState(null);

  useEffect(() => {
    if (!getAuthToken()) return;
    apiClient
      .get('/student/dashboard')
      .then((res) => {
        if (res?.invoice) {
          setLiveInvoice(res.invoice);
          if (res.invoice.outstanding > 0) {
            setCustomAmount(res.invoice.outstanding);
          }
        }
      })
      .catch(() => {});
  }, []);

  const effectivePending = liveInvoice ? Number(liveInvoice.outstanding) : pendingAmount;
  const finalPayAmount = payOption === 'full' ? effectivePending : Number(customAmount);

  const handleProcessPayment = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (finalPayAmount <= 0) {
      setErrorMsg('Please specify a payment amount greater than ₹0.');
      return;
    }

    if (finalPayAmount > effectivePending && effectivePending > 0) {
      setErrorMsg(`Payment amount cannot exceed pending balance of ₹${effectivePending.toLocaleString('en-IN')}.`);
      return;
    }

    // Live Razorpay Checkout when authenticated with backend
    if (getAuthToken() && liveInvoice?.id && window.Razorpay) {
      setIsProcessing(true);
      setProcessStep('Creating authoritative Razorpay Order...');
      try {
        const orderRes = await apiClient.post('/payments/orders', {
          invoiceId: liveInvoice.id,
          amount: finalPayAmount,
        });
        const order = orderRes.order;

        const options = {
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency || 'INR',
          name: 'EduPay College Portal',
          description: `Semester Fee Settlement (${order.student?.rollNo || student.rollNo})`,
          order_id: order.orderId,
          prefill: {
            name: order.student?.name || student.name,
            email: order.student?.email || student.email,
            contact: order.student?.phone || '9999999999',
          },
          theme: { color: '#C8A646' },
          modal: {
            ondismiss: async () => {
              setIsProcessing(false);
              try {
                await apiClient.post('/payments/failed', {
                  orderId: order.orderId,
                  errorCode: 'CHECKOUT_CANCELLED',
                  errorDescription: 'Student closed Razorpay checkout.',
                  errorReason: 'user_cancelled',
                });
              } catch {
                // ignore
              }
            },
          },
          handler: async (response) => {
            setProcessStep('Verifying HMAC-SHA256 signature & committing MySQL ledger...');
            try {
              const verifyRes = await apiClient.post('/payments/verify', {
                invoiceId: liveInvoice.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                method: paymentMethod === 'UPI' ? 'UPI' : paymentMethod === 'CARD' ? 'Card' : 'Net Banking',
              });

              const txn = verifyRes.transaction;
              const completedPayment = {
                id: txn?.paymentNumber || response.razorpay_payment_id,
                studentId: student.id,
                studentName: order.student?.name || student.name,
                rollNo: order.student?.rollNo || student.rollNo,
                course: `${student.courseCode || 'CSE'} (Sem ${student.semester})`,
                amount: finalPayAmount,
                paymentMethod: paymentMethod,
                referenceNo: response.razorpay_payment_id,
                paymentDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                feeType: payOption === 'full' ? 'Full Outstanding Semester Settlement' : 'Partial Installment Payment',
                status: 'SUCCESS',
                receiptNo: txn?.paymentNumber || `RCPT-${Date.now()}`,
              };

              notifyPaymentSuccess(completedPayment);
              addToast('Payment verified cryptographically!');
              navigate('/student/payment-success', {
                state: { payment: completedPayment, student },
              });
            } catch (vErr) {
              setErrorMsg(vErr.message || 'Signature verification failed.');
              setIsProcessing(false);
            }
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', async (resp) => {
          setIsProcessing(false);
          setErrorMsg(resp.error?.description || 'Razorpay payment failed.');
          try {
            await apiClient.post('/payments/failed', {
              orderId: order.orderId,
              paymentId: resp.error?.metadata?.payment_id,
              errorCode: resp.error?.code,
              errorDescription: resp.error?.description,
              errorReason: resp.error?.reason,
            });
          } catch {
            // ignore
          }
        });
        rzp.open();
        return;
      } catch (err) {
        setErrorMsg(err.message || 'Failed to initiate Razorpay order.');
        setIsProcessing(false);
        return;
      }
    }

    setIsProcessing(true);
    setProcessStep('Verifying session & encrypting transaction token...');

    try {
      await new Promise(r => setTimeout(r, 600));
      setProcessStep('Authorizing with NPCI / University Payment Gateway...');

      await new Promise(r => setTimeout(r, 700));
      setProcessStep('Committing ACID transaction to University DBMS Ledger...');

      let methodDetails = {};
      if (paymentMethod === 'UPI') {
        methodDetails = { upiId };
      } else if (paymentMethod === 'CARD') {
        methodDetails = {
          cardLast4: '4242',
          cardBrand: 'Visa Gold'
        };
      } else {
        methodDetails = { bankName: selectedBank };
      }

      const completedPayment = await recordPayment({
        student,
        amount: finalPayAmount,
        paymentMethod,
        methodDetails,
        feeType: payOption === 'full' ? 'Full Outstanding Semester Settlement' : 'Partial Installment Payment'
      });

      // Navigate to Payment Success screen with state
      navigate('/student/payment-success', {
        state: { payment: completedPayment, student }
      });
    } catch (err) {
      setErrorMsg(err.message || 'Payment simulation error occurred.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="container-xl py-4 py-lg-5">
      <PageHeader
        title="Student Payment Gateway"
        subtitle={`Secure encrypted settlement portal for ${student.name} (${student.rollNo})`}
        breadcrumbs={[
          { label: 'Dashboard', link: '/student/dashboard' },
          { label: 'Fee Overview', link: '/student/fees' },
          { label: 'Payment Checkout' }
        ]}
      />

      {pendingAmount === 0 ? (
        <div className="card-navy text-center py-5 anim-fade-in">
          <CheckCircle2 size={54} color="#10B981" className="mx-auto mb-3" />
          <h3 className="editorial-heading" style={{ fontSize: '1.8rem' }}>
            No Outstanding Dues!
          </h3>
          <p style={{ color: '#9CA9B8', maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
            All semester fees for {student.course} have been fully cleared and verified in the database.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/student/receipts" className="btn-edupay-secondary">
              View Settled Receipts
            </Link>
            <Link to="/student/dashboard" className="btn-edupay-primary">
              Return to Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4 g-lg-5">
          {/* Left Column: Payment Configuration & Methods */}
          <div className="col-12 col-lg-7">
            <form onSubmit={handleProcessPayment} className="d-flex flex-column gap-4">
              {/* Step 1: Select Amount */}
              <div className="card-navy">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <h4 className="editorial-heading mb-0" style={{ fontSize: 'clamp(1.05rem, 4vw, 1.25rem)' }}>
                    1. Select Settlement Amount
                  </h4>
                  <span className="badge-status badge-gold" style={{ fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                    PENDING: ₹{pendingAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-12 col-sm-6">
                    <div
                      onClick={() => setPayOption('full')}
                      style={{
                        padding: '16px',
                        borderRadius: '10px',
                        background: payOption === 'full' ? 'rgba(200, 166, 70, 0.15)' : 'rgba(7, 24, 45, 0.6)',
                        border: `1.5px solid ${payOption === 'full' ? 'var(--gold-primary)' : 'rgba(200, 166, 70, 0.2)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        overflow: 'hidden',
                        minWidth: 0
                      }}
                      className="hover-lift-sm h-100"
                    >
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                        <strong style={{ color: '#FFFDF8', fontSize: '0.92rem' }}>Pay Total Dues</strong>
                        <div
                          style={{
                            width: '18px',
                            height: '18px',
                            flexShrink: 0,
                            borderRadius: '50%',
                            border: '2px solid #C8A646',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          {payOption === 'full' && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#C8A646' }} />}
                        </div>
                      </div>
                      <div style={{ fontSize: 'clamp(1.1rem, 4vw, 1.3rem)', fontWeight: '800', color: '#D8B75C', fontFamily: 'var(--font-mono)', wordBreak: 'break-word' }}>
                        ₹{pendingAmount.toLocaleString('en-IN')}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>Clears 100% of outstanding balance</div>
                    </div>
                  </div>

                  <div className="col-12 col-sm-6">
                    <div
                      onClick={() => setPayOption('custom')}
                      style={{
                        padding: '16px',
                        borderRadius: '10px',
                        background: payOption === 'custom' ? 'rgba(200, 166, 70, 0.15)' : 'rgba(7, 24, 45, 0.6)',
                        border: `1.5px solid ${payOption === 'custom' ? 'var(--gold-primary)' : 'rgba(200, 166, 70, 0.2)'}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        overflow: 'hidden',
                        minWidth: 0
                      }}
                      className="hover-lift-sm h-100"
                    >
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                        <strong style={{ color: '#FFFDF8', fontSize: '0.92rem' }}>Custom Partial</strong>
                        <div
                          style={{
                            width: '18px',
                            height: '18px',
                            flexShrink: 0,
                            borderRadius: '50%',
                            border: '2px solid #C8A646',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          {payOption === 'custom' && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#C8A646' }} />}
                        </div>
                      </div>
                      <div style={{ fontSize: 'clamp(1.05rem, 3.8vw, 1.3rem)', fontWeight: '800', color: '#FFFDF8', fontFamily: 'var(--font-mono)', wordBreak: 'break-word' }}>
                        Installment
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#9CA9B8' }}>Flexible installment amount</div>
                    </div>
                  </div>
                </div>

                {payOption === 'custom' && (
                  <div className="mt-3 anim-fade-in">
                    <label className="form-edupay-label">Enter Installment Amount (₹)</label>
                    <input
                      type="number"
                      min={1000}
                      max={pendingAmount}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      className="form-edupay-input"
                      placeholder="e.g. 15000"
                    />
                    <div style={{ fontSize: '0.76rem', color: '#9CA9B8', marginTop: '4px' }}>
                      Max payable right now: ₹{pendingAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Razorpay Secure Checkout */}
              <div className="card-navy">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <h4 className="editorial-heading mb-0 d-flex align-items-center gap-2" style={{ fontSize: 'clamp(1.05rem, 4vw, 1.25rem)' }}>
                    <CreditCard size={18} color="#D8B75C" />
                    <span>2. Razorpay Secure Checkout</span>
                  </h4>
                  <span className="badge-status badge-status-paid" style={{ fontSize: '0.65rem' }}>
                    CARDS • UPI • NET BANKING • WALLETS
                  </span>
                </div>

                <div className="p-3 rounded" style={{ background: 'rgba(7, 24, 45, 0.7)', border: '1px solid rgba(200, 166, 70, 0.2)' }}>
                  <p style={{ fontSize: '0.84rem', color: '#CBD5E1', marginBottom: '10px', lineHeight: 1.55 }}>
                    Click <strong>Pay via Razorpay</strong> below to choose your Card, UPI app, Net Banking, or Wallet securely inside Razorpay’s encrypted checkout.
                  </p>
                  <div style={{ fontSize: '0.76rem', color: '#CBD5E1', background: 'rgba(10, 10, 10, 0.55)', padding: '8px 10px', borderRadius: '6px', border: '1px solid rgba(200, 166, 70, 0.15)' }}>
                    Test Mode: Domestic Visa <code style={{ color: '#D8B75C' }}>4100 2800 0000 1007</code> • RuPay <code style={{ color: '#D8B75C' }}>6527 6589 0000 1005</code> • UPI <code style={{ color: '#D8B75C' }}>success@razorpay</code>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded d-flex align-items-center gap-2" style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #EF4444', color: '#FCA5A5' }}>
                  <AlertCircle size={18} />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isProcessing || finalPayAmount <= 0}
                className="btn-edupay-primary py-3"
                style={{ fontSize: '1.05rem' }}
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={20} className="anim-spin-slow" />
                    <span>{processStep || 'Processing Transaction...'}</span>
                  </>
                ) : (
                  <>
                    <Lock size={18} />
                    <span>Pay ₹{finalPayAmount.toLocaleString('en-IN')} via Razorpay</span>
                  </>
                )}
              </button>

              <div className="text-center" style={{ fontSize: '0.76rem', color: '#9CA9B8' }}>
                <ShieldCheck size={14} color="#D8B75C" className="me-1 inline" />
                Secured by Razorpay Checkout • Issues instant verified PDF receipt
              </div>
            </form>
          </div>

          {/* Right Column: Order & Ledger Summary Card */}
          <div className="col-12 col-lg-5">
            <div className="card-almond position-sticky" style={{ top: '100px' }}>
              <div className="d-flex align-items-center justify-content-between pb-3 border-bottom" style={{ borderColor: 'rgba(21, 21, 21, 0.15)' }}>
                <div>
                  <h4 style={{ fontFamily: 'var(--font-serif)', color: '#151515', fontWeight: '700', margin: 0, fontSize: '1.3rem' }}>
                    Payment Summary
                  </h4>
                  <div style={{ fontSize: '0.78rem', color: '#4A5B6E' }}>University Fee Invoice</div>
                </div>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: '#151515',
                    color: '#D8B75C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700'
                  }}
                >
                  E
                </div>
              </div>

              {/* Student Details */}
              <div className="py-3 border-bottom" style={{ borderColor: 'rgba(21, 21, 21, 0.12)', fontSize: '0.88rem' }}>
                <div className="d-flex justify-content-between mb-1">
                  <span style={{ color: '#6B7C93' }}>Student:</span>
                  <strong style={{ color: '#151515' }}>{student.name}</strong>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span style={{ color: '#6B7C93' }}>Roll Number:</span>
                  <strong style={{ color: '#151515', fontFamily: 'var(--font-mono)' }}>{student.rollNo}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span style={{ color: '#6B7C93' }}>Program / Sem:</span>
                  <strong style={{ color: '#151515' }}>{student.courseCode} Sem {student.semester}</strong>
                </div>
              </div>

              {/* Financial Computation Breakdown */}
              <div className="py-3 border-bottom d-flex flex-column gap-2" style={{ borderColor: 'rgba(21, 21, 21, 0.12)', fontSize: '0.88rem' }}>
                <div className="d-flex justify-content-between">
                  <span style={{ color: '#4A5B6E' }}>Gross Assigned Fee</span>
                  <span style={{ color: '#151515', fontWeight: '600' }}>₹{Number(student.totalFee).toLocaleString('en-IN')}</span>
                </div>

                <div className="d-flex justify-content-between">
                  <span style={{ color: '#059669' }}>(-) Scholarship Benefit</span>
                  <span style={{ color: '#059669', fontWeight: '600' }}>- ₹{Number(student.scholarshipAmount).toLocaleString('en-IN')}</span>
                </div>

                {student.penaltyAmount > 0 && (
                  <div className="d-flex justify-content-between">
                    <span style={{ color: '#DC2626' }}>(+) Late Surcharge</span>
                    <span style={{ color: '#DC2626', fontWeight: '600' }}>+ ₹{Number(student.penaltyAmount).toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="d-flex justify-content-between">
                  <span style={{ color: '#4A5B6E' }}>Previously Settled</span>
                  <span style={{ color: '#151515', fontWeight: '600' }}>- ₹{Number(student.paidAmount).toLocaleString('en-IN')}</span>
                </div>

                <div className="d-flex justify-content-between pt-2 border-top" style={{ borderColor: 'rgba(21, 21, 21, 0.12)' }}>
                  <span style={{ color: '#151515', fontWeight: '700' }}>Total Pending Balance</span>
                  <span style={{ color: '#151515', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>₹{pendingAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Amount to be charged */}
              <div className="pt-3">
                <div className="p-3 rounded mb-3" style={{ background: '#151515', color: '#FFFDF8' }}>
                  <div style={{ fontSize: '0.76rem', color: '#D8B75C', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Amount Being Charged Now
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: '800', fontFamily: 'var(--font-mono)', color: '#FFFDF8', marginTop: '2px' }}>
                    ₹{finalPayAmount.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#9CA9B8', marginTop: '2px' }}>
                    Mode: {paymentMethod} • No additional gateway fees
                  </div>
                </div>

                <div style={{ fontSize: '0.75rem', color: '#6B7C93', lineHeight: 1.4 }}>
                  By clicking confirm, the transaction is processed through your university's integrated payment clearing engine and an authorized digital receipt is generated instantly.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
