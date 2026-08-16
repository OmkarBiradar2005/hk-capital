import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { getPrimaryImage, resolveImageUrl } from '../../utils/helpers';

const emptyProduct = {
	name: '', brand: '', sku: '', description: '', gender: 'men', category: '', productType: 'clothing',
	price: 0, originalPrice: 0, isNewArrival: false, isBestSeller: false, isFeatured: false,
	colors: [], sizes: [], variants: [], images: [],
};

const AdminProductForm = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const [product, setProduct] = useState(emptyProduct);
	const [loading, setLoading] = useState(false);
	const [uploading, setUploading] = useState(false);

	useEffect(() => {
		if (id) fetchProduct();
	}, [id]);

	const fetchProduct = async () => {
		try {
			setLoading(true);
			const { data } = await api.get(`/admin/product/${id}`);
			setProduct(data.data.product);
		} catch (err) {
			toast.error('Could not load product');
		} finally { setLoading(false); }
	};

	const handleAddColor = () => {
		const val = prompt('Enter color name');
		if (!val) return;
		if (product.colors.includes(val)) return toast.error('Duplicate color');
		setProduct((p) => ({ ...p, colors: [...(p.colors||[]), val] }));
	};
	const handleRemoveColor = (c) => setProduct(p => ({ ...p, colors: p.colors.filter(x=>x!==c) }));

	const handleAddSize = () => {
		const val = prompt('Enter size');
		if (!val) return;
		if (product.sizes.includes(val)) return toast.error('Duplicate size');
		setProduct((p) => ({ ...p, sizes: [...(p.sizes||[]), val] }));
	};
	const handleRemoveSize = (s) => setProduct(p => ({ ...p, sizes: p.sizes.filter(x=>x!==s) }));

	// Generate variants matrix
	const syncVariants = () => {
		const colors = product.colors || [];
		const sizes = product.sizes || [];
		const variants = [];
		colors.forEach((c) => sizes.forEach((s) => {
			const existing = (product.variants||[]).find(v=>v.color===c && v.size===s);
			variants.push(existing || { color: c, size: s, stock: 0, sku: '' });
		}));
		setProduct(p => ({ ...p, variants }));
	};

	const handleImageUpload = async (e) => {
		const file = e.target.files[0];
		if (!file) return;
		const form = new FormData();
		form.append('image', file);
		try {
			setUploading(true);
			// Let the browser set the Content-Type boundary for multipart/form-data
			const { data } = await api.post('/admin/upload', form);
			const img = data.data.image;
			setProduct(p => ({ ...p, images: [...(p.images||[]), img] }));
			toast.success(data.message || 'Image uploaded');
		} catch (err) {
			const msg = err.response?.data?.message || err.message || 'Upload failed';
			toast.error(`Image upload failed: ${msg}`);
		} finally { setUploading(false); }
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		// basic validation
		if (!product.name.trim()) return toast.error('Product name is required');
		if (!product.category) return toast.error('Category is required');
		if (!product.price || product.price <= 0) return toast.error('Price must be > 0');
		if ((product.variants||[]).some(v=>!Number.isInteger(Number(v.stock))||v.stock<0)) return toast.error('Variant stock must be non-negative integers');

		try {
			setLoading(true);
			if (id) {
				await api.put(`/products/${id}`, product);
				toast.success('Product updated');
			} else {
				await api.post('/products', product);
				toast.success('Product created');
			}
			navigate('/admin/products');
		} catch (err) {
			toast.error(err.response?.data?.message || 'Save failed');
		} finally { setLoading(false); }
	};

	if (loading) return <div className="container-main py-20">Loading...</div>;

	return (
		<div className="container-main py-8">
			<h1 className="section-heading mb-4">{id ? 'Edit Product' : 'Add Product'}</h1>
			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="text-sm">Name</label>
					<input value={product.name || ''} onChange={(e)=>setProduct(p=>({...p,name:e.target.value}))} className="input mt-1 w-full" />
				</div>
				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="text-sm">Brand</label>
						<input value={product.brand||''} onChange={(e)=>setProduct(p=>({...p,brand:e.target.value}))} className="input mt-1 w-full" />
					</div>
					<div>
						<label className="text-sm">SKU</label>
						<input value={product.sku||''} onChange={(e)=>setProduct(p=>({...p,sku:e.target.value}))} className="input mt-1 w-full" />
					</div>
				</div>

				<div>
					<label className="text-sm">Description</label>
					<textarea value={product.description||''} onChange={(e)=>setProduct(p=>({...p,description:e.target.value}))} className="input mt-1 w-full h-24" />
				</div>

				<div className="grid grid-cols-3 gap-4">
					<div>
						<label className="text-sm">Gender</label>
						<select value={product.gender} onChange={(e)=>setProduct(p=>({...p,gender:e.target.value}))} className="input mt-1 w-full">
							<option value="men">Men</option>
							<option value="women">Women</option>
							<option value="unisex">Unisex</option>
						</select>
					</div>
					<div>
						<label className="text-sm">Product Type</label>
						<select value={product.productType} onChange={(e)=>setProduct(p=>({...p,productType:e.target.value}))} className="input mt-1 w-full">
							<option value="clothing">Clothing</option>
							<option value="shoes">Shoes</option>
							<option value="accessories">Accessories</option>
						</select>
					</div>
					<div>
						<label className="text-sm">Price</label>
						<input type="number" value={product.price||0} onChange={(e)=>setProduct(p=>({...p,price:Number(e.target.value)}))} className="input mt-1 w-full" />
					</div>
				</div>

				<div className="flex gap-2">
					<button type="button" onClick={handleAddColor} className="btn-outline">Add Color</button>
					<button type="button" onClick={handleAddSize} className="btn-outline">Add Size</button>
					<button type="button" onClick={syncVariants} className="btn-primary">Generate Variants</button>
				</div>

				<div>
					<label className="text-sm">Colors</label>
					<div className="flex gap-2 flex-wrap mt-2">
						{(product.colors||[]).map(c=> (
							<div key={c} className="px-2 py-1 border">{c} <button onClick={()=>handleRemoveColor(c)} className="ml-1 text-red-500">x</button></div>
						))}
					</div>
				</div>

				<div>
					<label className="text-sm">Sizes</label>
					<div className="flex gap-2 flex-wrap mt-2">
						{(product.sizes||[]).map(s=> (
							<div key={s} className="px-2 py-1 border">{s} <button onClick={()=>handleRemoveSize(s)} className="ml-1 text-red-500">x</button></div>
						))}
					</div>
				</div>

				<div>
					<label className="text-sm">Variants</label>
					<div className="space-y-2 mt-2">
						{(product.variants||[]).map((v,idx)=> (
							<div key={`${v.color}-${v.size}-${idx}`} className="flex items-center gap-2">
								<div className="w-40">{v.color} / {v.size}</div>
								<input type="number" value={v.stock} onChange={(e)=>{
									const val = Math.max(0, parseInt(e.target.value||0));
									setProduct(p=>{const vs=[...(p.variants||[])]; vs[idx]={...vs[idx],stock:val}; return {...p,variants:vs};});
								}} className="input w-32" />
								<input placeholder="Variant SKU" value={v.sku||''} onChange={(e)=>{ const val=e.target.value; setProduct(p=>{const vs=[...(p.variants||[])]; vs[idx]={...vs[idx],sku:val}; return {...p,variants:vs};}); }} className="input" />
							</div>
						))}
					</div>
				</div>

				<div>
					<label className="text-sm">Images</label>
					<div className="flex gap-2 items-center mt-2">
						<input type="file" accept="image/*" onChange={handleImageUpload} />
						{uploading && <div>Uploading...</div>}
					</div>
					<div className="flex gap-2 mt-3">
						{(product.images||[]).map((img, i)=> (
							<div key={i} className="relative">
								<img src={resolveImageUrl(img.url)} alt="img" className="w-24 h-24 object-cover" />
								<button
									type="button"
									onClick={async () => {
										if (!window.confirm('Delete this image? This will remove it from the product.')) return;
										try {
											setUploading(true);
											if (id) {
												// Remove image from product and delete file on server
												const { data } = await api.delete(`/admin/product/${id}/image/${encodeURIComponent(img.publicId)}`);
												setProduct(p => ({ ...p, images: data.data.images }));
												toast.success('Image removed');
											} else {
												// New product (not saved yet) — just delete uploaded file and remove from local state
												await api.delete(`/admin/upload/${encodeURIComponent(img.publicId)}`);
												setProduct(p => ({ ...p, images: (p.images||[]).filter(i2 => i2.publicId !== img.publicId) }));
												toast.success('Image deleted');
											}
										} catch (err) {
											toast.error(err.response?.data?.message || 'Could not delete image');
										} finally { setUploading(false); }
									}}
									className="absolute top-1 right-1 bg-white p-1 text-sm border rounded"
								>
									Delete
								</button>
							</div>
						))}
					</div>
				</div>

				<div className="flex items-center gap-2">
					<button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Product'}</button>
					<button type="button" onClick={()=>navigate('/admin/products')} className="btn-outline">Cancel</button>
				</div>
			</form>
		</div>
	);
};

export default AdminProductForm;
