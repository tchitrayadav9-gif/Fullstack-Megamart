import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { clearCart, saveShippingAddress } from '../redux/slices/cartSlice';
import { orderRequest, orderCreateSuccess, orderFail, resetOrderState } from '../redux/slices/orderSlice';
import api from '../services/api';
import { MapPin, CreditCard, ShoppingCart, ArrowRight, ShieldCheck } from 'lucide-react';

interface CheckoutProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Checkout: React.FC<CheckoutProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice, discountValue } =
    useSelector((state: RootState) => state.cart);
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const { loading } = useSelector((state: RootState) => state.orders);

  // Steps: 'address' -> 'payment' -> 'place-order' -> 'payment-sandbox'
  const [step, setStep] = useState<'address' | 'payment' | 'place-order' | 'payment-sandbox'>('address');

  // Address form fields
  const [street, setStreet] = useState(userInfo?.addresses[0]?.street || '');
  const [city, setCity] = useState(userInfo?.addresses[0]?.city || '');
  const [state, setState] = useState(userInfo?.addresses[0]?.state || '');
  const [zip, setZip] = useState(userInfo?.addresses[0]?.zip || '');
  const [country, setCountry] = useState(userInfo?.addresses[0]?.country || '');

  // Payment choice
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'razorpay' | 'cod'>('stripe');

  // Created Order ID (from backend)
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  // Mock Card Form Fields
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!street || !city || !state || !zip || !country) {
      onShowToast('Please fill in all address fields', 'info');
      return;
    }
    dispatch(saveShippingAddress({ street, city, state, zip, country }));
    setStep('payment');
  };

  const handlePaymentSelect = () => {
    setStep('place-order');
  };

  const handlePlaceOrder = async () => {
    dispatch(orderRequest());
    try {
      const orderItems = cartItems.map((item) => ({
        product: item.product,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image
      }));

      const shippingAddress = { street, city, state, zip, country };

      const { data } = await api.post('/api/orders', {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice
      });

      dispatch(orderCreateSuccess(data));
      setCreatedOrderId(data._id);

      if (paymentMethod === 'cod') {
        dispatch(clearCart());
        onShowToast('Order placed successfully (Cash on Delivery)!', 'success');
        navigate(`/profile`);
      } else {
        setStep('payment-sandbox');
      }
    } catch (err: any) {
      dispatch(orderFail(err.response?.data?.message || err.message));
      onShowToast('Failed to place order', 'info');
    }
  };

  const handleConfirmMockPayment = async () => {
    if (!createdOrderId) return;
    dispatch(orderRequest());
    try {
      // Simulate verifying response from payment gateway
      const paymentResponse = await api.post('/api/payments/verify', {
        paymentId: `txn_mock_${Math.random().toString(36).substring(2, 9)}`,
        orderId: createdOrderId
      });

      // Call payment status update on backend
      await api.put(`/api/orders/${createdOrderId}/pay`, {
        id: paymentResponse.data.transactionId,
        status: 'SUCCESS',
        email_address: userInfo?.email
      });

      dispatch(clearCart());
      onShowToast('Payment verification succeeded! Order Paid.', 'success');
      dispatch(resetOrderState());
      navigate(`/profile`);
    } catch (err: any) {
      dispatch(orderFail(err.response?.data?.message || err.message));
      onShowToast('Payment capture failed', 'info');
    }
  };

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* 1. Stepper Breadcrumbs */}
      <div className="flex justify-center items-center gap-2 text-xs font-semibold">
        <span className={step === 'address' ? 'text-violet-500 font-extrabold' : 'text-zinc-500'}>Address</span>
        <ArrowRight className="w-3.5 h-3.5 text-zinc-650" />
        <span className={step === 'payment' ? 'text-violet-500 font-extrabold' : 'text-zinc-500'}>Payment Method</span>
        <ArrowRight className="w-3.5 h-3.5 text-zinc-650" />
        <span className={step === 'place-order' ? 'text-violet-500 font-extrabold' : 'text-zinc-500'}>Place Order</span>
        {paymentMethod !== 'cod' && (
          <>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-650" />
            <span className={step === 'payment-sandbox' ? 'text-violet-500 font-bold' : 'text-zinc-500'}>Sandbox Verify</span>
          </>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Interactive Form Screens */}
        <div className="flex-1">
          {step === 'address' && (
            <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <h2 className="font-bold text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5 text-violet-500" /> Shipping Address
              </h2>
              <form onSubmit={handleSaveAddress} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="text-zinc-400">Street Address</label>
                  <input
                    type="text"
                    placeholder="123 Main St"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    required
                    className={`w-full px-3 py-2 rounded-lg border outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-zinc-400">City</label>
                    <input
                      type="text"
                      placeholder="Sunnyvale"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      className={`w-full px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-zinc-400">State / Region</label>
                    <input
                      type="text"
                      placeholder="California"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      required
                      className={`w-full px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                      }`}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-zinc-400">ZIP / Postal Code</label>
                    <input
                      type="text"
                      placeholder="94086"
                      value={zip}
                      onChange={(e) => setZip(e.target.value)}
                      required
                      className={`w-full px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-zinc-400">Country</label>
                    <input
                      type="text"
                      placeholder="United States"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      required
                      className={`w-full px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200 focus:border-violet-500'
                      }`}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 rounded-full text-xs transition-colors"
                >
                  Continue to Payment
                </button>
              </form>
            </div>
          )}

          {step === 'payment' && (
            <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <h2 className="font-bold text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-violet-500" /> Select Payment Option
              </h2>
              <div className="space-y-3">
                {[
                  { id: 'stripe', title: 'Stripe Sandbox Credit Card', desc: 'Secure verification using simulated visa credentials.' },
                  { id: 'razorpay', title: 'Razorpay Sandbox Gateway', desc: 'Verify orders using simulated transaction links.' },
                  { id: 'cod', title: 'Cash on Delivery (COD)', desc: 'Complete checkout immediately without card checks.' }
                ].map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                      paymentMethod === method.id
                        ? 'border-violet-500 bg-violet-500/5'
                        : darkMode ? 'border-zinc-800 hover:bg-zinc-900' : 'border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id as any)}
                      className="mt-1 accent-violet-600 scale-110"
                    />
                    <div className="text-xs space-y-0.5">
                      <span className="font-bold block">{method.title}</span>
                      <span className="text-zinc-400">{method.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setStep('address')}
                  className={`w-1/2 py-2 rounded-full border text-xs font-semibold ${
                    darkMode ? 'border-zinc-800 hover:bg-zinc-900' : 'border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  Back
                </button>
                <button
                  onClick={handlePaymentSelect}
                  className="w-1/2 bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 rounded-full text-xs transition-colors"
                >
                  Confirm Method
                </button>
              </div>
            </div>
          )}

          {step === 'place-order' && (
            <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <h2 className="font-bold text-lg">Verify Order Details</h2>
              <div className="text-xs space-y-4">
                <div className="space-y-1">
                  <span className="font-bold text-zinc-400">Shipping To</span>
                  <p>{street}, {city}, {state} {zip}, {country}</p>
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-zinc-400">Payment Selection</span>
                  <p className="uppercase">{paymentMethod}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setStep('payment')}
                  className={`w-1/2 py-2 rounded-full border text-xs font-semibold ${
                    darkMode ? 'border-zinc-800 hover:bg-zinc-900' : 'border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="w-1/2 bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 rounded-full text-xs transition-colors"
                >
                  {loading ? 'Processing...' : 'Place Order'}
                </button>
              </div>
            </div>
          )}

          {step === 'payment-sandbox' && (
            <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-full">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-0.5">
                  <h2 className="font-bold text-lg">Secured Sandboxed Gateway</h2>
                  <p className="text-[10px] text-zinc-400 uppercase">Order ID: {createdOrderId}</p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <p className={darkMode ? 'text-zinc-400' : 'text-zinc-600'}>
                  This is a simulated verification card screen. Enter test credentials below to finish transaction.
                </p>

                <div className="space-y-3 max-w-sm">
                  <div className="space-y-1">
                    <label className="text-zinc-400">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border outline-none font-mono ${
                        darkMode ? 'bg-zinc-900 border-zinc-850' : 'bg-white border-zinc-200'
                      }`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Expiration</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg border outline-none font-mono ${
                          darkMode ? 'bg-zinc-900 border-zinc-850' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400">CVV</label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg border outline-none font-mono ${
                          darkMode ? 'bg-zinc-900 border-zinc-850' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleConfirmMockPayment}
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-full text-xs transition-colors shadow-lg shadow-emerald-600/30"
              >
                {loading ? 'Capturing Transaction...' : `Pay $${totalPrice.toFixed(2)}`}
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Checkout Basket Summary */}
        <div className="lg:w-80 shrink-0 space-y-6">
          <div className={`p-6 rounded-3xl border space-y-4 ${
            darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <h3 className="font-bold text-sm flex items-center gap-1.5 border-b pb-3 dark:border-zinc-850">
              <ShoppingCart className="w-4.5 h-4.5 text-violet-500" /> Order Basket ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})
            </h3>

            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {cartItems.map((item) => {
                const finalUnitPrice = item.price * (1 - item.discount / 100);
                return (
                  <div key={item.product} className="flex gap-3 text-xs items-center">
                    <img src={item.image} alt="" className="w-10 h-10 object-cover rounded-md shrink-0 bg-zinc-900 border dark:border-zinc-850" />
                    <div className="flex-1 min-w-0">
                      <span className="font-bold block truncate">{item.name}</span>
                      <span className="text-zinc-550 block font-bold">Qty {item.quantity}</span>
                    </div>
                    <span className="font-semibold">${(finalUnitPrice * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <hr className={darkMode ? 'border-zinc-850' : 'border-zinc-200'} />

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>${itemsPrice.toFixed(2)}</span>
              </div>
              {discountValue > 0 && (
                <div className="flex justify-between text-red-500 font-semibold">
                  <span>Coupon Deduction</span>
                  <span>-${(itemsPrice * (discountValue / 100)).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Shipping Standard</span>
                <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Sales Tax (8.25%)</span>
                <span>${taxPrice.toFixed(2)}</span>
              </div>
              <hr className={darkMode ? 'border-zinc-850' : 'border-zinc-200'} />
              <div className="flex justify-between text-sm font-black">
                <span>Total Amount</span>
                <span className="text-violet-500">${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
