import { useEffect, useState } from 'react';
import api from '../services/api';
import ProductCard from '../components/product/ProductCard';
import { Search } from 'lucide-react';

const DEFAULT_LIMIT = 12;

const ProductsPage = () => {
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const [page, setPage] = useState(1);
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState(0);
	const [limit] = useState(DEFAULT_LIMIT);

	const [filters, setFilters] = useState({
		search: '',
		category: '',
		gender: '',
		productType: '',
		minPrice: '',
		maxPrice: '',
		colors: '',
		sizes: '',
		brand: '',
		rating: '',
		inStock: false,
		isNewArrival: false,
		isBestSeller: false,
		isFeatured: false,
		sort: 'newest',
	});

	const buildParams = () => {
		const params = {
			page,
			limit,
			sort: filters.sort,
		};
		if (filters.search) params.search = filters.search;
		if (filters.category) params.category = filters.category;
		if (filters.gender) params.gender = filters.gender;
		if (filters.productType) params.productType = filters.productType;
		if (filters.brand) params.brand = filters.brand;
		if (filters.minPrice) params.minPrice = filters.minPrice;
		if (filters.maxPrice) params.maxPrice = filters.maxPrice;
		if (filters.colors) params.colors = filters.colors; // comma separated
		if (filters.sizes) params.sizes = filters.sizes; // comma separated
		if (filters.rating) params.rating = filters.rating;
		if (filters.inStock) params.inStock = true;
		if (filters.isNewArrival) params.isNewArrival = true;
		if (filters.isBestSeller) params.isBestSeller = true;
		if (filters.isFeatured) params.isFeatured = true;
		return params;
	};

	const fetchProducts = async () => {
		setLoading(true);
		setError(null);
		try {
			const { data } = await api.get('/products', { params: buildParams() });
			if (data?.success && data.data) {
				setProducts(data.data.products || []);
				setTotal(data.data.pagination?.total || 0);
				setPage(data.data.pagination?.page || 1);
				setPages(data.data.pagination?.pages || 1);
			} else {
				setProducts([]);
				setTotal(0);
				setPage(1);
				setPages(1);
			}
		} catch (err) {
			console.error(err);
			setError(err.response?.data?.message || err.message || 'Failed to load products');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		// Fetch whenever page or filters.sort change
		fetchProducts();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [page, filters.sort]);

	const handleApplyFilters = () => {
		setPage(1);
		fetchProducts();
	};

	const handleResetFilters = () => {
		setFilters({
			search: '',
			category: '',
			gender: '',
			productType: '',
			minPrice: '',
			maxPrice: '',
			colors: '',
			sizes: '',
			brand: '',
			rating: '',
			inStock: false,
			isNewArrival: false,
			isBestSeller: false,
			isFeatured: false,
			sort: 'newest',
		});
		setPage(1);
	};

	return (
		<div className="container-main py-8">
			<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
				<h1 className="section-heading">Products</h1>

				<div className="flex items-center gap-2 w-full md:w-80">
					<div className="relative w-full">
						<input
							value={filters.search}
							onChange={(e) => setFilters((s) => ({ ...s, search: e.target.value }))}
							onKeyDown={(e) => { if (e.key === 'Enter') handleApplyFilters(); }}
							placeholder="Search products, name or sku"
							className="input w-full pl-10"
							aria-label="Search products"
						/>
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gray-400" size={16} />
					</div>
					<button onClick={handleApplyFilters} className="btn-primary">Search</button>
				</div>
			</div>

			{/* Filters + Sort */}
			<div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
				<div className="md:col-span-1 p-4 border rounded-md">
					<h3 className="font-medium mb-3">Filters</h3>
					<div className="flex flex-col gap-2">
						<input value={filters.category} onChange={(e)=>setFilters(s=>({...s, category:e.target.value}))} placeholder="Category" className="input" />
						<input value={filters.gender} onChange={(e)=>setFilters(s=>({...s, gender:e.target.value}))} placeholder="Gender (Men/Women/Unisex)" className="input" />
						<input value={filters.productType} onChange={(e)=>setFilters(s=>({...s, productType:e.target.value}))} placeholder="Product type" className="input" />
						<input value={filters.brand} onChange={(e)=>setFilters(s=>({...s, brand:e.target.value}))} placeholder="Brand" className="input" />
						<div className="flex gap-2">
							<input type="number" value={filters.minPrice} onChange={(e)=>setFilters(s=>({...s, minPrice:e.target.value}))} placeholder="Min price" className="input" />
							<input type="number" value={filters.maxPrice} onChange={(e)=>setFilters(s=>({...s, maxPrice:e.target.value}))} placeholder="Max price" className="input" />
						</div>
						<input value={filters.colors} onChange={(e)=>setFilters(s=>({...s, colors:e.target.value}))} placeholder="Colors (comma separated)" className="input" />
						<input value={filters.sizes} onChange={(e)=>setFilters(s=>({...s, sizes:e.target.value}))} placeholder="Sizes (comma separated)" className="input" />
						<select value={filters.rating} onChange={(e)=>setFilters(s=>({...s, rating:e.target.value}))} className="input">
							<option value="">Any rating</option>
							<option value="1">1+</option>
							<option value="2">2+</option>
							<option value="3">3+</option>
							<option value="4">4+</option>
							<option value="4.5">4.5+</option>
						</select>
						<label className="flex items-center gap-2"><input type="checkbox" checked={filters.inStock} onChange={(e)=>setFilters(s=>({...s, inStock:e.target.checked}))} /> In Stock</label>
						<label className="flex items-center gap-2"><input type="checkbox" checked={filters.isNewArrival} onChange={(e)=>setFilters(s=>({...s, isNewArrival:e.target.checked}))} /> New Arrival</label>
						<label className="flex items-center gap-2"><input type="checkbox" checked={filters.isBestSeller} onChange={(e)=>setFilters(s=>({...s, isBestSeller:e.target.checked}))} /> Best Seller</label>
						<label className="flex items-center gap-2"><input type="checkbox" checked={filters.isFeatured} onChange={(e)=>setFilters(s=>({...s, isFeatured:e.target.checked}))} /> Featured</label>

						<div className="flex gap-2 mt-3">
							<button onClick={handleApplyFilters} className="btn-primary flex-1">Apply</button>
							<button onClick={handleResetFilters} className="btn-ghost">Reset</button>
						</div>
					</div>
				</div>

				<div className="md:col-span-3">
					<div className="flex items-center justify-between mb-4">
						<div className="text-sm text-brand-gray-500">{total} products found</div>
						<div className="flex items-center gap-3">
							<label className="text-sm text-brand-gray-500">Sort</label>
							<select value={filters.sort} onChange={(e)=>setFilters(s=>({...s, sort:e.target.value}))} className="input">
								<option value="newest">Newest</option>
								<option value="oldest">Oldest</option>
								<option value="price-asc">Price: Low to High</option>
								<option value="price-desc">Price: High to Low</option>
								<option value="rating">Rating</option>
								<option value="bestselling">Best Selling</option>
							</select>
						</div>
					</div>

					{/* Products Grid */}
					{loading ? (
						<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
							{Array.from({ length: limit }).map((_, i) => (
								<div key={i} className="h-80 bg-brand-gray-100 animate-pulse rounded-md" />
							))}
						</div>
					) : error ? (
						<div className="p-6 border rounded-md text-red-600">Error: {error}</div>
					) : products.length === 0 ? (
						<div className="p-8 border rounded-md text-center text-brand-gray-500">No products found for the selected filters.</div>
					) : (
						<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
							{products.map((p) => (
								<ProductCard key={p._id} product={p} />
							))}
						</div>
					)}

					{/* Pagination Controls */}
					<div className="mt-6 flex items-center justify-between">
						<div>
							<button
								onClick={() => setPage((prev) => Math.max(1, prev - 1))}
								disabled={page <= 1}
								className={`px-4 py-2 rounded-md ${page <= 1 ? 'btn-disabled' : 'btn-ghost'}`}>
								Previous
							</button>
							<button
								onClick={() => setPage((prev) => Math.min(pages, prev + 1))}
								disabled={page >= pages}
								className={`ml-2 px-4 py-2 rounded-md ${page >= pages ? 'btn-disabled' : 'btn-primary'}`}>
								Next
							</button>
						</div>

						<div className="text-sm text-brand-gray-500">Page {page} of {pages}</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default ProductsPage;
