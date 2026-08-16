import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { getStockStatus } from '../../utils/helpers';

const AdminInventory = () => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, low, out

  const fetchInventory = async (q = '', status = 'all') => {
    try {
      setLoading(true);
      const params = {};
      if (q) params.q = q;
      if (status === 'low') params.status = 'low';
      if (status === 'out') params.status = 'out';
      const { data } = await api.get('/admin/inventory', { params });
      setProducts(data.data.products || []);
    } catch (err) {
      toast.error('Could not load inventory');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchInventory(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInventory(query, filter);
  };

  const handleFilterChange = (val) => {
    setFilter(val);
    fetchInventory(query, val);
  };

  const handleStockChange = (productId, variantIndex, value) => {
    setProducts((prev) => prev.map((p) => {
      if (p._id !== productId) return p;
      const pv = { ...p };
      pv.variants = pv.variants.map((v, i) => i === variantIndex ? { ...v, stock: Number(value) } : v);
      return pv;
    }));
  };

  const saveVariantStock = async (product) => {
    try {
      const { data } = await api.put(`/products/${product._id}`, { variants: product.variants });
      toast.success('Stock updated');
      // update local product entry with returned product
      setProducts((prev) => prev.map((p) => p._id === product._id ? data.data.product : p));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update stock');
    }
  };

  if (loading) return <div className="container-main py-20">Loading inventory...</div>;

  return (
    <div className="container-main py-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="section-heading">Inventory</h1>
        <div className="flex gap-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input placeholder="Search name, sku, brand" value={query} onChange={(e)=>setQuery(e.target.value)} className="input" />
            <button className="btn-primary">Search</button>
          </form>
          <select value={filter} onChange={(e)=>handleFilterChange(e.target.value)} className="input">
            <option value="all">All</option>
            <option value="low">Low stock (≤5)</option>
            <option value="out">Out of stock</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {products.length === 0 && <div className="text-brand-gray-500">No products found.</div>}
        {products.map((p) => (
          <div key={p._id} className="bg-white border p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{p.name} <span className="text-sm text-brand-gray-500">({p.brand})</span></div>
                <div className="text-xs text-brand-gray-500">SKU: {p.sku || '—'}</div>
              </div>
              <div className="text-sm">Total Stock: {p.totalStock}</div>
            </div>

            <div className="mt-3 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-brand-gray-500">
                    <th className="p-2">Color</th>
                    <th className="p-2">Size</th>
                    <th className="p-2">SKU</th>
                    <th className="p-2">Stock</th>
                    <th className="p-2">Status</th>
                    <th className="p-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {p.variants?.map((v, idx) => {
                    const status = getStockStatus(v.stock);
                    return (
                      <tr key={`${p._id}-${v.color}-${v.size}-${idx}`} className="border-t">
                        <td className="p-2 align-top">{v.color}</td>
                        <td className="p-2 align-top">{v.size}</td>
                        <td className="p-2 align-top">{v.sku || '-'}</td>
                        <td className="p-2 align-top">
                          <input type="number" value={v.stock} onChange={(e)=>handleStockChange(p._id, idx, e.target.value)} className="input w-28" />
                        </td>
                        <td className="p-2 align-top">
                          <span className={status.available ? 'text-green-700' : 'text-red-600'}>{status.label}</span>
                        </td>
                        <td className="p-2 align-top">
                          <button onClick={()=>saveVariantStock(p)} className="btn-primary btn-sm">Save</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminInventory;

