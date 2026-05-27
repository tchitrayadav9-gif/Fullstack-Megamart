import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { productRequest, productListSuccess, productFail } from '../redux/slices/productSlice';
import { orderRequest, orderListSuccess, orderFail } from '../redux/slices/orderSlice';
import api from '../services/api';
import { Package, Plus, ClipboardList, Trash2, DollarSign, X } from 'lucide-react';

interface SellerDashboardProps {
  darkMode: boolean;
  onShowToast: (message: string, type: 'success' | 'info') => void;
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({ darkMode, onShowToast }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state: RootState) => state.auth);
  const { products } = useSelector((state: RootState) => state.products);
  const { orders } = useSelector((state: RootState) => state.orders);

  // Tabs: 'inventory' | 'orders'
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');

  // Add Product Form Toggle & Fields
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('0');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [subcategory, setSubcategory] = useState('Mobiles');
  const [imageUrl, setImageUrl] = useState('');
  const [stock, setStock] = useState('');
  const [specsInput, setSpecsInput] = useState(''); // e.g. "RAM:8GB,Storage:128GB"
  const [formSubmitLoading, setFormSubmitLoading] = useState(false);

  // Fetch logic
  const loadSellerData = async () => {
    dispatch(productRequest());
    dispatch(orderRequest());
    try {
      // Load products
      const pRes = await api.get('/api/products');
      // Filter products created by this seller
      const sellerProducts = pRes.data.products.filter((p: any) => p.seller === userInfo?._id || p.seller?._id === userInfo?._id);
      dispatch(productListSuccess(sellerProducts));

      // Load orders
      const oRes = await api.get('/api/orders');
      dispatch(orderListSuccess(oRes.data));
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      dispatch(productFail(msg));
      dispatch(orderFail(msg));
    }
  };

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'seller') {
      navigate('/login');
      return;
    }
    loadSellerData();
  }, [userInfo, navigate, dispatch]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !brand || !stock) {
      onShowToast('Please fill in required fields', 'info');
      return;
    }

    setFormSubmitLoading(true);
    try {
      // Parse specifications map
      const specifications: Record<string, string> = {};
      if (specsInput.trim()) {
        specsInput.split(',').forEach((pair) => {
          const parts = pair.split(':');
          if (parts.length === 2) {
            specifications[parts[0].trim()] = parts[1].trim();
          }
        });
      }

      const defaultImage = imageUrl.trim() || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80';

      await api.post('/api/products', {
        name,
        price,
        discount,
        description: description || `${name} premium specification model.`,
        brand,
        category,
        subcategory,
        images: [defaultImage],
        stock,
        specifications
      });

      onShowToast('Product created successfully!', 'success');
      setShowAddForm(false);
      
      // Clear fields
      setName('');
      setPrice('');
      setDiscount('0');
      setDescription('');
      setBrand('');
      setImageUrl('');
      setStock('');
      setSpecsInput('');

      loadSellerData();
    } catch (err: any) {
      onShowToast(err.response?.data?.message || 'Failed to add product', 'info');
    } finally {
      setFormSubmitLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`/api/products/${productId}`);
      onShowToast('Listing deleted successfully', 'success');
      loadSellerData();
    } catch (err: any) {
      onShowToast(err.response?.data?.message || 'Failed to delete listing', 'info');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await api.put(`/api/orders/${orderId}/status`, { status });
      onShowToast(`Order updated to ${status}!`, 'success');
      loadSellerData();
    } catch (err: any) {
      onShowToast(err.response?.data?.message || 'Failed to update order status', 'info');
    }
  };

  if (!userInfo || userInfo.role !== 'seller') return null;

  // Compute metrics
  const totalSellerSales = orders
    .filter((o) => o.isPaid)
    .reduce((acc, order) => {
      // Sum value of items belonging to this seller in paid orders
      const sellerItemsTotal = order.orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      return acc + sellerItemsTotal;
    }, 0);

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className={`p-6 rounded-3xl border flex items-center justify-between ${
          darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
        }`}>
          <div className="space-y-1">
            <span className="text-xs text-zinc-400">Seller Revenue</span>
            <h3 className="text-2xl font-black text-violet-500">${totalSellerSales.toFixed(2)}</h3>
          </div>
          <div className="p-3 bg-violet-500/10 text-violet-500 rounded-full"><DollarSign className="w-6 h-6" /></div>
        </div>

        <div className={`p-6 rounded-3xl border flex items-center justify-between ${
          darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
        }`}>
          <div className="space-y-1">
            <span className="text-xs text-zinc-400">Total Listings</span>
            <h3 className="text-2xl font-black">{products.length} Items</h3>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-full"><Package className="w-6 h-6" /></div>
        </div>

        <div className={`p-6 rounded-3xl border flex items-center justify-between ${
          darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
        }`}>
          <div className="space-y-1">
            <span className="text-xs text-zinc-400">Active Orders</span>
            <h3 className="text-2xl font-black">{orders.length}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-full"><ClipboardList className="w-6 h-6" /></div>
        </div>
      </section>

      {/* Control center menu */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex gap-2 text-xs font-bold">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2 rounded-lg border ${
              activeTab === 'inventory' ? 'border-violet-500 bg-violet-500/5 text-violet-500' : darkMode ? 'border-zinc-800' : 'border-zinc-200 bg-white'
            }`}
          >
            Manage Inventory
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg border ${
              activeTab === 'orders' ? 'border-violet-500 bg-violet-500/5 text-violet-500' : darkMode ? 'border-zinc-800' : 'border-zinc-200 bg-white'
            }`}
          >
            Customer Orders
          </button>
        </div>

        {activeTab === 'inventory' && !showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        )}
      </div>

      <main className="space-y-6">
        {/* Inventory Tab Panel */}
        {activeTab === 'inventory' && (
          <>
            {showAddForm && (
              <div className={`p-6 sm:p-8 rounded-3xl border space-y-6 max-w-2xl mx-auto ${
                darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
              }`}>
                <div className="flex justify-between items-center border-b dark:border-zinc-850 pb-3">
                  <h3 className="font-bold text-base">Add New Listing</h3>
                  <button onClick={() => setShowAddForm(false)}><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Product Name *</label>
                      <input
                        type="text"
                        placeholder="iPhone 15 Pro"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className={`w-full px-3 py-2 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400">Brand *</label>
                      <input
                        type="text"
                        placeholder="Apple"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        required
                        className={`w-full px-3 py-2 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Price ($) *</label>
                      <input
                        type="number"
                        placeholder="999"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required
                        className={`w-full px-3 py-2 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400">Discount (%)</label>
                      <input
                        type="number"
                        placeholder="10"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400">Stock Availability *</label>
                      <input
                        type="number"
                        placeholder="50"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        required
                        className={`w-full px-3 py-2 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-400">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <option value="Electronics">Electronics</option>
                        <option value="Fashion">Fashion</option>
                        <option value="Home & Furniture">Home & Furniture</option>
                        <option value="Grocery">Grocery</option>
                        <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-400">Subcategory</label>
                      <input
                        type="text"
                        placeholder="Mobiles"
                        value={subcategory}
                        onChange={(e) => setSubcategory(e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg border outline-none ${
                          darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400">Unsplash Product Image URL</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400">Specifications (Format comma-separated key:value, e.g. "RAM:8GB,Storage:256GB")</label>
                    <input
                      type="text"
                      placeholder="RAM:8GB,Storage:256GB"
                      value={specsInput}
                      onChange={(e) => setSpecsInput(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                      }`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-400">Description</label>
                    <textarea
                      rows={3}
                      placeholder="Product details..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border outline-none ${
                        darkMode ? 'bg-zinc-900 border-zinc-850 text-zinc-100' : 'bg-white border-zinc-200'
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={formSubmitLoading}
                    className="w-full bg-violet-600 hover:bg-violet-750 text-white font-semibold py-2.5 rounded-lg"
                  >
                    {formSubmitLoading ? 'Creating...' : 'Submit Product Listing'}
                  </button>
                </form>
              </div>
            )}

            {/* Seller Catalog table */}
            <div className={`rounded-3xl border overflow-x-auto ${
              darkMode ? 'glass-panel border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900/50 uppercase tracking-wider text-zinc-400 font-bold">
                    <th className="p-4">Product Info</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-zinc-850">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-zinc-400">No products uploaded.</td>
                    </tr>
                  ) : (
                    products.map((p) => (
                      <tr key={p._id} className="hover:bg-zinc-800/10 transition-colors">
                        <td className="p-4 flex gap-3 items-center">
                          <img src={p.images[0]} className="w-10 h-10 object-cover rounded-md bg-zinc-900 shrink-0" alt="" />
                          <div className="font-bold max-w-xs truncate">{p.name}</div>
                        </td>
                        <td className="p-4">{p.category}</td>
                        <td className="p-4 font-semibold">${p.price.toFixed(2)}</td>
                        <td className="p-4">{p.stock} units</td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="p-1.5 hover:bg-red-500/10 text-red-500 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Orders Tab Panel */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-xs text-zinc-400">No customer orders contain your inventory items yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className={`p-6 rounded-3xl border space-y-4 text-xs ${
                      darkMode ? 'glass-panel border-zinc-850' : 'bg-white border-zinc-200'
                    }`}
                  >
                    <div className="flex justify-between border-b dark:border-zinc-850 pb-2 font-bold text-zinc-400">
                      <span>Order ID: <span className="font-mono uppercase text-violet-500">{order._id}</span></span>
                      <span>Customer: {typeof order.user === 'object' ? order.user.name : 'Registered Buyer'}</span>
                    </div>

                    <div className="space-y-2">
                      {order.orderItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <span className="font-semibold">{item.name} (Qty {item.quantity})</span>
                          <span>${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2 border-t dark:border-zinc-850">
                      <div className="flex gap-4">
                        <span className="font-semibold text-zinc-400">Status: <span className="text-violet-500 uppercase">{order.status}</span></span>
                        <span className="font-semibold text-zinc-400">Paid: <span className={order.isPaid ? 'text-emerald-500' : 'text-zinc-500'}>{order.isPaid ? 'YES' : 'NO'}</span></span>
                      </div>

                      {/* Dispatch Controls */}
                      <div className="flex gap-2">
                        {order.status === 'Pending' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'Processing')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded font-semibold"
                          >
                            Mark Processing
                          </button>
                        )}
                        {order.status === 'Processing' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'Shipped')}
                            className="bg-violet-600 hover:bg-violet-700 text-white px-3 py-1 rounded font-semibold"
                          >
                            Mark Shipped
                          </button>
                        )}
                        {order.status === 'Shipped' && (
                          <button
                            onClick={() => handleUpdateOrderStatus(order._id, 'Delivered')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded font-semibold"
                          >
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
