import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { updateProfileSuccess } from '../redux/slices/authSlice';
import { orderRequest, orderListSuccess, orderFail } from '../redux/slices/orderSlice';
import api from '../services/api';
import { User, MapPin, ClipboardList, CheckCircle, Package, Truck, Calendar } from 'lucide-react';

interface ProfileProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const Profile: React.FC<ProfileProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state: RootState) => state.auth);
  const { orders, loading, error } = useSelector((state: RootState) => state.orders);

  // Tabs: 'profile' | 'orders' | 'addresses'
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'addresses'>('orders');

  // Edit details fields
  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [password, setPassword] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);

  // Address add form fields
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('');

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    const fetchMyOrders = async () => {
      dispatch(orderRequest());
      try {
        const route = userInfo.role === 'customer' ? '/api/orders/myorders' : '/api/orders';
        const { data } = await api.get(route);
        dispatch(orderListSuccess(data));
      } catch (err: any) {
        dispatch(orderFail(err.response?.data?.message || err.message));
      }
    };
    fetchMyOrders();
  }, [userInfo, dispatch, navigate]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateLoading(true);
    try {
      const body: any = { name, email };
      if (password) body.password = password;

      const { data } = await api.put('/api/auth/profile', body);
      dispatch(updateProfileSuccess(data));
      onShowToast('Profile details updated!', 'success');
      setPassword('');
    } catch (err: any) {
      onShowToast(err.response?.data?.message || 'Failed to update details', 'info');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!street || !city || !state || !zip || !country) return;

    try {
      const currentAddresses = userInfo?.addresses || [];
      const updatedAddresses = [...currentAddresses, { street, city, state, zip, country }];

      const { data } = await api.put('/api/auth/profile', {
        addresses: updatedAddresses
      });

      dispatch(updateProfileSuccess(data));
      onShowToast('New address saved!', 'success');

      // Clear fields
      setStreet('');
      setCity('');
      setState('');
      setZip('');
      setCountry('');
      setShowAddressForm(false);
    } catch (err: any) {
      onShowToast(err.response?.data?.message || 'Failed to add address', 'info');
    }
  };

  if (!userInfo) return null;

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Side: Navigation Tabs Menu */}
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className={`p-6 rounded-3xl border flex items-center gap-4 ${
            darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <div className="p-3 bg-violet-500/10 text-violet-500 rounded-full shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-sm truncate">{userInfo.name}</h2>
              <span className="text-[10px] bg-violet-600/10 text-violet-500 font-extrabold uppercase px-2 py-0.5 rounded-full inline-block">
                {userInfo.role}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            {[
              { id: 'orders', label: 'Order History', icon: ClipboardList },
              { id: 'profile', label: 'Account Details', icon: User },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin }
            ].map((tab) => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-left transition-colors ${
                    activeTab === tab.id
                      ? 'border-violet-500 bg-violet-500/5 text-violet-500'
                      : darkMode ? 'border-zinc-800 hover:bg-zinc-900 text-zinc-400' : 'border-zinc-200 hover:bg-zinc-50 text-zinc-650'
                  }`}
                >
                  <IconComp className="w-4.5 h-4.5" /> {tab.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Side: Tab Panel Content */}
        <main className="flex-1">
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold">Order History</h2>
              
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 2 }).map((_, idx) => (
                    <div key={idx} className="h-32 rounded-2xl skeleton-shimmer w-full" />
                  ))}
                </div>
              ) : error ? (
                <div className="text-red-500 font-bold text-sm">{error}</div>
              ) : orders.length === 0 ? (
                <p className="text-sm text-zinc-400">You haven't placed any orders yet.</p>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className={`p-6 rounded-3xl border space-y-4 ${
                        darkMode ? 'glass-panel border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'
                      }`}
                    >
                      {/* Order info details */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-2 border-b dark:border-zinc-850 pb-3">
                        <div>
                          <span className="text-zinc-400">Order ID: </span>
                          <span className="font-mono font-bold text-violet-500 uppercase">{order._id}</span>
                        </div>
                        <div className="flex gap-4 text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                          <span className="font-extrabold text-zinc-250 dark:text-zinc-100">${order.totalPrice.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Item list inside order */}
                      <div className="space-y-3">
                        {order.orderItems.map((item, idx) => (
                          <div key={idx} className="flex gap-4 items-center text-xs">
                            <img src={item.image} alt="" className="w-12 h-12 object-cover rounded-xl bg-zinc-900 border dark:border-zinc-800 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <span className="font-bold block truncate">{item.name}</span>
                              <span className="text-zinc-400">Quantity: {item.quantity}</span>
                            </div>
                            <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Stepper tracker */}
                      <div className="grid grid-cols-3 gap-2 pt-4 text-[10px] font-bold text-center border-t dark:border-zinc-850">
                        <div className="flex flex-col items-center gap-1">
                          <CheckCircle className={`w-5 h-5 ${order.isPaid ? 'text-emerald-500' : 'text-zinc-650'}`} />
                          <span className={order.isPaid ? 'text-emerald-500' : 'text-zinc-500'}>PAID</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <Truck className={`w-5 h-5 ${order.status === 'Shipped' || order.status === 'Delivered' ? 'text-indigo-500' : 'text-zinc-650'}`} />
                          <span className={order.status === 'Shipped' || order.status === 'Delivered' ? 'text-indigo-500' : 'text-zinc-500'}>SHIPPED</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <Package className={`w-5 h-5 ${order.isDelivered ? 'text-emerald-500' : 'text-zinc-650'}`} />
                          <span className={order.isDelivered ? 'text-emerald-500' : 'text-zinc-500'}>DELIVERED</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <h2 className="text-lg font-bold">Edit Account Details</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="text-zinc-400">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className={`w-full px-3 py-2 rounded-lg border outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-zinc-400">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={`w-full px-3 py-2 rounded-lg border outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-zinc-400">New Password (Leave blank to keep current)</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border outline-none ${
                      darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={updateLoading}
                  className="bg-violet-600 hover:bg-violet-700 text-white font-semibold px-6 py-2 rounded-lg"
                >
                  {updateLoading ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold">Shipping Addresses</h2>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="bg-violet-600 hover:bg-violet-750 text-white text-xs font-semibold px-4 py-1.5 rounded-full"
                  >
                    Add Address
                  </button>
                )}
              </div>

              {showAddressForm && (
                <div className={`p-6 rounded-3xl border space-y-4 ${
                  darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200'
                }`}>
                  <h3 className="font-bold text-xs">New Address Form</h3>
                  <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Street Address</label>
                      <input
                        type="text"
                        placeholder="123 Main St"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        required
                        className={`w-full px-3 py-1.5 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-zinc-400">City</label>
                        <input
                          type="text"
                          placeholder="Sunnyvale"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          required
                          className={`w-full px-3 py-1.5 rounded-lg border outline-none ${
                            darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
                          }`}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-zinc-400">State</label>
                        <input
                          type="text"
                          placeholder="California"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          required
                          className={`w-full px-3 py-1.5 rounded-lg border outline-none ${
                            darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
                          }`}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-zinc-400">ZIP</label>
                        <input
                          type="text"
                          placeholder="94086"
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                          required
                          className={`w-full px-3 py-1.5 rounded-lg border outline-none ${
                            darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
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
                          className={`w-full px-3 py-1.5 rounded-lg border outline-none ${
                            darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100 focus:border-violet-500' : 'bg-white border-zinc-200'
                          }`}
                        />
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className={`w-1/2 py-2 rounded-lg border font-semibold ${
                          darkMode ? 'border-zinc-800 hover:bg-zinc-900' : 'border-zinc-200'
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="w-1/2 bg-violet-600 hover:bg-violet-750 text-white font-semibold py-2 rounded-lg"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {(!userInfo.addresses || userInfo.addresses.length === 0) ? (
                <p className="text-sm text-zinc-400">No saved addresses found. Add one above.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userInfo.addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border text-xs relative ${
                        darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
                      }`}
                    >
                      <MapPin className="w-4 h-4 text-violet-500 mb-2" />
                      <p className="font-semibold">{addr.street}</p>
                      <p className="text-zinc-400">{addr.city}, {addr.state} {addr.zip}</p>
                      <p className="text-zinc-400">{addr.country}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
