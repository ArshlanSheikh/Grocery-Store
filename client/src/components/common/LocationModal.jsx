import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { setDeliveryLocation } from '../../store/storeSlice';
import ResponsiveModal from './ResponsiveModal';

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

  const verifyPin = async (pinToVerify, cityLabel) => {
    setChecking(true);
    setStatus(null);
    try {
      const { data } = await api.get(
        `/delivery/serviceability?pincode=${encodeURIComponent(pinToVerify)}`
      );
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
        setTimeout(onClose, 450);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <ResponsiveModal
      open={open}
      onClose={onClose}
      title="Select Delivery Location"
      subtitle="Check grocery availability & express delivery slots"
      maxWidthClass="sm:max-w-md"
    >
      <div className="space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyPin(pincode, city);
          }}
          className="space-y-3"
        >
          <div>
            <label htmlFor="loc-city" className="text-xs font-semibold text-gray-600 block mb-1">
              Area / City
            </label>
            <input
              id="loc-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Indiranagar, Bengaluru"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="loc-pin" className="text-xs font-semibold text-gray-600 block mb-1">
              PIN Code
            </label>
            <div className="flex flex-col xs:flex-row gap-2">
              <input
                id="loc-pin"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="e.g. 560038"
                className="input-field flex-1"
              />
              <button
                type="submit"
                disabled={checking}
                className="btn-primary shrink-0 xs:px-5"
              >
                {checking ? 'Checking...' : 'Apply'}
              </button>
            </div>
          </div>
        </form>

        {status && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              status.ok ? 'bg-primary-light text-primary-dark' : 'bg-red-50 text-red-600'
            }`}
          >
            {status.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" /> Popular Serviceable Areas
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
                className="px-3 py-2 min-h-[40px] rounded-xl bg-surface hover:bg-primary-light text-xs font-semibold text-ink border border-gray-200 hover:border-primary/40 transition text-left"
              >
                {area.city} ({area.pincode})
              </button>
            ))}
          </div>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default LocationModal;
