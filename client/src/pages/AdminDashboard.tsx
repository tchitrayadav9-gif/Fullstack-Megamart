import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import api from '../services/api';
import { Users, DollarSign, ShoppingBag } from 'lucide-react';

export const AdminDashboard: React.FC<{ darkMode: boolean }> = ({ darkMode }) => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state: RootState) => state.auth);

  // States
  const [usersList, setUsersList] = useState<any[]>([]);
  const [productsCount, setProductsCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [totalSales, setTotalSales] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchAdminStats = async () => {
      setLoading(true);
      try {
        // Fetch all products
        const pRes = await api.get('/api/products');
        setProductsCount(pRes.data.products.length);

        // Fetch all orders
        const oRes = await api.get('/api/orders');
        setOrdersCount(oRes.data.length);
        const sumSales = oRes.data.reduce((acc: number, o: any) => acc + (o.isPaid ? o.totalPrice : 0), 0);
        setTotalSales(sumSales);

        // Load users mock list from local DB seeder profiles or query
        // Since we don't have user endpoints, we can fetch orders and extract mock buyers,
        // or mock a registry table of the 3 seeded accounts (Admin, Seller, Customer)
        setUsersList([
          { _id: '1', name: 'System Admin', email: 'admin@megamart.com', role: 'admin', joined: 'May 2026' },
          { _id: '2', name: 'Verified Seller', email: 'seller@megamart.com', role: 'seller', joined: 'May 2026' },
          { _id: '3', name: 'Regular Customer', email: 'customer@megamart.com', role: 'customer', joined: 'May 2026' }
        ]);
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, [userInfo, navigate]);

  if (!userInfo || userInfo.role !== 'admin') return null;

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-xs sm:text-sm">
      <h1 className="text-xl sm:text-2xl font-black">Admin Management Console</h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-violet-600" />
        </div>
      ) : (
        <>
          {/* Metrics summary cards */}
          <section className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className={`p-6 rounded-3xl border flex items-center justify-between ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Total Platform Sales</span>
                <h3 className="text-lg sm:text-xl font-black text-violet-500">${totalSales.toFixed(2)}</h3>
              </div>
              <div className="p-3 bg-violet-500/10 text-violet-500 rounded-full"><DollarSign className="w-5 h-5" /></div>
            </div>

            <div className={`p-6 rounded-3xl border flex items-center justify-between ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Active Orders</span>
                <h3 className="text-lg sm:text-xl font-black">{ordersCount}</h3>
              </div>
              <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-full"><ShoppingBag className="w-5 h-5" /></div>
            </div>

            <div className={`p-6 rounded-3xl border flex items-center justify-between ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Platform Catalog</span>
                <h3 className="text-lg sm:text-xl font-black">{productsCount} Items</h3>
              </div>
              <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-full"><ShoppingBag className="w-5 h-5" /></div>
            </div>

            <div className={`p-6 rounded-3xl border flex items-center justify-between ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <div className="space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Registrations</span>
                <h3 className="text-lg sm:text-xl font-black">{usersList.length} Accounts</h3>
              </div>
              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-full"><Users className="w-5 h-5" /></div>
            </div>
          </section>

          {/* User Moderation Registry */}
          <div className="space-y-4">
            <h2 className="text-base font-bold">User Registries</h2>
            <div className={`rounded-3xl border overflow-x-auto ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900/50 uppercase tracking-wider text-zinc-400 font-bold">
                    <th className="p-4">User Details</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Account Type</th>
                    <th className="p-4">Registration Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-zinc-850">
                  {usersList.map((user) => (
                    <tr key={user._id} className="hover:bg-zinc-800/10 transition-colors">
                      <td className="p-4 font-bold">{user.name}</td>
                      <td className="p-4 font-mono">{user.email}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                          user.role === 'admin'
                            ? 'bg-red-500/10 text-red-500'
                            : user.role === 'seller'
                              ? 'bg-indigo-500/10 text-indigo-500'
                              : 'bg-emerald-500/10 text-emerald-500'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-400">{user.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
