import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/product/ProductCard';
import { Search } from 'lucide-react';

const DEFAULT_LIMIT = 12;

const CategoryPage = () => {
	const { gender, subcategory } = useParams();
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [category, setCategory] = useState(null);

	const [products, setProducts] = useState([]);
	const [page, setPage] = useState(1);
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState(0);
	const [limit] = useState(DEFAULT_LIMIT);
	const [search, setSearch] = useState('');

	const fetchCategoryIfNeeded = async () => {
		if (!subcategory) return null;
		try {
			const { data } = await api.get(`/categories/${subcategory}`);
			return data.data?.category || null;
		} catch (err) {
			return null;
		}
	};

	const buildParams = (catId) => {
		const params = { page, limit, sort: 'newest' };
		if (gender) params.gender = gender;
		if (catId) params.category = catId;
		if (search) params.search = search;
		return params;
	};

	const fetchProducts = async (catId = null) => {
		setLoading(true);
		setError(null);
		try {
			const { data } = await api.get('/products', { params: buildParams(catId) });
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
		let mounted = true;
		(async () => {
			setLoading(true);
			setError(null);
			try {
				const cat = await fetchCategoryIfNeeded();
				if (!mounted) return;
				setCategory(cat);
				const catId = cat?._id || null;
				await fetchProducts(catId);
			} catch (err) {
				if (!mounted) return;
				setError('Could not load category');
			} finally {
				if (mounted) setLoading(false);
			}
		})();
		return () => { mounted = false; };
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [gender, subcategory, page]);

	const handleSearch = async (e) => {
		e.preventDefault();
		setPage(1);
		const catId = category?._id || null;
		await fetchProducts(catId);
	};

	const title = () => {
		if (category) return `${category.name} ${gender ? `- ${gender}` : ''}`;
		if (gender && subcategory) return `${subcategory} - ${gender}`;
		if (gender) return `${gender.charAt(0).toUpperCase() + gender.slice(1)} Products`;
		return 'Products';
	};

	return (
		<div className="container-main py-8">
			<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
				<h1 className="section-heading">{title()}</h1>

				<div className="flex items-center gap-2 w-full md:w-80">
					<form onSubmit={handleSearch} className="flex items-center w-full">
						<div className="relative w-full">
							<input
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(e); }}
								placeholder="Search within category"
								className="input w-full pl-10"
								aria-label="Search products"
							/>
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gray-400" size={16} />
						</div>
						<button className="btn-primary ml-2">Search</button>
					</form>
				</div>
			</div>

			<div className="mt-6">
				{loading ? (
					<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
						{Array.from({ length: limit }).map((_, i) => (
							<div key={i} className="h-80 bg-brand-gray-100 animate-pulse rounded-md" />
						))}
					</div>
				) : error ? (
					<div className="p-6 border rounded-md text-red-600">Error: {error}</div>
				) : products.length === 0 ? (
					<div className="p-8 border rounded-md text-center text-brand-gray-500">No products found.</div>
				) : (
					<>
						<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
							{products.map((p) => (
								<ProductCard key={p._id} product={p} />
							))}
						</div>

						<div className="mt-6 flex items-center justify-between">
							<div>
								<button
									onClick={() => setPage((prev) => Math.max(1, prev - 1))}
									disabled={page <= 1}
									className={`px-4 py-2 rounded-md ${page <= 1 ? 'btn-disabled' : 'btn-ghost'}`}
								>
									Previous
								</button>
								<button
									onClick={() => setPage((prev) => Math.min(pages, prev + 1))}
									disabled={page >= pages}
									className={`ml-2 px-4 py-2 rounded-md ${page >= pages ? 'btn-disabled' : 'btn-primary'}`}
								>
									Next
								</button>
							</div>

							<div className="text-sm text-brand-gray-500">Page {page} of {pages}</div>
						</div>
					</>
				)}
			</div>
		</div>
	);
};

export default CategoryPage;
