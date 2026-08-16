import { useMemo } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { X, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice, resolveImageUrl } from '../utils/helpers';
import { openWhatsAppCartOrder } from '../utils/whatsapp';

const CartPage = () => {
	const { items, loading, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();
	const { isAuthenticated } = useAuth();

	const subtotal = useMemo(() => {
		return items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
	}, [items]);

	const handleDecrease = (item, idx) => {
		const newQty = Math.max(1, (item.quantity || 1) - 1);
		const id = isAuthenticated ? item._id : idx;
		updateQuantity(id, newQty);
	};

	const handleIncrease = (item, idx) => {
		const maxStock = item.maxStock ?? item.availableStock ?? (item.product?.totalStock ?? Infinity);
		if ((item.quantity || 1) >= maxStock) {
			toast.error(`Only ${maxStock} items available in this variant`);
			return;
		}
		const newQty = Math.min(maxStock, (item.quantity || 1) + 1);
		const id = isAuthenticated ? item._id : idx;
		updateQuantity(id, newQty);
	};

	const handleRemove = (item, idx) => {
		const id = isAuthenticated ? item._id : idx;
		removeFromCart(id);
	};

	if (loading) {
		return (
			<div className="container-main py-20">
				<div className="animate-pulse">
					<div className="h-8 bg-brand-gray-100 w-48 mb-6" />
					<div className="space-y-3">
						<div className="h-24 bg-brand-gray-100 rounded" />
						<div className="h-24 bg-brand-gray-100 rounded" />
					</div>
				</div>
			</div>
		);
	}

	if (!items || items.length === 0) {
		return (
			<div className="container-main py-20 text-center">
				<h1 className="section-heading">Your Cart is Empty</h1>
				<p className="text-brand-gray-500 mt-4">Explore our latest clothing and footwear collection.</p>
				<Link to="/products" className="btn-primary inline-flex mt-6">CONTINUE SHOPPING</Link>
			</div>
		);
	}

	return (
		<div className="container-main py-10 md:py-16">
			<h1 className="section-heading mb-6">Your Cart</h1>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 space-y-4">
					{items.map((item, idx) => {
						const image = resolveImageUrl(item.image || item.product?.images?.[0]?.url, '/placeholder.jpg');
						const maxStock = item.maxStock ?? item.availableStock ?? (item.product?.totalStock ?? 0);
						return (
							<div key={item._id || `${item.product}-${idx}`} className="flex gap-4 items-start p-4 border rounded-md">
								<img src={image} alt={item.name} className="w-28 h-28 object-cover rounded" />

								<div className="flex-1">
									<div className="flex items-start justify-between">
										<div>
											<h3 className="font-medium text-base">{item.name}</h3>
											<p className="text-xs text-brand-gray-500 mt-1">{item.brand}</p>
										</div>
										<button onClick={() => handleRemove(item, idx)} className="text-brand-gray-400 hover:text-red-600">
											<X />
										</button>
									</div>

									<div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-brand-gray-600">
										<div>Color: <span className="text-brand-black ml-1">{item.color}</span></div>
										<div>Size: <span className="text-brand-black ml-1">{item.size}</span></div>
									</div>

									<div className="mt-4 flex items-center justify-between">
										<div className="flex items-center gap-2">
											<button onClick={() => handleDecrease(item, idx)} className="w-9 h-9 border flex items-center justify-center">
												<Minus />
											</button>
											<div className="w-12 text-center">{item.quantity}</div>
											<button onClick={() => handleIncrease(item, idx)} className="w-9 h-9 border flex items-center justify-center">
												<Plus />
											</button>
											<div className="text-sm text-brand-gray-500 ml-4">Unit: {formatPrice(item.price)}</div>
										</div>

										<div className="text-right">
											<div className="font-medium">{formatPrice((item.price || 0) * (item.quantity || 0))}</div>
											<div className="text-xs text-brand-gray-500">{item.quantity} × {formatPrice(item.price)}</div>
										</div>
									</div>

									<div className="mt-2 text-sm text-gray-600">
										{maxStock <= 5 ? (
											<span className="text-red-600">Only {maxStock} left</span>
										) : (
											<span className="text-green-700">In stock</span>
										)}
									</div>
								</div>
							</div>
						);
					})}
				</div>

				<aside className="p-4 border rounded-md">
					<h3 className="font-medium mb-3">Order Summary</h3>
					<div className="flex justify-between text-sm text-brand-gray-600 mb-2">
						<div>Subtotal ({cartCount} items)</div>
						<div>{formatPrice(subtotal)}</div>
					</div>

					<div className="border-t border-brand-gray-100 mt-3 pt-3">
						<div className="flex justify-between items-center mb-3">
							<div className="text-sm font-medium">Estimated Total</div>
							<div className="text-lg font-semibold">{formatPrice(subtotal)}</div>
						</div>

						<button onClick={() => openWhatsAppCartOrder(items)} className="btn-gold w-full py-3">ORDER ALL ON WHATSAPP</button>

						<Link to="/products" className="btn-ghost w-full mt-3 text-center">Continue Shopping</Link>
					</div>
				</aside>
			</div>
		</div>
	);
};

export default CartPage;
