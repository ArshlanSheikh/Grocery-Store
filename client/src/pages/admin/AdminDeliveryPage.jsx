import { useEffect, useState } from 'react';
import { Plus, Trash2, Truck, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const AdminDeliveryPage = () => {
  const [slots, setSlots] = useState([]);
  const [riders, setRiders] = useState([]);
  const [deliveryConfig, setDeliveryConfig] = useState({
    defaultDeliveryCharge: 30,
    freeDeliveryThreshold: 499,
    serviceablePincodes: '',
  });

  const [newSlot, setNewSlot] = useState({
    label: '',
    startTime: '08:00',
    endTime: '11:00',
    maxOrders: 50,
  });

  const [newRider, setNewRider] = useState({
    name: '',
    phone: '',
    vehicleType: 'Bike',
    vehicleNumber: '',
  });

  const loadDelivery = async () => {
    const [slotRes, riderRes, settingsRes] = await Promise.all([
      api.get('/delivery/admin/slots'),
      api.get('/delivery/admin/personnel'),
      api.get('/settings'),
    ]);
    setSlots(slotRes.data.data || []);
    setRiders(riderRes.data.data || []);
    const s = settingsRes.data.data;
    setDeliveryConfig({
      defaultDeliveryCharge: s.defaultDeliveryCharge,
      freeDeliveryThreshold: s.freeDeliveryThreshold,
      serviceablePincodes: (s.serviceablePincodes || []).join(', '),
    });
  };

  useEffect(() => {
    document.title = 'Delivery Management | Admin — Low Price Store';
    loadDelivery();
  }, []);

  const saveDeliverySettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/settings', deliveryConfig);
      toast.success('Delivery rules updated!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const addSlot = async (e) => {
    e.preventDefault();
    await api.post('/delivery/admin/slots', newSlot);
    toast.success('Delivery slot added');
    setNewSlot({ label: '', startTime: '08:00', endTime: '11:00', maxOrders: 50 });
    loadDelivery();
  };

  const deleteSlot = async (id) => {
    await api.delete(`/delivery/admin/slots/${id}`);
    toast.success('Slot removed');
    loadDelivery();
  };

  const addRider = async (e) => {
    e.preventDefault();
    await api.post('/delivery/admin/personnel', newRider);
    toast.success('Delivery partner added');
    setNewRider({ name: '', phone: '', vehicleType: 'Bike', vehicleNumber: '' });
    loadDelivery();
  };

  const deleteRider = async (id) => {
    await api.delete(`/delivery/admin/personnel/${id}`);
    toast.success('Delivery partner removed');
    loadDelivery();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-ink">Delivery Management</h2>
        <p className="text-xs text-gray-500">
          Configure delivery charges, serviceable PIN codes, time slots, and riders
        </p>
      </div>

      {/* Delivery Charges & PIN Codes */}
      <form
        onSubmit={saveDeliverySettings}
        className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card space-y-4"
      >
        <h3 className="text-sm font-extrabold text-ink">Charges &amp; Serviceable Areas</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="font-bold text-gray-600 block mb-1">Standard Delivery Charge (₹)</label>
            <input
              type="number"
              value={deliveryConfig.defaultDeliveryCharge}
              onChange={(e) =>
                setDeliveryConfig({ ...deliveryConfig, defaultDeliveryCharge: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">Free Delivery Threshold (₹)</label>
            <input
              type="number"
              value={deliveryConfig.freeDeliveryThreshold}
              onChange={(e) =>
                setDeliveryConfig({ ...deliveryConfig, freeDeliveryThreshold: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">
              Serviceable PIN Codes (comma-separated)
            </label>
            <input
              value={deliveryConfig.serviceablePincodes}
              onChange={(e) =>
                setDeliveryConfig({ ...deliveryConfig, serviceablePincodes: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />
          </div>
        </div>
        <button
          type="submit"
          className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark"
        >
          Save Delivery Settings
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delivery Slots */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card space-y-4">
          <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> Delivery Slots
          </h3>
          <div className="space-y-2 text-xs">
            {slots.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between p-3 rounded-xl bg-surface"
              >
                <div>
                  <p className="font-bold text-ink">{s.label}</p>
                  <p className="text-gray-400">
                    {s.startTime} - {s.endTime} • Max {s.maxOrders} orders
                  </p>
                </div>
                <button onClick={() => deleteSlot(s._id)} className="text-red-500 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addSlot} className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 text-xs">
            <input
              required
              placeholder="Slot Label"
              value={newSlot.label}
              onChange={(e) => setNewSlot({ ...newSlot, label: e.target.value })}
              className="col-span-2 px-3 py-2 rounded-xl border border-gray-200"
            />
            <input
              required
              type="time"
              value={newSlot.startTime}
              onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-200"
            />
            <input
              required
              type="time"
              value={newSlot.endTime}
              onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-200"
            />
            <button
              type="submit"
              className="col-span-2 py-2 rounded-xl bg-primary-dark text-white font-bold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Slot
            </button>
          </form>
        </div>

        {/* Delivery Personnel */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card space-y-4">
          <h3 className="text-sm font-extrabold text-ink flex items-center gap-2">
            <Truck className="w-4 h-4 text-primary" /> Delivery Personnel
          </h3>
          <div className="space-y-2 text-xs">
            {riders.map((r) => (
              <div
                key={r._id}
                className="flex items-center justify-between p-3 rounded-xl bg-surface"
              >
                <div>
                  <p className="font-bold text-ink">{r.name}</p>
                  <p className="text-gray-400">
                    {r.phone} • {r.vehicleType} ({r.vehicleNumber || 'N/A'})
                  </p>
                </div>
                <button onClick={() => deleteRider(r._id)} className="text-red-500 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addRider} className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 text-xs">
            <input
              required
              placeholder="Partner Name"
              value={newRider.name}
              onChange={(e) => setNewRider({ ...newRider, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-200"
            />
            <input
              required
              placeholder="Phone"
              value={newRider.phone}
              onChange={(e) => setNewRider({ ...newRider, phone: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-200"
            />
            <select
              value={newRider.vehicleType}
              onChange={(e) => setNewRider({ ...newRider, vehicleType: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white"
            >
              {['Bike', 'Scooter', 'Van', 'Cycle'].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <input
              placeholder="Vehicle No."
              value={newRider.vehicleNumber}
              onChange={(e) => setNewRider({ ...newRider, vehicleNumber: e.target.value })}
              className="px-3 py-2 rounded-xl border border-gray-200"
            />
            <button
              type="submit"
              className="col-span-2 py-2 rounded-xl bg-primary-dark text-white font-bold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Delivery Partner
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminDeliveryPage;
