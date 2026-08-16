import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RegisterPage = () => {
	const navigate = useNavigate();
	const { register } = useAuth();

	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirm, setConfirm] = useState('');
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!name.trim()) return toast.error('Name is required');
		if (!email) return toast.error('Valid email is required');
		if (!password || password.length < 6) return toast.error('Password must be at least 6 characters');
		if (password !== confirm) return toast.error('Passwords do not match');
		try {
			setLoading(true);
			await register(name.trim(), email, password);
			toast.success('Account created and logged in');
			navigate('/account');
		} catch (err) {
			toast.error(err.response?.data?.message || err.message || 'Registration failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="container-main py-10 max-w-md mx-auto">
			<h1 className="section-heading mb-4">Create an Account</h1>
			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="text-sm text-brand-gray-600">Full Name</label>
					<input value={name} onChange={(e) => setName(e.target.value)} className="input mt-1 w-full" required />
				</div>
				<div>
					<label className="text-sm text-brand-gray-600">Email</label>
					<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input mt-1 w-full" required />
				</div>
				<div>
					<label className="text-sm text-brand-gray-600">Password</label>
					<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input mt-1 w-full" required minLength={6} />
				</div>
				<div>
					<label className="text-sm text-brand-gray-600">Confirm Password</label>
					<input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input mt-1 w-full" required minLength={6} />
				</div>
				<div className="flex items-center justify-end">
					<button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
				</div>
			</form>
		</div>
	);
};

export default RegisterPage;
