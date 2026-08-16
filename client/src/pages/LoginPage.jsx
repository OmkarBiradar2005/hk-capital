import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const from = location.state?.from?.pathname || '/account';
	const { login } = useAuth();

	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!email || !password) return toast.error('Email and password are required');
		try {
			setLoading(true);
			await login(email, password);
			toast.success('Logged in successfully');
			navigate(from, { replace: true });
		} catch (err) {
			toast.error(err.response?.data?.message || err.message || 'Login failed');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="container-main py-10 max-w-md mx-auto">
			<h1 className="section-heading mb-4">Sign In</h1>
			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="text-sm text-brand-gray-600">Email</label>
					<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input mt-1 w-full" required />
				</div>
				<div>
					<label className="text-sm text-brand-gray-600">Password</label>
					<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input mt-1 w-full" required />
				</div>
				<div className="flex items-center justify-between">
					<Link to="/register" className="text-sm text-brand-gray-600">Don't have an account? Register</Link>
					<button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
				</div>
			</form>
		</div>
	);
};

export default LoginPage;
