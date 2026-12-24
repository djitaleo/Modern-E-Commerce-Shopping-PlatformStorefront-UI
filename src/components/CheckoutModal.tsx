import React, { useEffect, useState } from 'react';
import {
  X,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
  Smartphone,
  Globe,
  FileText,
  Bell,
  RotateCcw,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { Invoice, NotificationMessage } from '../types';
import { extractCardLast4 } from '../utils/billing';
import { InvoiceModal } from './InvoiceModal';

export const CheckoutModal: React.FC = () => {
  const { user, cart, refreshCart, isCheckoutOpen, setIsCheckoutOpen, setActiveTab, showToast } = useShop();
  const [step, setStep] = useState<'address' | 'payment' | 'success' | 'failed'>('address');

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    addressLine1: '123 Market Street',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94105',
    country: 'United States',
    phone: '+1 (555) 019-2834'
  });

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mobile_money' | 'paypal' | 'bank'>('card');
  const [cardDetails, setCardDetails] = useState({
    number: '4242 4242 4242 4242',
    expiry: '12/28',
    cvc: '123'
  });
  const [mobilePhone, setMobilePhone] = useState('+1 (555) 019-2834');
  const [simulateOutcome, setSimulateOutcome] = useState<'success' | 'insufficient_funds'>('success');

  const [orderId, setOrderId] = useState<number | null>(null);
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(null);
  const [sellerMessages, setSellerMessages] = useState<NotificationMessage[]>([]);
  const [failureReason, setFailureReason] = useState<string>('Insufficient funds');
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isCheckoutOpen) {
      setStep('address');
      setAddress(prev => ({ ...prev, fullName: prev.fullName || user?.name || '' }));
      setGeneratedInvoice(null);
      setSellerMessages([]);
      setOrderId(null);
      setInvoiceModalOpen(false);
    }
  }, [isCheckoutOpen, user]);

  if (!isCheckoutOpen) return null;

  const items = cart?.CartItems || [];
  const subtotal = items.reduce((sum, item) => sum + (item.Product?.price || 0) * item.quantity, 0);
  const shipping = subtotal >= 50 || subtotal === 0 ? 0 : 5.00;
  const total = subtotal + shipping;

  const handleClose = () => {
    setInvoiceModalOpen(false);
    setIsCheckoutOpen(false);
  };

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (items.length === 0) {
      showToast('Your cart is empty');
      return;
    }

    setLoading(true);
    try {
      // Only send last 4 digits of card — never transmit or store raw card number or CVC
      const cardLast4 = paymentMethod === 'card' ? extractCardLast4(cardDetails.number) : '';
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          buyerName: address.fullName.trim() || user.name,
          paymentMethod,
          cardLast4,
          simulateOutcome,
          shippingAddress: `${address.addressLine1}, ${address.city}, ${address.state} ${address.postalCode}`,
          items: items.map(i => ({ productId: i.productId, quantity: i.quantity }))
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setOrderId(data.orderId);
        setGeneratedInvoice(data.invoice || null);
        setSellerMessages(data.sellerMessages || []);
        setStep('success');
        await refreshCart();
        showToast(`Payment successful! Invoice ${data.invoice?.invoiceNumber || ''} generated and seller notified.`);
      } else if (res.status === 402 || data.failureReason) {
        setOrderId(data.orderId || null);
        setGeneratedInvoice(data.invoice || null);
        setSellerMessages(data.sellerMessages || []);
        setFailureReason(data.failureReason || 'Insufficient funds');
        setStep('failed');
        showToast(`Payment failed: ${data.failureReason || 'Insufficient funds'}. Seller notified.`);
      } else {
        throw new Error(data.error || 'Checkout failed');
      }
    } catch (err: any) {
      showToast(err.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
      >
        <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative my-auto">
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
            <div>
              <h2 id="checkout-modal-title" className="text-xl font-bold text-[#111827]">Secure Checkout</h2>
              <p className="text-xs text-[#6B7280]">Automatic invoice &amp; seller notification on every transaction</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close checkout"
              className="p-2 rounded-full hover:bg-gray-200 text-[#111827] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-8">
            {step === 'address' && (
              <form onSubmit={e => { e.preventDefault(); setStep('payment'); }} className="space-y-6">
                <h3 className="text-base font-bold text-[#111827] flex items-center gap-2">
                  1. Shipping Address
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="checkout-full-name" className="block text-xs font-semibold text-[#6B7280] mb-1">Full Name</label>
                    <input
                      id="checkout-full-name"
                      type="text"
                      required
                      value={address.fullName}
                      onChange={e => setAddress({ ...address, fullName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#6B7280] mb-1">Phone Number</label>
                    <input
                      id="checkout-phone"
                      type="text"
                      required
                      value={address.phone}
                      onChange={e => setAddress({ ...address, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-[#2563EB]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-street" className="block text-xs font-semibold text-[#6B7280] mb-1">Street Address</label>
                    <input
                      id="checkout-street"
                      type="text"
                      required
                      value={address.addressLine1}
                      onChange={e => setAddress({ ...address, addressLine1: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-city" className="block text-xs font-semibold text-[#6B7280] mb-1">City</label>
                    <input
                      id="checkout-city"
                      type="text"
                      required
                      value={address.city}
                      onChange={e => setAddress({ ...address, city: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-state" className="block text-xs font-semibold text-[#6B7280] mb-1">State / Province</label>
                    <input
                      id="checkout-state"
                      type="text"
                      required
                      value={address.state}
                      onChange={e => setAddress({ ...address, state: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-[#2563EB]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold transition-all shadow-md cursor-pointer"
                >
                  Continue to Payment
                </button>
              </form>
            )}

            {step === 'payment' && (
              <form onSubmit={handleCompleteOrder} className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#111827]">2. Payment Method</h3>
                  <button
                    type="button"
                    onClick={() => setStep('address')}
                    className="text-xs text-[#2563EB] font-semibold hover:underline cursor-pointer"
                  >
                    &larr; Back to Address
                  </button>
                </div>

                {/* Payment Provider Selection */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'card', label: 'Credit Card', icon: CreditCard },
                    { id: 'mobile_money', label: 'Mobile Money', icon: Smartphone },
                    { id: 'paypal', label: 'PayPal', icon: Globe },
                    { id: 'bank', label: 'Bank Transfer', icon: ShieldCheck },
                  ].map(p => {
                    const Icon = p.icon;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPaymentMethod(p.id as any)}
                        className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                          paymentMethod === p.id
                            ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] font-semibold'
                            : 'border-gray-200 text-[#6B7280] hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs">{p.label}</span>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'card' && (
                  <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
                    <div>
                      <label htmlFor="card-number" className="block text-xs font-semibold text-[#6B7280] mb-1">
                        Card Number <span className="font-normal">(only last 4 digits are stored)</span>
                      </label>
                      <input
                        id="card-number"
                        type="text"
                        placeholder="4242 4242 4242 4242"
                        value={cardDetails.number}
                        onChange={e => setCardDetails({ ...cardDetails, number: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm"
                      />
                      <p className="text-[11px] text-[#6B7280] mt-1">
                        Tip: Use card ending in <strong>0002</strong> or choose &quot;Insufficient Funds&quot; below to test a declined transaction.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="card-expiry" className="block text-xs font-semibold text-[#6B7280] mb-1">Expiration Date</label>
                        <input
                          id="card-expiry"
                          type="text"
                          placeholder="MM/YY"
                          value={cardDetails.expiry}
                          onChange={e => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="card-cvc" className="block text-xs font-semibold text-[#6B7280] mb-1">CVC Code</label>
                        <input
                          id="card-cvc"
                          type="password"
                          placeholder="CVC"
                          maxLength={4}
                          value={cardDetails.cvc}
                          onChange={e => setCardDetails({ ...cardDetails, cvc: e.target.value })}
                          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'mobile_money' && (
                  <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-3">
                    <label htmlFor="momo-phone" className="block text-xs font-semibold text-[#6B7280]">Mobile Money Phone Number</label>
                    <input
                      id="momo-phone"
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={mobilePhone}
                      onChange={e => setMobilePhone(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm"
                    />
                    <p className="text-xs text-[#6B7280]">You will receive an authorization prompt on your phone.</p>
                  </div>
                )}

                {/* Transaction Outcome Option for Testing Both Flows */}
                <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 space-y-2.5">
                  <p className="text-xs font-bold text-[#111827]">Payment Result Mode</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSimulateOutcome('success')}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                        simulateOutcome === 'success'
                          ? 'bg-green-50 border-[#16A34A] text-[#15803D]'
                          : 'bg-white border-gray-200 text-[#6B7280]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" /> Approve Payment (Invoice + Seller Msg)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimulateOutcome('insufficient_funds')}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                        simulateOutcome === 'insufficient_funds'
                          ? 'bg-red-50 border-[#EF4444] text-[#B91C1C]'
                          : 'bg-white border-gray-200 text-[#6B7280]'
                      }`}
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" /> Insufficient Funds (Fail + Seller Msg)
                    </button>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="bg-gray-50 p-4 rounded-2xl flex justify-between items-center text-sm">
                  <div>
                    <p className="text-[#6B7280]">Total Amount to Pay</p>
                    <p className="text-xl font-bold text-[#111827]">${total.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[#16A34A] font-medium">
                    <Lock className="w-3.5 h-3.5" /> 256-bit Secure Encryption
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold transition-all shadow-md cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Processing Payment...' : `Pay $${total.toFixed(2)}`}
                </button>
              </form>
            )}

            {step === 'success' && (
              <div className="text-center py-4 space-y-5">
                <div className="w-16 h-16 bg-green-50 text-[#16A34A] rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-2xl font-bold text-[#111827]">Payment Successful!</h3>
                  <p className="text-sm text-[#6B7280]">
                    Order <span className="font-bold text-[#111827]">#{orderId}</span> is completed. Your invoice has been generated automatically.
                  </p>
                </div>

                {/* Automatic Invoice Summary Card */}
                {generatedInvoice && (
                  <div className="text-left bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#111827]">
                        <FileText className="w-4 h-4 text-[#2563EB]" />
                        <span>Invoice {generatedInvoice.invoiceNumber}</span>
                      </div>
                      <span className="px-2 py-0.5 bg-green-100 text-[#16A34A] text-[10px] font-bold rounded-full uppercase">
                        PAID
                      </span>
                    </div>
                    <div className="text-xs text-[#6B7280] flex justify-between">
                      <span>Billed to: <strong className="text-[#111827]">{generatedInvoice.buyerName}</strong></span>
                      <span>Total: <strong className="text-[#111827]">${Number(generatedInvoice.total).toFixed(2)}</strong></span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInvoiceModalOpen(true)}
                      className="w-full py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                    >
                      View / Download Invoice
                    </button>
                  </div>
                )}

                {/* Seller Notification Confirmation */}
                {sellerMessages.length > 0 && (
                  <div className="text-left bg-green-50 border border-green-200 rounded-2xl p-4 flex items-start gap-3">
                    <Bell className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <div className="text-xs text-green-900 space-y-1">
                      <p className="font-bold">Seller Notified: Payment Completed</p>
                      <p>{sellerMessages[0].body}</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      setActiveTab('invoices');
                    }}
                    className="flex-1 py-3 border border-gray-200 hover:bg-gray-50 text-[#111827] rounded-2xl text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Go to My Invoices
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 py-3 bg-[#2563EB] hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold cursor-pointer shadow-md transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}

            {step === 'failed' && (
              <div className="text-center py-4 space-y-5">
                <div className="w-16 h-16 bg-red-50 text-[#EF4444] rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <AlertCircle className="w-9 h-9" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-2xl font-bold text-[#111827]">Payment Failed</h3>
                  <p className="text-sm font-semibold text-[#EF4444]">
                    Reason: {failureReason}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    Transaction <span className="font-bold text-[#111827]">#{orderId}</span> was declined. Your cart items are still saved so you can retry payment anytime.
                  </p>
                </div>

                {/* Seller Notification Confirmation for Failed Transaction */}
                {sellerMessages.length > 0 && (
                  <div className="text-left bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
                    <Bell className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    <div className="text-xs text-red-900 space-y-1">
                      <p className="font-bold">Seller Notified: Failed Transaction ({failureReason})</p>
                      <p>{sellerMessages[0].body}</p>
                    </div>
                  </div>
                )}

                {generatedInvoice && (
                  <button
                    type="button"
                    onClick={() => setInvoiceModalOpen(true)}
                    className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-[#111827] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <FileText className="w-4 h-4 text-[#EF4444]" />
                    View Failed Attempt Receipt ({generatedInvoice.invoiceNumber})
                  </button>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSimulateOutcome('success');
                      setStep('payment');
                    }}
                    className="flex-1 py-3 bg-[#2563EB] hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" /> Retry Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      setActiveTab('transactions');
                    }}
                    className="flex-1 py-3 border border-gray-200 hover:bg-gray-50 text-[#111827] rounded-2xl text-sm font-semibold cursor-pointer transition-colors"
                  >
                    View Transactions
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <InvoiceModal
        invoice={invoiceModalOpen ? generatedInvoice : null}
        onClose={() => setInvoiceModalOpen(false)}
      />
    </>
  );
};
