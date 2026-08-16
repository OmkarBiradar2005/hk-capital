import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { resolveImageUrl } from '../../utils/helpers';

const emptyProduct = {
	name: '',
	brand: '',
	sku: '',
	description: '',
	gender: 'men',
	category: '',
	productType: 'clothing',
	price: 0,
	originalPrice: 0,
	isNewArrival: false,
	isBestSeller: false,
	isFeatured: false,
	colors: [],
	sizes: [],
	variants: [],
	images: [],
};

const AdminProductForm = () => {
	const { id } = useParams();
	const navigate = useNavigate();

	const [product, setProduct] = useState(emptyProduct);
	const [categories, setCategories] = useState([]);
	const [loading, setLoading] = useState(false);
	const [loadingCategories, setLoadingCategories] = useState(true);
	const [uploading, setUploading] = useState(false);

	// --------------------------------------------------
	// LOAD PRODUCT + CATEGORIES
	// --------------------------------------------------
	useEffect(() => {
		fetchCategories();

		if (id) {
			fetchProduct();
		}
	}, [id]);

	// --------------------------------------------------
	// FETCH CATEGORIES
	// --------------------------------------------------
	const fetchCategories = async () => {
		try {
			setLoadingCategories(true);

			const { data } = await api.get('/categories');

			console.log('Categories API response:', data);

			// Handle your API response structure
			const categoryList =
				data?.data?.categories ||
				data?.data ||
				data?.categories ||
				[];

			setCategories(Array.isArray(categoryList) ? categoryList : []);
		} catch (err) {
			console.error('Category loading error:', err);
			toast.error(
				err.response?.data?.message ||
				'Could not load categories'
			);
		} finally {
			setLoadingCategories(false);
		}
	};

	// --------------------------------------------------
	// FETCH PRODUCT FOR EDIT
	// --------------------------------------------------
	const fetchProduct = async () => {
		try {
			setLoading(true);

			const { data } = await api.get(`/admin/product/${id}`);

			const fetchedProduct = data.data.product;

			setProduct({
				...emptyProduct,
				...fetchedProduct,

				// Make sure category becomes an ID string
				category:
					typeof fetchedProduct.category === 'object'
						? fetchedProduct.category?._id
						: fetchedProduct.category,
			});
		} catch (err) {
			console.error(err);
			toast.error('Could not load product');
		} finally {
			setLoading(false);
		}
	};

	// --------------------------------------------------
	// COLOR
	// --------------------------------------------------
	const handleAddColor = () => {
		const val = prompt('Enter color name');

		if (!val) return;

		const color = val.trim();

		if (!color) return;

		if ((product.colors || []).includes(color)) {
			return toast.error('Duplicate color');
		}

		setProduct((p) => ({
			...p,
			colors: [...(p.colors || []), color],
		}));
	};

	const handleRemoveColor = (color) => {
		setProduct((p) => ({
			...p,
			colors: (p.colors || []).filter((x) => x !== color),
		}));
	};

	// --------------------------------------------------
	// SIZE
	// --------------------------------------------------
	const handleAddSize = () => {
		const val = prompt('Enter size');

		if (!val) return;

		const size = val.trim();

		if (!size) return;

		if ((product.sizes || []).includes(size)) {
			return toast.error('Duplicate size');
		}

		setProduct((p) => ({
			...p,
			sizes: [...(p.sizes || []), size],
		}));
	};

	const handleRemoveSize = (size) => {
		setProduct((p) => ({
			...p,
			sizes: (p.sizes || []).filter((x) => x !== size),
		}));
	};

	// --------------------------------------------------
	// GENERATE VARIANTS
	// --------------------------------------------------
	const syncVariants = () => {
		const colors = product.colors || [];
		const sizes = product.sizes || [];

		if (colors.length === 0) {
			return toast.error('Add at least one color');
		}

		if (sizes.length === 0) {
			return toast.error('Add at least one size');
		}

		const variants = [];

		colors.forEach((color) => {
			sizes.forEach((size) => {
				const existing = (product.variants || []).find(
					(v) =>
						v.color === color &&
						v.size === size
				);

				variants.push(
					existing || {
						color,
						size,
						stock: 0,
						sku: '',
					}
				);
			});
		});

		setProduct((p) => ({
			...p,
			variants,
		}));

		toast.success('Variants generated');
	};

	// --------------------------------------------------
	// IMAGE UPLOAD
	// --------------------------------------------------
	const handleImageUpload = async (e) => {
		const file = e.target.files[0];

		if (!file) return;

		const form = new FormData();

		form.append('image', file);

		try {
			setUploading(true);

			const { data } = await api.post(
				'/admin/upload',
				form
			);

			const img = data.data.image;

			setProduct((p) => ({
				...p,
				images: [
					...(p.images || []),
					img,
				],
			}));

			toast.success(
				data.message || 'Image uploaded'
			);

			// Reset file input
			e.target.value = '';
		} catch (err) {
			console.error(err);

			const msg =
				err.response?.data?.message ||
				err.message ||
				'Upload failed';

			toast.error(
				`Image upload failed: ${msg}`
			);
		} finally {
			setUploading(false);
		}
	};

	// --------------------------------------------------
	// DELETE IMAGE
	// --------------------------------------------------
	const handleDeleteImage = async (img) => {
		if (
			!window.confirm(
				'Delete this image? This will remove it from the product.'
			)
		) {
			return;
		}

		try {
			setUploading(true);

			if (id) {
				const { data } = await api.delete(
					`/admin/product/${id}/image/${encodeURIComponent(
						img.publicId
					)}`
				);

				setProduct((p) => ({
					...p,
					images: data.data.images,
				}));

				toast.success('Image removed');
			} else {
				await api.delete(
					`/admin/upload/${encodeURIComponent(
						img.publicId
					)}`
				);

				setProduct((p) => ({
					...p,
					images: (p.images || []).filter(
						(i) =>
							i.publicId !==
							img.publicId
					),
				}));

				toast.success('Image deleted');
			}
		} catch (err) {
			console.error(err);

			toast.error(
				err.response?.data?.message ||
				'Could not delete image'
			);
		} finally {
			setUploading(false);
		}
	};

	// --------------------------------------------------
	// SUBMIT
	// --------------------------------------------------
	const handleSubmit = async (e) => {
		e.preventDefault();

		// Basic validation
		if (!product.name.trim()) {
			return toast.error(
				'Product name is required'
			);
		}

		if (!product.description.trim()) {
			return toast.error(
				'Description is required'
			);
		}

		if (!product.category) {
			return toast.error(
				'Please select a category'
			);
		}

		if (!product.price || product.price <= 0) {
			return toast.error(
				'Price must be greater than 0'
			);
		}

		if (
			(product.variants || []).some(
				(v) =>
					!Number.isInteger(
						Number(v.stock)
					) ||
					Number(v.stock) < 0
			)
		) {
			return toast.error(
				'Variant stock must be non-negative integers'
			);
		}

		try {
			setLoading(true);

			// Make sure category is an ID
			const payload = {
				...product,
				category:
					typeof product.category === 'object'
						? product.category._id
						: product.category,
			};

			console.log(
				'Product being submitted:',
				payload
			);

			if (id) {
				await api.put(
					`/products/${id}`,
					payload
				);

				toast.success(
					'Product updated successfully'
				);
			} else {
				await api.post(
					'/products',
					payload
				);

				toast.success(
					'Product created successfully'
				);
			}

			navigate('/admin/products');
		} catch (err) {
			console.error(
				'Product save error:',
				err
			);

			toast.error(
				err.response?.data?.message ||
				'Save failed'
			);
		} finally {
			setLoading(false);
		}
	};

	// --------------------------------------------------
	// LOADING
	// --------------------------------------------------
	if (loading && id) {
		return (
			<div className="container-main py-20">
				Loading product...
			</div>
		);
	}

	// --------------------------------------------------
	// UI
	// --------------------------------------------------
	return (
		<div className="container-main py-8">

			<h1 className="section-heading mb-6">
				{id ? 'Edit Product' : 'Add Product'}
			</h1>

			<form
				onSubmit={handleSubmit}
				className="space-y-6"
			>

				{/* NAME */}
				<div>
					<label className="text-sm">
						Name
					</label>

					<input
						value={product.name || ''}
						onChange={(e) =>
							setProduct((p) => ({
								...p,
								name: e.target.value,
							}))
						}
						className="input mt-1 w-full"
						placeholder="Product name"
					/>
				</div>

				{/* BRAND + SKU */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">

					<div>
						<label className="text-sm">
							Brand
						</label>

						<input
							value={product.brand || ''}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									brand: e.target.value,
								}))
							}
							className="input mt-1 w-full"
							placeholder="HK Capital"
						/>
					</div>

					<div>
						<label className="text-sm">
							SKU
						</label>

						<input
							value={product.sku || ''}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									sku: e.target.value,
								}))
							}
							className="input mt-1 w-full"
							placeholder="HK-MEN-001"
						/>
					</div>

				</div>

				{/* DESCRIPTION */}
				<div>
					<label className="text-sm">
						Description
					</label>

					<textarea
						value={
							product.description || ''
						}
						onChange={(e) =>
							setProduct((p) => ({
								...p,
								description:
									e.target.value,
							}))
						}
						className="input mt-1 w-full h-24"
						placeholder="Product description"
					/>
				</div>

				{/* CATEGORY */}
				<div>
					<label className="text-sm font-medium">
						Category *
					</label>

					<select
						value={product.category || ''}
						onChange={(e) =>
							setProduct((p) => ({
								...p,
								category:
									e.target.value,
							}))
						}
						className="input mt-1 w-full"
						disabled={loadingCategories}
					>

						<option value="">
							{loadingCategories
								? 'Loading categories...'
								: 'Select Category'}
						</option>

						{categories.map((category) => (
							<option
								key={category._id}
								value={category._id}
							>
								{category.name}
							</option>
						))}

					</select>

					{!loadingCategories &&
						categories.length === 0 && (
							<p className="text-sm text-red-600 mt-2">
								No categories found.
								Go to Admin → Categories
								and create one first.
							</p>
						)}
				</div>

				{/* GENDER + PRODUCT TYPE + PRICE */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4">

					<div>
						<label className="text-sm">
							Gender
						</label>

						<select
							value={product.gender}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									gender:
										e.target.value,
								}))
							}
							className="input mt-1 w-full"
						>
							<option value="men">
								Men
							</option>

							<option value="women">
								Women
							</option>

							<option value="unisex">
								Unisex
							</option>
						</select>
					</div>

					<div>
						<label className="text-sm">
							Product Type
						</label>

						<select
							value={
								product.productType
							}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									productType:
										e.target.value,
								}))
							}
							className="input mt-1 w-full"
						>
							<option value="clothing">
								Clothing
							</option>

							<option value="shoes">
								Shoes
							</option>

							<option value="accessories">
								Accessories
							</option>
						</select>
					</div>

					<div>
						<label className="text-sm">
							Price
						</label>

						<input
							type="number"
							min="0"
							value={
								product.price || 0
							}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									price: Number(
										e.target.value
									),
								}))
							}
							className="input mt-1 w-full"
						/>
					</div>

				</div>

				{/* ORIGINAL PRICE */}
				<div>
					<label className="text-sm">
						Original Price
					</label>

					<input
						type="number"
						min="0"
						value={
							product.originalPrice ||
							0
						}
						onChange={(e) =>
							setProduct((p) => ({
								...p,
								originalPrice:
									Number(
										e.target.value
									),
							}))
						}
						className="input mt-1 w-full"
					/>
				</div>

				{/* FLAGS */}
				<div className="flex flex-wrap gap-6">

					<label className="flex items-center gap-2">
						<input
							type="checkbox"
							checked={
								product.isNewArrival ||
								false
							}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									isNewArrival:
										e.target.checked,
								}))
							}
						/>
						New Arrival
					</label>

					<label className="flex items-center gap-2">
						<input
							type="checkbox"
							checked={
								product.isBestSeller ||
								false
							}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									isBestSeller:
										e.target.checked,
								}))
							}
						/>
						Best Seller
					</label>

					<label className="flex items-center gap-2">
						<input
							type="checkbox"
							checked={
								product.isFeatured ||
								false
							}
							onChange={(e) =>
								setProduct((p) => ({
									...p,
									isFeatured:
										e.target.checked,
								}))
							}
						/>
						Featured
					</label>

				</div>

				{/* COLORS + SIZES */}
				<div className="flex flex-wrap gap-2">

					<button
						type="button"
						onClick={handleAddColor}
						className="btn-outline"
					>
						Add Color
					</button>

					<button
						type="button"
						onClick={handleAddSize}
						className="btn-outline"
					>
						Add Size
					</button>

					<button
						type="button"
						onClick={syncVariants}
						className="btn-primary"
					>
						Generate Variants
					</button>

				</div>

				{/* COLORS */}
				<div>
					<label className="text-sm">
						Colors
					</label>

					<div className="flex gap-2 flex-wrap mt-2">

						{(product.colors || []).map(
							(color) => (
								<div
									key={color}
									className="px-3 py-1 border"
								>
									{color}

									<button
										type="button"
										onClick={() =>
											handleRemoveColor(
												color
											)
										}
										className="ml-2 text-red-500"
									>
										×
									</button>
								</div>
							)
						)}

					</div>
				</div>

				{/* SIZES */}
				<div>
					<label className="text-sm">
						Sizes
					</label>

					<div className="flex gap-2 flex-wrap mt-2">

						{(product.sizes || []).map(
							(size) => (
								<div
									key={size}
									className="px-3 py-1 border"
								>
									{size}

									<button
										type="button"
										onClick={() =>
											handleRemoveSize(
												size
											)
										}
										className="ml-2 text-red-500"
									>
										×
									</button>
								</div>
							)
						)}

					</div>
				</div>

				{/* VARIANTS */}
				<div>
					<label className="text-sm">
						Variants
					</label>

					<div className="space-y-2 mt-2">

						{(product.variants || []).map(
							(v, idx) => (
								<div
									key={`${v.color}-${v.size}-${idx}`}
									className="flex flex-wrap items-center gap-2"
								>

									<div className="w-40">
										{v.color} /{' '}
										{v.size}
									</div>

									<input
										type="number"
										min="0"
										value={
											v.stock ?? 0
										}
										onChange={(e) => {
											const val =
												Math.max(
													0,
													parseInt(
														e.target
															.value ||
															0
													)
												);

											setProduct(
												(p) => {
													const variants =
														[
															...(p.variants ||
																[]),
														];

													variants[
														idx
													] = {
														...variants[
															idx
														],
														stock: val,
													};

													return {
														...p,
														variants,
													};
												}
											);
										}}
										className="input w-32"
										placeholder="Stock"
									/>

									<input
										placeholder="Variant SKU"
										value={
											v.sku || ''
										}
										onChange={(e) => {
											const val =
												e.target
													.value;

											setProduct(
												(p) => {
													const variants =
														[
															...(p.variants ||
																[]),
														];

													variants[
														idx
													] = {
														...variants[
															idx
														],
														sku: val,
													};

													return {
														...p,
														variants,
													};
												}
											);
										}}
										className="input"
									/>

								</div>
							)
						)}

					</div>
				</div>

				{/* IMAGES */}
				<div>
					<label className="text-sm">
						Images
					</label>

					<div className="flex gap-2 items-center mt-2">

						<input
							type="file"
							accept="image/*"
							onChange={
								handleImageUpload
							}
							disabled={uploading}
						/>

						{uploading && (
							<div>
								Uploading...
							</div>
						)}

					</div>

					<div className="flex gap-2 mt-3 flex-wrap">

						{(product.images || []).map(
							(img, i) => (
								<div
									key={i}
									className="relative"
								>

									<img
										src={resolveImageUrl(
											img.url
										)}
										alt="Product"
										className="w-24 h-24 object-cover"
									/>

									<button
										type="button"
										onClick={() =>
											handleDeleteImage(
												img
											)
										}
										className="absolute top-1 right-1 bg-white px-2 py-1 text-sm border rounded"
									>
										Delete
									</button>

								</div>
							)
						)}

					</div>
				</div>

				{/* BUTTONS */}
				<div className="flex items-center gap-2">

					<button
						type="submit"
						className="btn-primary"
						disabled={
							loading ||
							uploading ||
							loadingCategories
						}
					>
						{loading
							? 'Saving...'
							: id
								? 'Update Product'
								: 'Save Product'}
					</button>

					<button
						type="button"
						onClick={() =>
							navigate(
								'/admin/products'
							)
						}
						className="btn-outline"
					>
						Cancel
					</button>

				</div>

			</form>
		</div>
	);
};

export default AdminProductForm;