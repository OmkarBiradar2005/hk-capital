import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatPrice, getPrimaryImage } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminProducts = () => {
	const [loading, setLoading] = useState(true);
	const [products, setProducts] = useState([]);
	const [query, setQuery] = useState('');
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);

	const fetchProducts = async (q = '', p = 1) => {
		try {
			setLoading(true);
			const { data } = await api.get('/admin/products', { params: { q, page: p, limit: 20 } });
			setProducts(data.data.products || []);
			setTotalPages(data.data.pagination?.pages || 1);
		} catch (err) {
			toast.error('Could not load products');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => { fetchProducts(); }, []);

	const handleSearch = (e) => {
		e.preventDefault();
		fetchProducts(query, 1);
	};

	const handleDelete = async (id) => {
		if (!window.confirm('Are you sure you want to delete this product?')) return;
		try {
			await api.delete(`/products/${id}`);
			toast.success('Product deleted');
			fetchProducts(query, page);
		} catch (err) {
			toast.error(err.response?.data?.message || 'Could not delete product');
		}
	};

	if (loading) return <div className="container-main py-20">Loading products...</div>;

	return (
		<div className="container-main py-8">
			<div className="flex items-center justify-between mb-4">
				<h1 className="section-heading">Products</h1>
				<div className="flex gap-2">
					<Link to="/admin/products/add" className="btn-primary">Add Product</Link>
				</div>
			</div>

			<form onSubmit={handleSearch} className="mb-4 flex gap-2">
				<input placeholder="Search by name, brand, SKU" value={query} onChange={(e) => setQuery(e.target.value)} className="input flex-grow" />
				<button className="btn-primary">Search</button>
			</form>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
				{products.map((p) => (
					<div key={p._id} className="p-3 bg-white border border-brand-gray-100">
						<div className="flex items-center gap-3">
							<img src={getPrimaryImage(p.images)} alt={p.name} className="w-20 h-20 object-cover" />
							<div className="flex-1">
								<div className="font-medium">{p.name}</div>
								<div className="text-sm text-brand-gray-600">{p.brand} • {p.gender}</div>
								<div className="text-sm">{formatPrice(p.price)}</div>
								<div className="text-sm">Stock: {p.totalStock}</div>
							</div>
						</div>
						<div className="mt-3 flex items-center justify-end gap-2">
							<Link to={`/admin/products/edit/${p._id}`} className="btn-outline btn-sm">Edit</Link>
							<button onClick={() => handleDelete(p._id)} className="btn-danger btn-sm">Delete</button>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};

export default AdminProducts;
