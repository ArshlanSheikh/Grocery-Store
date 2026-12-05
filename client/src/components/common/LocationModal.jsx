import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, X, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { setDeliveryLocation } from '../../store/storeSlice';

const QUICK_AREAS = [
  { city: 'Indiranagar, Bengaluru', pincode: '560038' },
  { city: 'Koramangala, Bengaluru', pincode: '560034' },
  { city: 'MG Road, Bengaluru', pincode: '560001' },
  { city: 'Fort, Mumbai', pincode: '400001' },
  { city: 'Connaught Place, Delhi', pincode: '110001' },
];

const LocationModal = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const currentLocation = useSelector((s) => s.store.location);
  const [pincode, setPincode] = useState(currentLocation.pincode || '560038');
  const [city, setCity] = useState(currentLocation.city || 'Bengaluru');
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState(null);

  if (!open) return null;

  const verifyPin = async (pinToVerify, cityLabel) => {
    setChecking(true);
    setStatus(null);
    try {
      const { data } = await api.get(`/delivery/serviceability?pincode=${encodeURIComponent(pinToVerify)}`);
      const res = data.data;
      setStatus({ ok: res.isServiceable, message: data.message });
      if (res.isServiceable) {
        dispatch(
          setDeliveryLocation({
            city: cityLabel || city || `PIN ${pinToVerify}`,
            pincode: pinToVerify,
            isServiceable: true,
          })
        );
        toast.success(`Delivery location set to ${pinToVerify}`);
        setTimeout(onClose, 500);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-ink"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-primary-light text-primary flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-ink">Select Delivery Location</h3>
            <p className="text-xs text-gray-500">Check grocery availability & express slots</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyPin(pincode, city);
          }}
          className="space-y-3 mb-5"
        >
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1">Area / City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Indiranagar, Bengaluru"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1">PIN Code</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="e.g. 560038"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={checking}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark transition disabled:opacity-60"
              >
                {checking ? 'Checking...' : 'Apply'}
              </button>
            </div>
          </div>
        </form>

        {status && (
          <div
            className={`mb-4 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              status.ok ? 'bg-primary-light text-primary-dark' : 'bg-red-50 text-red-600'
            }`}
          >
            {status.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{status.message}</span>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Popular Serviceable Areas
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_AREAS.map((area) => (
              <button
                key={area.pincode}
                type="button"
                onClick={() => {
                  setCity(area.city);
                  setPincode(area.pincode);
                  verifyPin(area.pincode, area.city);
                }}
                className="px-3 py-1.5 rounded-xl bg-surface hover:bg-primary-light text-xs font-semibold text-ink border border-gray-200 hover:border-primary/40 transition"
              >
                {area.city} ({area.pincode})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationModal;
