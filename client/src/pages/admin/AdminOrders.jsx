import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  'new', 'contacted', 'confirmed', 'processing', 'ready', 'shipped', 'delivered', 'completed', 'cancelled', 'returned'
];

const AdminOrders = () => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = { page, limit };
      if (status) params.status = status;
      if (query) params.q = query;
      const { data } = await api.get('/orders', { params });
      setOrders(data.data.orders || []);
    } catch (err) {
      toast.error('Could not load orders');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [page, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchOrders();
  };

  const changeStatus = async (orderId, newStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { orderStatus: newStatus });
      setOrders((prev) => prev.map((o) => o._id === orderId ? data.data.order : o));
      toast.success('Order status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  if (loading) return <div className="container-main py-20">Loading orders...</div>;

  return (
    <div className="container-main py-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="section-heading">Orders</h1>
        <div className="flex gap-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input placeholder="Search by name or order number" value={query} onChange={(e)=>setQuery(e.target.value)} className="input" />
            <button className="btn-primary">Search</button>
          </form>
          <select value={status} onChange={(e)=>setStatus(e.target.value)} className="input">
            <option value="">All</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {orders.length === 0 && <div className="text-brand-gray-500">No orders found.</div>}
        {orders.map((o) => (
          <div key={o._id} className="bg-white border p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{o.orderNumber} — {o.customerName || (o.customer && o.customer.name) || 'Guest'}</div>
                <div className="text-xs text-brand-gray-500">{o.customerEmail || (o.customer && o.customer.email) || ''} {o.customerPhone || (o.customer && o.customer.phone) || ''}</div>
              </div>
              <div className="text-sm">Total: ₹{o.total}</div>
            </div>

            <div className="mt-3">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-brand-gray-500">
                    <th className="p-2">Item</th>
                    <th className="p-2">Qty</th>
                    <th className="p-2">Price</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {o.items.map((it, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="p-2">{it.name} {it.color ? `(${it.color}${it.size?'/'+it.size:''})` : ''}</td>
                      <td className="p-2">{it.quantity}</td>
                      <td className="p-2">₹{it.price}</td>
                      <td className="p-2">-</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="text-xs text-brand-gray-500">Placed: {new Date(o.createdAt).toLocaleString()}</div>
              <div className="flex items-center gap-2">
                <select value={o.orderStatus} onChange={(e)=>changeStatus(o._id, e.target.value)} className="input">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={()=>window.location.href = `/admin/orders/${o._id}`} className="btn-outline btn-sm">Open</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOrders;

