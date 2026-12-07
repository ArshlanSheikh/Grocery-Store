import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User,
  MapPin,
  Clock,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { resetCartState } from '../store/cartSlice';
import { formatPrice } from '../utils/formatters';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(8, 'Valid mobile number is required').max(15),
  email: z.string().email('Valid email address is required'),
  houseNo: z.string().min(1, 'House / Flat number is required'),
  street: z.string().min(2, 'Street / Locality is required'),
  landmark: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().min(4, 'PIN code is required').max(10),
  addressType: z.enum(['Home', 'Work', 'Other']),
  deliverySlot: z.string().min(1, 'Please select a delivery slot'),
  preferredDate: z.string().min(1, 'Please select a delivery date'),
  instructions: z.string().optional(),
  paymentMethod: z.enum(['COD', 'RAZORPAY']),
});

const STEPS = [
  { id: 1, label: 'Customer Info', short: 'Info', icon: User },
  { id: 2, label: 'Delivery Address', short: 'Address', icon: MapPin },
  { id: 3, label: 'Delivery Slots', short: 'Slot', icon: Clock },
  { id: 4, label: 'Payment', short: 'Pay', icon: CreditCard },
  { id: 5, label: 'Place Order', short: 'Confirm', icon: CheckCircle2 },
];

const STEP_FIELDS = {
  1: ['fullName', 'phone', 'email'],
  2: ['houseNo', 'street', 'city', 'state', 'pincode', 'addressType'],
  3: ['deliverySlot', 'preferredDate'],
  4: ['paymentMethod'],
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((s) => s.auth);
  const { items, couponCode, totals } = useSelector((s) => s.cart);
  const { settings, location } = useSelector((s) => s.store);

  const [step, setStep] = useState(1);
  const [slots, setSlots] = useState([]);
  const [placingOrder, setPlacingOrder] = useState(false);

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || {};
  const todayStr = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      houseNo: defaultAddr.houseNo || '',
      street: defaultAddr.street || '',
      landmark: defaultAddr.landmark || '',
      city: defaultAddr.city || 'Bengaluru',
      state: defaultAddr.state || 'Karnataka',
      pincode: defaultAddr.pincode || location.pincode || '560038',
      addressType: defaultAddr.addressType || 'Home',
      deliverySlot: '',
      preferredDate: todayStr,
      instructions: '',
      paymentMethod: settings.codEnabled ? 'COD' : 'RAZORPAY',
    },
  });

  const formValues = watch();

  useEffect(() => {
    document.title = 'Checkout | Low Price Store';
    api.get('/delivery/slots').then((res) => {
      const slotList = res.data.data || [];
      setSlots(slotList);
      if (slotList[0]) {
        setValue('deliverySlot', slotList[0].label);
      }
    });
  }, [setValue]);

  const handleNext = async () => {
    const fields = STEP_FIELDS[step] || [];
    const valid = await trigger(fields);
    if (!valid) return;

    if (step === 2) {
      try {
        const { data } = await api.get(
          `/delivery/serviceability?pincode=${encodeURIComponent(formValues.pincode)}`
        );
        if (!data.data.isServiceable) {
          toast.error(data.message);
          return;
        }
      } catch (err) {
        toast.error(err.message);
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const applySavedAddress = (addr) => {
    setValue('houseNo', addr.houseNo);
    setValue('street', addr.street);
    setValue('landmark', addr.landmark || '');
    setValue('city', addr.city);
    setValue('state', addr.state);
    setValue('pincode', addr.pincode);
    setValue('addressType', addr.addressType || 'Home');
    toast.success('Address filled');
  };

  const onSubmit = async (values) => {
    if (items.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }
    setPlacingOrder(true);
    try {
      const payload = {
        customerInfo: {
          fullName: values.fullName,
          phone: values.phone,
          email: values.email,
        },
        shippingAddress: {
          houseNo: values.houseNo,
          street: values.street,
          landmark: values.landmark,
          city: values.city,
          state: values.state,
          pincode: values.pincode,
          addressType: values.addressType,
        },
        deliveryPreferences: {
          deliverySlot: values.deliverySlot,
          preferredDate: values.preferredDate,
          instructions: values.instructions,
        },
        paymentMethod: values.paymentMethod,
        couponCode,
      };

      const { data } = await api.post('/orders', payload);
      const order = data.data;

      if (values.paymentMethod === 'RAZORPAY') {
        const rpRes = await api.post('/payments/create-order', { orderId: order._id });
        const rpData = rpRes.data.data;

        if (rpData.mode === 'live' && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: rpData.keyId,
            amount: rpData.amount,
            currency: rpData.currency,
            name: settings.storeName,
            description: `Order ${order.orderNumber}`,
            order_id: rpData.razorpayOrderId,
            handler: async (response) => {
              await api.post('/payments/verify', {
                orderId: order._id,
                ...response,
              });
              dispatch(resetCartState());
              toast.success('Payment verified & order confirmed!');
              navigate(`/order-success/${order.orderNumber}`);
            },
            prefill: {
              name: values.fullName,
              email: values.email,
              contact: values.phone,
            },
            theme: { color: '#16A34A' },
          });
          rzp.open();
          setPlacingOrder(false);
          return;
        }

        await api.post('/payments/verify', {
          orderId: order._id,
          razorpay_order_id: rpData.razorpayOrderId,
          razorpay_payment_id: `pay_sim_${Date.now()}`,
          simulatedSuccess: true,
        });
      }

      dispatch(resetCartState());
      toast.success('Order placed successfully!');
      navigate(`/order-success/${order.orderNumber}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  const currentStepObj = STEPS.find((s) => s.id === step) || STEPS[0];

  return (
    <div className="app-container py-5 sm:py-8 pb-24 lg:pb-10">
      <div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
        <h1 className="section-heading">Checkout</h1>
        <span className="text-xs font-extrabold text-primary-dark bg-primary-light px-3 py-1 rounded-full">
          Total: {formatPrice(totals.grandTotal)}
        </span>
      </div>

      {/* Responsive Stepper Header (Zero horizontal overflow on mobile) */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3.5 sm:p-4 mb-5 sm:mb-6 shadow-card">
        {/* Mobile Progress Stepper */}
        <div className="md:hidden space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-primary-dark">
              Step {step} of {STEPS.length}: {currentStepObj.label}
            </span>
            <span className="text-gray-400">{Math.round((step / STEPS.length) * 100)}%</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!done}
                  onClick={() => done && setStep(s.id)}
                  className="text-left group"
                >
                  <div
                    className={`h-2 rounded-full transition-colors ${
                      active ? 'bg-primary' : done ? 'bg-primary/50' : 'bg-gray-200'
                    }`}
                  />
                  <span
                    className={`block text-[10px] mt-1 truncate font-bold ${
                      active ? 'text-primary-dark' : done ? 'text-primary' : 'text-gray-400'
                    }`}
                  >
                    {s.short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tablet/Desktop Stepper */}
        <div className="hidden md:flex items-center justify-between gap-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            const done = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => done && setStep(s.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-primary text-white shadow-sm'
                    : done
                    ? 'bg-primary-light text-primary-dark'
                    : 'text-gray-400'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>
                  {s.id}. {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Form Area */}
        <form
          id="checkout-form"
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-7 shadow-card"
        >
          {/* Step 1: Customer Information */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-ink">
                Step 1: Customer Information
              </h2>
              <div>
                <label htmlFor="co-name" className="text-xs font-bold text-gray-600 block mb-1">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  autoComplete="name"
                  {...register('fullName')}
                  className="input-field"
                />
                {errors.fullName && (
                  <p className="text-xs text-red-500 mt-1">{errors.fullName.message}</p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-phone" className="text-xs font-bold text-gray-600 block mb-1">
                    Mobile Number
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    {...register('phone')}
                    className="input-field"
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="co-email" className="text-xs font-bold text-gray-600 block mb-1">
                    Email Address
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    {...register('email')}
                    className="input-field"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Delivery Address */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-ink">
                Step 2: Delivery Address
              </h2>
              {user?.addresses?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase">Saved Addresses</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {user.addresses.map((addr) => (
                      <button
                        key={addr._id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="text-left p-3 min-h-[44px] rounded-xl border border-gray-200 hover:border-primary bg-surface text-xs transition"
                      >
                        <span className="font-extrabold text-primary-dark">{addr.addressType}</span>
                        <p className="text-ink font-semibold mt-0.5 break-words">
                          {addr.houseNo}, {addr.street}
                        </p>
                        <p className="text-gray-500">
                          {addr.city} - {addr.pincode}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-house" className="text-xs font-bold text-gray-600 block mb-1">
                    House / Flat No.
                  </label>
                  <input id="co-house" type="text" {...register('houseNo')} className="input-field" />
                  {errors.houseNo && (
                    <p className="text-xs text-red-500 mt-1">{errors.houseNo.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="co-street" className="text-xs font-bold text-gray-600 block mb-1">
                    Street / Locality
                  </label>
                  <input id="co-street" type="text" {...register('street')} className="input-field" />
                  {errors.street && (
                    <p className="text-xs text-red-500 mt-1">{errors.street.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="co-landmark" className="text-xs font-bold text-gray-600 block mb-1">
                  Landmark (Optional)
                </label>
                <input id="co-landmark" type="text" {...register('landmark')} className="input-field" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="co-city" className="text-xs font-bold text-gray-600 block mb-1">
                    City
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    autoComplete="address-level2"
                    {...register('city')}
                    className="input-field"
                  />
                  {errors.city && (
                    <p className="text-xs text-red-500 mt-1">{errors.city.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="co-state" className="text-xs font-bold text-gray-600 block mb-1">
                    State
                  </label>
                  <input
                    id="co-state"
                    type="text"
                    autoComplete="address-level1"
                    {...register('state')}
                    className="input-field"
                  />
                  {errors.state && (
                    <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="co-pin" className="text-xs font-bold text-gray-600 block mb-1">
                    PIN Code
                  </label>
                  <input
                    id="co-pin"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    {...register('pincode')}
                    className="input-field"
                  />
                  {errors.pincode && (
                    <p className="text-xs text-red-500 mt-1">{errors.pincode.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1.5">Address Type</label>
                <div className="flex flex-wrap gap-2">
                  {['Home', 'Work', 'Other'].map((type) => (
                    <label key={type} className="cursor-pointer">
                      <input type="radio" value={type} {...register('addressType')} className="sr-only" />
                      <span
                        className={`inline-flex items-center min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold border transition ${
                          formValues.addressType === type
                            ? 'bg-primary text-white border-primary'
                            : 'bg-surface text-ink border-gray-200'
                        }`}
                      >
                        {type}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Delivery Preferences */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-ink">
                Step 3: Delivery Preferences
              </h2>
              <div>
                <label htmlFor="co-date" className="text-xs font-bold text-gray-600 block mb-1">
                  Preferred Date
                </label>
                <input
                  id="co-date"
                  type="date"
                  min={todayStr}
                  {...register('preferredDate')}
                  className="input-field sm:w-64"
                />
                {errors.preferredDate && (
                  <p className="text-xs text-red-500 mt-1">{errors.preferredDate.message}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-2">
                  Available Delivery Slots
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {slots.map((slot) => (
                    <label
                      key={slot._id}
                      className={`p-3.5 min-h-[48px] rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                        formValues.deliverySlot === slot.label
                          ? 'border-primary bg-primary-light/60'
                          : 'border-gray-200 hover:border-primary/40'
                      }`}
                    >
                      <input
                        type="radio"
                        value={slot.label}
                        {...register('deliverySlot')}
                        className="accent-primary w-4 h-4 shrink-0"
                      />
                      <span className="text-xs font-bold text-ink">{slot.label}</span>
                    </label>
                  ))}
                </div>
                {errors.deliverySlot && (
                  <p className="text-xs text-red-500 mt-1">{errors.deliverySlot.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-notes" className="text-xs font-bold text-gray-600 block mb-1">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  id="co-notes"
                  rows="2"
                  {...register('instructions')}
                  placeholder="e.g. Leave at security desk, call upon arrival..."
                  className="input-field min-h-[76px]"
                />
              </div>
            </div>
          )}

          {/* Step 4: Payment Method */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-ink">
                Step 4: Select Payment Method
              </h2>
              <div className="space-y-3">
                {settings.codEnabled && (
                  <label
                    className={`p-4 min-h-[60px] rounded-2xl border cursor-pointer flex items-center gap-3.5 transition ${
                      formValues.paymentMethod === 'COD'
                        ? 'border-primary bg-primary-light/60'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      value="COD"
                      {...register('paymentMethod')}
                      className="accent-primary w-4 h-4 shrink-0"
                    />
                    <Wallet className="w-6 h-6 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-ink">Cash on Delivery (COD)</p>
                      <p className="text-xs text-gray-500">
                        Pay via cash or UPI QR at your doorstep
                      </p>
                    </div>
                  </label>
                )}

                {settings.razorpayEnabled && (
                  <label
                    className={`p-4 min-h-[60px] rounded-2xl border cursor-pointer flex items-center gap-3.5 transition ${
                      formValues.paymentMethod === 'RAZORPAY'
                        ? 'border-primary bg-primary-light/60'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      value="RAZORPAY"
                      {...register('paymentMethod')}
                      className="accent-primary w-4 h-4 shrink-0"
                    />
                    <CreditCard className="w-6 h-6 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-ink">
                        Razorpay Online Payment (UPI, Cards, Netbanking)
                      </p>
                      <p className="text-xs text-gray-500">
                        Instant encrypted checkout (supports live &amp; test mode)
                      </p>
                    </div>
                  </label>
                )}
              </div>
            </div>
          )}

          {/* Step 5: Confirm & Place Order */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-ink">
                Step 5: Review &amp; Place Order
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-4 rounded-2xl bg-surface border border-gray-100 space-y-1">
                  <p className="font-bold text-gray-400 uppercase">Delivering To</p>
                  <p className="font-extrabold text-ink text-sm">{formValues.fullName}</p>
                  <p className="text-gray-600 break-words">
                    {formValues.houseNo}, {formValues.street}
                  </p>
                  <p className="text-gray-600">
                    {formValues.city}, {formValues.state} - {formValues.pincode}
                  </p>
                  <p className="text-gray-500">Phone: {formValues.phone}</p>
                </div>

                <div className="p-4 rounded-2xl bg-surface border border-gray-100 space-y-1">
                  <p className="font-bold text-gray-400 uppercase">Schedule &amp; Payment</p>
                  <p className="font-extrabold text-ink text-sm">{formValues.deliverySlot}</p>
                  <p className="text-gray-600">Date: {formValues.preferredDate}</p>
                  <p className="text-primary-dark font-bold mt-1">
                    Payment:{' '}
                    {formValues.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Razorpay Online'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Desktop Step Navigation Buttons */}
          <div className="hidden lg:flex items-center justify-between pt-6 mt-6 border-t border-gray-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="btn-secondary text-xs"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button type="button" onClick={handleNext} className="btn-primary px-6">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={placingOrder}
                className="btn-primary bg-primary-dark hover:bg-primary px-7 shadow-md"
              >
                <ShieldCheck className="w-4 h-4" />
                {placingOrder
                  ? 'Processing Order...'
                  : `Place Order (${formatPrice(totals.grandTotal)})`}
              </button>
            )}
          </div>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-6 shadow-card space-y-4">
          <h3 className="font-extrabold text-base text-ink border-b border-gray-100 pb-3">
            Order Summary ({items.length} items)
          </h3>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between text-xs gap-2">
                <span className="text-gray-700 font-medium truncate min-w-0">
                  {item.quantity} × {item.product?.name}
                </span>
                <span className="font-bold text-ink shrink-0">
                  {formatPrice((item.product?.discountedPrice || 0) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(totals.subtotal)}</span>
            </div>
            {totals.couponDiscount > 0 && (
              <div className="flex justify-between text-primary font-semibold">
                <span>Coupon ({couponCode})</span>
                <span>-{formatPrice(totals.couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>Delivery</span>
              <span className="text-primary font-semibold">
                {totals.deliveryCharge === 0 ? 'FREE' : formatPrice(totals.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax ({totals.taxRate}%)</span>
              <span>{formatPrice(totals.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-ink pt-2 border-t border-gray-100">
              <span>Grand Total</span>
              <span className="text-primary-dark">{formatPrice(totals.grandTotal)}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Mobile Checkout Action Bar */}
      <div className="lg:hidden fixed sticky-above-nav inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 xs:px-4 py-2.5 shadow-sheet no-print">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2.5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="btn-secondary px-4 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-gray-500">Grand Total</p>
              <p className="text-sm font-extrabold text-primary-dark">
                {formatPrice(totals.grandTotal)}
              </p>
            </div>
          )}

          {step < 5 ? (
            <button type="button" onClick={handleNext} className="btn-primary flex-1 max-w-[220px]">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              form="checkout-form"
              disabled={placingOrder}
              className="btn-primary bg-primary-dark hover:bg-primary flex-1 text-xs xs:text-sm"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {placingOrder ? 'Placing...' : `Place Order (${formatPrice(totals.grandTotal)})`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
