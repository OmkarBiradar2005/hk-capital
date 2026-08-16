import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role !== 'admin') {
        toast.error('Access denied. Admin accounts only.');
        return;
      }
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="font-heading text-4xl text-white mb-2">
            HK <span className="gold-text">Capital</span>
          </h1>
          <p className="text-brand-gray-500 text-xs tracking-widest uppercase">Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-brand-gray-900 p-8 border border-brand-gray-800">
          <h2 className="text-white font-heading text-2xl mb-6">Sign In</h2>

          <div className="mb-4">
            <label htmlFor="admin-email" className="label text-brand-gray-400">Email</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input bg-brand-gray-800 border-brand-gray-700 text-white placeholder:text-brand-gray-600 focus:border-brand-gold"
              placeholder="admin@hkcapital.com"
              required
            />
          </div>

          <div className="mb-6">
            <label htmlFor="admin-password" className="label text-brand-gray-400">Password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input bg-brand-gray-800 border-brand-gray-700 text-white placeholder:text-brand-gray-600 focus:border-brand-gold"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In to Admin'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
