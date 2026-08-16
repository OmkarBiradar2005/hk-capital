import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatPrice, getPrimaryImage, formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, subtitle }) => (
	<div className="p-4 bg-white border border-brand-gray-100">
		<div className="text-xs text-brand-gray-500">{title}</div>
		<div className="text-2xl font-bold mt-2">{value}</div>
		{subtitle && <div className="text-sm text-brand-gray-500 mt-1">{subtitle}</div>}
	</div>
);

const AdminDashboard = () => {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [stats, setStats] = useState(null);
	const [recentProducts, setRecentProducts] = useState([]);
	const [lowStockVariants, setLowStockVariants] = useState([]);

	useEffect(() => {
		const fetchData = async () => {
			try {
				setLoading(true);
				setError('');
				const [{ data: dashRes }, { data: invRes }] = await Promise.all([
					api.get('/admin/dashboard'),
					api.get('/admin/inventory?status=low'),
				]);

				setStats(dashRes.data.stats || {});
				setRecentProducts(dashRes.data.recentProducts || []);

				// Build low-stock variants list from inventory products
				const products = invRes.data.products || [];
				const variants = [];
				products.forEach((p) => {
					(p.variants || []).forEach((v) => {
						if (typeof v.stock === 'number' && v.stock <= 5) {
							variants.push({ productId: p._id, name: p.name, color: v.color, size: v.size, stock: v.stock, slug: p.slug });
						}
					});
				});
				setLowStockVariants(variants);

			} catch (err) {
				console.error(err);
				setError(err.response?.data?.message || 'Could not load dashboard data');
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, []);

	if (loading) return <div className="container-main py-20">Loading dashboard...</div>;
	if (error) return <div className="container-main py-20 text-center text-red-600">{error}</div>;

	return (
		<div className="container-main py-8">
			<div className="flex flex-col lg:flex-row gap-6 mb-6">
				<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 flex-1">
					<StatCard title="Total Products" value={stats.totalProducts ?? 0} />
					<StatCard title="Products In Stock" value={(stats.totalProducts - (stats.outOfStockProducts || 0)) ?? 0} />
					<StatCard title="Products Out of Stock" value={stats.outOfStockProducts ?? 0} />
					<StatCard title="Total Customers" value={stats.totalCustomers ?? 0} />
					<StatCard title="Total Orders" value={stats.totalOrders ?? 0} />
					<StatCard title="Total Revenue" value={formatPrice(stats.totalRevenue || 0)} />
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 p-4 bg-white border border-brand-gray-100">
					<div className="flex items-center justify-between mb-4">
						<h2 className="font-semibold">Recent Products</h2>
						<div className="flex gap-2">
							<Link to="/admin/products/add" className="btn-primary btn-sm">Add Product</Link>
							<Link to="/admin/products" className="btn-outline btn-sm">Manage Products</Link>
						</div>
					</div>

					{recentProducts.length === 0 ? (
						<div className="text-brand-gray-500">No recent products</div>
					) : (
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							{recentProducts.map((p) => (
								<Link key={p._id} to={`/admin/products/edit/${p._id}`} className="flex items-center gap-4 p-3 border border-brand-gray-100 hover:shadow-sm">
									<img src={getPrimaryImage(p.images)} alt={p.name} className="w-16 h-16 object-cover" />
									<div>
										<div className="font-medium">{p.name}</div>
										<div className="text-sm text-brand-gray-600">{formatPrice(p.price || 0)}</div>
										<div className="text-sm mt-1">{p.totalStock > 0 ? 'In stock' : 'Out of stock'}</div>
									</div>
								</Link>
							))}
						</div>
					)}
				</div>

				<div className="p-4 bg-white border border-brand-gray-100">
					<h3 className="font-semibold mb-3">Low Stock</h3>
					{lowStockVariants.length === 0 ? (
						<div className="text-brand-gray-500">No low-stock products</div>
					) : (
						<div className="space-y-2">
							{lowStockVariants.map((v, idx) => (
								<div key={`${v.productId}-${v.color}-${v.size}-${idx}`} className="flex items-center justify-between p-2 border border-brand-gray-100">
									<div>
										<Link to={`/admin/products/edit/${v.productId}`} className="font-medium">{v.name}</Link>
										<div className="text-sm text-brand-gray-600">{v.color} / {v.size}</div>
									</div>
									<div className={`font-semibold ${v.stock === 0 ? 'text-red-600' : 'text-orange-600'}`}>{v.stock}</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default AdminDashboard;
