import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const AccountPage = () => {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const [orders, setOrders] = useState(null);

	useEffect(() => {
		const fetchOrders = async () => {
			try {
				const { data } = await api.get('/orders/my');
				setOrders(data.data.orders || []);
			} catch (err) {
				setOrders([]);
			}
		};
		fetchOrders();
	}, []);

	const handleLogout = () => {
		logout();
		toast.success('Logged out');
		navigate('/');
	};

	return (
		<div className="container-main py-10">
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="p-6 border border-brand-gray-100">
					<h2 className="font-semibold mb-2">Account</h2>
					<div className="text-sm text-brand-gray-600">Name</div>
					<div className="mb-3">{user?.name}</div>
					<div className="text-sm text-brand-gray-600">Email</div>
					<div className="mb-3">{user?.email}</div>
					<button onClick={handleLogout} className="btn-outline mt-4">Logout</button>
				</div>

				<div className="lg:col-span-2 p-6 border border-brand-gray-100">
					<h2 className="font-semibold mb-4">Orders</h2>
					{orders === null ? (
						<div>Loading orders...</div>
					) : orders.length === 0 ? (
						<div className="text-brand-gray-500">No orders yet. Orders will appear here once placed.</div>
					) : (
						<div className="space-y-4">
							{orders.map((o) => (
								<div key={o._id} className="p-3 border border-brand-gray-100">
									<div className="flex justify-between items-center">
										<div>
											<div className="font-medium">Order #{o._id}</div>
											<div className="text-sm text-brand-gray-500">{new Date(o.createdAt).toLocaleString()}</div>
										</div>
										<div className="font-semibold">₹{o.total}</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default AccountPage;
