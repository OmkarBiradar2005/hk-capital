import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const initialForm = { name: '', description: '', gender: 'men', parent: '', isActive: true, sortOrder: 0 };

const AdminCategories = () => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [parents, setParents] = useState([]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      // fetch all categories (including inactive)
      const { data } = await api.get('/categories', { params: { all: true } });
      setCategories(data.data.categories || []);
      setParents(data.data.categories || []);
    } catch (err) {
      toast.error('Could not load categories');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const resetForm = () => { setForm(initialForm); setEditingId(null); };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || '',
      description: cat.description || '',
      gender: cat.gender || 'men',
      parent: cat.parent?._id || '',
      isActive: !!cat.isActive,
      sortOrder: cat.sortOrder || 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Name is required');
    try {
      if (editingId) {
        const { data } = await api.put(`/categories/${editingId}`, {
          ...form,
        });
        toast.success('Category updated');
      } else {
        const { data } = await api.post('/categories', { ...form });
        toast.success('Category created');
      }
      resetForm();
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? This will remove it permanently.')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const toggleActive = async (cat) => {
    try {
      await api.put(`/categories/${cat._id}`, { isActive: !cat.isActive });
      toast.success(cat.isActive ? 'Category deactivated' : 'Category activated');
      fetchCategories();
    } catch (err) {
      toast.error('Could not update status');
    }
  };

  return (
    <div className="container-main py-8">
      <h1 className="section-heading">Categories</h1>

      <div className="mt-4 p-4 bg-white border">
        <h2 className="font-medium mb-2">{editingId ? 'Edit Category' : 'Add Category'}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label className="text-sm">Name</label>
            <input className="input mt-1 w-full" value={form.name} onChange={(e)=>setForm(f=>({...f,name:e.target.value}))} />
            <label className="text-sm mt-2">Description</label>
            <input className="input mt-1 w-full" value={form.description} onChange={(e)=>setForm(f=>({...f,description:e.target.value}))} />
            <div className="flex gap-2 mt-2">
              <div>
                <label className="text-sm">Gender</label>
                <select className="input mt-1" value={form.gender} onChange={(e)=>setForm(f=>({...f,gender:e.target.value}))}>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="unisex">Unisex</option>
                  <option value="all">All</option>
                </select>
              </div>
              <div>
                <label className="text-sm">Parent</label>
                <select className="input mt-1" value={form.parent} onChange={(e)=>setForm(f=>({...f,parent:e.target.value}))}>
                  <option value="">— None —</option>
                  {parents.filter(p=>!p.parent).map(p=> (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm">Active</label>
                <div className="mt-1">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={form.isActive} onChange={(e)=>setForm(f=>({...f,isActive:e.target.checked}))} />
                    <span className="text-sm">Active</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 items-start">
            <label className="text-sm">Sort Order</label>
            <input type="number" className="input" value={form.sortOrder} onChange={(e)=>setForm(f=>({...f,sortOrder: Number(e.target.value||0)}))} />
            <div className="mt-auto flex gap-2">
              <button className="btn-primary" type="submit">{editingId ? 'Update' : 'Create'}</button>
              <button type="button" className="btn-outline" onClick={resetForm}>Reset</button>
            </div>
          </div>
        </form>
      </div>

      <div className="mt-6">
        {loading ? (
          <div>Loading categories...</div>
        ) : (
          <div className="grid gap-3">
            {categories.map(cat => (
              <div key={cat._id} className="p-3 bg-white border flex items-center justify-between">
                <div>
                  <div className="font-medium">{cat.name} {cat.gender ? <span className="text-xs text-brand-gray-500 ml-2">({cat.gender})</span> : null}</div>
                  <div className="text-sm text-brand-gray-500">{cat.parent ? `Parent: ${cat.parent.name}` : 'No parent'}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn-outline btn-sm" onClick={()=>handleEdit(cat)}>Edit</button>
                  <button className="btn-outline btn-sm" onClick={()=>toggleActive(cat)}>{cat.isActive ? 'Deactivate' : 'Activate'}</button>
                  <button className="btn-danger btn-sm" onClick={()=>handleDelete(cat._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCategories;

