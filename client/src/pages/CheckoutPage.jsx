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
  { id: 1, label: 'Customer Info', icon: User },
  { id: 2, label: 'Delivery Address', icon: MapPin },
  { id: 3, label: 'Delivery Slots', icon: Clock },
  { id: 4, label: 'Payment', icon: CreditCard },
  { id: 5, label: 'Place Order', icon: CheckCircle2 },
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

        // Configurable test/simulation flow when Razorpay SDK/keys are not configured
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

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold text-ink mb-6">Checkout</h1>

      {/* Stepper Header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 shadow-card overflow-x-auto">
        <div className="flex items-center justify-between min-w-[540px]">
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
                <Icon className="w-4 h-4" />
                <span>{s.id}. {s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Area */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-8 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-card"
        >
          {/* Step 1: Customer Information */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-ink">Step 1: Customer Information</h2>
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Full Name</label>
                <input
                  {...register('fullName')}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                />
                {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName.message}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Mobile Number</label>
                  <input
                    {...register('phone')}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Email Address</label>
                  <input
                    {...register('email')}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Delivery Address */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-ink">Step 2: Delivery Address</h2>
              {user?.addresses?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase">Saved Addresses</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {user.addresses.map((addr) => (
                      <button
                        key={addr._id}
                        type="button"
                        onClick={() => applySavedAddress(addr)}
                        className="text-left p-3 rounded-xl border border-gray-200 hover:border-primary bg-surface text-xs"
                      >
                        <span className="font-extrabold text-primary-dark">{addr.addressType}</span>
                        <p className="text-ink font-semibold mt-0.5">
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
                  <label className="text-xs font-bold text-gray-600 block mb-1">House / Flat No.</label>
                  <input
                    {...register('houseNo')}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                  />
                  {errors.houseNo && <p className="text-xs text-red-500 mt-1">{errors.houseNo.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Street / Locality</label>
                  <input
                    {...register('street')}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                  />
                  {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street.message}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Landmark (Optional)</label>
                <input
                  {...register('landmark')}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">City</label>
                  <input
                    {...register('city')}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                  />
                  {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">State</label>
                  <input
                    {...register('state')}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                  />
                  {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">PIN Code</label>
                  <input
                    {...register('pincode')}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                  />
                  {errors.pincode && <p className="text-xs text-red-500 mt-1">{errors.pincode.message}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1.5">Address Type</label>
                <div className="flex gap-2">
                  {['Home', 'Work', 'Other'].map((type) => (
                    <label key={type} className="cursor-pointer">
                      <input type="radio" value={type} {...register('addressType')} className="sr-only" />
                      <span
                        className={`inline-block px-4 py-2 rounded-xl text-xs font-bold border ${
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
              <h2 className="text-lg font-extrabold text-ink">Step 3: Delivery Preferences</h2>
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Preferred Date</label>
                <input
                  type="date"
                  min={todayStr}
                  {...register('preferredDate')}
                  className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                />
                {errors.preferredDate && (
                  <p className="text-xs text-red-500 mt-1">{errors.preferredDate.message}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-2">Available Delivery Slots</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {slots.map((slot) => (
                    <label
                      key={slot._id}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                        formValues.deliverySlot === slot.label
                          ? 'border-primary bg-primary-light/60'
                          : 'border-gray-200 hover:border-primary/40'
                      }`}
                    >
                      <input
                        type="radio"
                        value={slot.label}
                        {...register('deliverySlot')}
                        className="accent-primary"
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
                <label className="text-xs font-bold text-gray-600 block mb-1">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  rows="2"
                  {...register('instructions')}
                  placeholder="e.g. Leave at security desk, call upon arrival..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          )}

          {/* Step 4: Payment Method */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-ink">Step 4: Select Payment Method</h2>
              <div className="space-y-3">
                {settings.codEnabled && (
                  <label
                    className={`p-4 rounded-2xl border cursor-pointer flex items-center gap-4 transition ${
                      formValues.paymentMethod === 'COD'
                        ? 'border-primary bg-primary-light/60'
                        : 'border-gray-200'
                    }`}
                  >
                    <input type="radio" value="COD" {...register('paymentMethod')} className="accent-primary" />
                    <Wallet className="w-6 h-6 text-primary" />
                    <div>
                      <p className="text-sm font-extrabold text-ink">Cash on Delivery (COD)</p>
                      <p className="text-xs text-gray-500">Pay via cash or UPI QR at your doorstep</p>
                    </div>
                  </label>
                )}

                {settings.razorpayEnabled && (
                  <label
                    className={`p-4 rounded-2xl border cursor-pointer flex items-center gap-4 transition ${
                      formValues.paymentMethod === 'RAZORPAY'
                        ? 'border-primary bg-primary-light/60'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      value="RAZORPAY"
                      {...register('paymentMethod')}
                      className="accent-primary"
                    />
                    <CreditCard className="w-6 h-6 text-primary" />
                    <div>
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
            <div className="space-y-5">
              <h2 className="text-lg font-extrabold text-ink">Step 5: Review &amp; Place Order</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-surface border border-gray-100 space-y-1">
                  <p className="font-bold text-gray-400 uppercase">Delivering To</p>
                  <p className="font-extrabold text-ink text-sm">{formValues.fullName}</p>
                  <p className="text-gray-600">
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
                    Payment: {formValues.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Razorpay Online'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-gray-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-ink hover:border-primary inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-primary text-white text-xs sm:text-sm font-extrabold hover:bg-primary-dark transition inline-flex items-center gap-1.5"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={placingOrder}
                className="px-7 py-3.5 rounded-xl bg-primary-dark hover:bg-primary text-white text-sm font-extrabold transition inline-flex items-center gap-2 shadow-md disabled:opacity-60"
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
        <aside className="lg:col-span-4 bg-white rounded-3xl border border-gray-100 p-6 shadow-card space-y-4">
          <h3 className="font-extrabold text-base text-ink border-b border-gray-100 pb-3">
            Order Summary ({items.length} items)
          </h3>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between text-xs gap-2">
                <span className="text-gray-700 font-medium truncate">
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
    </div>
  );
};

export default CheckoutPage;
