import { useEffect, useState } from 'react';
import settingsService from '../../services/settings';
import toast from 'react-hot-toast';

const AdminSettings = () => {
	const [loading, setLoading] = useState(true);
	const [form, setForm] = useState({});

	const load = async () => {
		try {
			setLoading(true);
			const s = await settingsService.getSettings(true);
			setForm(s || {});
		} catch (err) {
			toast.error('Could not load settings');
		} finally { setLoading(false); }
	};

	useEffect(() => { load(); }, []);

	const handleChange = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

	const save = async (e) => {
		e.preventDefault();
		try {
			await settingsService.updateSettings(form);
			toast.success('Settings updated');
		} catch (err) {
			toast.error(err.response?.data?.message || 'Could not update settings');
		}
	};

	if (loading) return <div className="container-main py-20">Loading settings...</div>;

	return (
		<div className="container-main py-8">
			<h1 className="section-heading">Site Settings</h1>
			<form onSubmit={save} className="space-y-4 mt-6">
				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="label">Business name</label>
						<input className="input" value={form.businessName || ''} onChange={(e)=>handleChange('businessName', e.target.value)} />
					</div>
					<div>
						<label className="label">WhatsApp number</label>
						<input className="input" value={form.whatsappNumber || ''} onChange={(e)=>handleChange('whatsappNumber', e.target.value)} />
					</div>
					<div>
						<label className="label">Phone</label>
						<input className="input" value={form.phone || ''} onChange={(e)=>handleChange('phone', e.target.value)} />
					</div>
					<div>
						<label className="label">Email</label>
						<input className="input" value={form.email || ''} onChange={(e)=>handleChange('email', e.target.value)} />
					</div>
				</div>

				<div>
					<label className="label">Address</label>
					<input className="input" value={form.address || ''} onChange={(e)=>handleChange('address', e.target.value)} />
				</div>

				<div className="grid grid-cols-3 gap-4">
					<div>
						<label className="label">City</label>
						<input className="input" value={form.city || ''} onChange={(e)=>handleChange('city', e.target.value)} />
					</div>
					<div>
						<label className="label">State</label>
						<input className="input" value={form.state || ''} onChange={(e)=>handleChange('state', e.target.value)} />
					</div>
					<div>
						<label className="label">Pincode</label>
						<input className="input" value={form.pincode || ''} onChange={(e)=>handleChange('pincode', e.target.value)} />
					</div>
				</div>

				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="label">Free shipping threshold</label>
						<input type="number" className="input" value={form.freeShippingThreshold || 0} onChange={(e)=>handleChange('freeShippingThreshold', Number(e.target.value))} />
					</div>
					<div>
						<label className="label">Low stock threshold</label>
						<input type="number" className="input" value={form.lowStockThreshold || 0} onChange={(e)=>handleChange('lowStockThreshold', Number(e.target.value))} />
					</div>
				</div>

				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="label">Instagram URL</label>
						<input className="input" value={form.instagramUrl || ''} onChange={(e)=>handleChange('instagramUrl', e.target.value)} />
					</div>
					<div>
						<label className="label">Facebook URL</label>
						<input className="input" value={form.facebookUrl || ''} onChange={(e)=>handleChange('facebookUrl', e.target.value)} />
					</div>
				</div>

				<div>
					<label className="label">Announcement bar text</label>
					<input className="input" value={form.announcementBar || ''} onChange={(e)=>handleChange('announcementBar', e.target.value)} />
					<div className="mt-2">
						<label className="inline-flex items-center">
							<input type="checkbox" checked={!!form.showAnnouncementBar} onChange={(e)=>handleChange('showAnnouncementBar', e.target.checked)} />
							<span className="ml-2">Show announcement bar</span>
						</label>
					</div>
				</div>

				<div className="flex gap-2">
					<button className="btn-primary" type="submit">Save Settings</button>
					<button type="button" className="btn-outline" onClick={load}>Reload</button>
				</div>
			</form>
		</div>
	);
};

export default AdminSettings;
