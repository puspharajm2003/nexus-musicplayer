'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function UserProfileSettings() {
    const router = useRouter();
    const [user, setUser] = useState(() => {
        if (typeof window !== 'undefined') {
            const u = localStorage.getItem('nexus_user');
            return u ? JSON.parse(u) : null;
        }
        return null;
    });

    const [formData, setFormData] = useState({
        username: user?.username || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [status, setStatus] = useState<any>({ type: '', msg: '' });
    const [loading, setLoading] = useState(false);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus({ type: '', msg: '' });

        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            setStatus({ type: 'error', msg: 'New passwords do not match' });
            return;
        }

        setLoading(true);
        try {
            const payload = {
                id: user.id,
                username: formData.username,
                currentPassword: formData.currentPassword || undefined,
                password: formData.newPassword || undefined
            };

            const res = await fetch('/api/update_user', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (data.success) {
                setStatus({ type: 'success', msg: 'Profile updated successfully!' });
                localStorage.setItem('nexus_user', JSON.stringify(data.user));
                setUser(data.user);
                setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
            } else {
                setStatus({ type: 'error', msg: data.error || 'Update failed' });
            }
        } catch (err) {
            setStatus({ type: 'error', msg: 'Connection failed' });
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('nexus_user');
        router.push('/login');
    };

    return (
        <div className="space-y-6 max-w-xl">
            <h3 className="text-xl font-semibold text-white mb-4">Account Settings</h3>

            <form onSubmit={handleUpdate} className="space-y-4">
                {/* Username */}
                <div className="space-y-2">
                    <label className="text-sm text-slate-400">Username</label>
                    <input
                        type="text"
                        value={formData.username}
                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                        required
                    />
                </div>

                {/* Password Section */}
                <div className="pt-4 border-t border-white/10">
                    <h4 className="text-sm font-medium text-slate-300 mb-4">Change Password</h4>

                    <div className="space-y-4">
                        <input
                            type="password"
                            placeholder="Current Password"
                            value={formData.currentPassword}
                            onChange={e => setFormData({ ...formData, currentPassword: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="password"
                                placeholder="New Password"
                                value={formData.newPassword}
                                onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                            />
                            <input
                                type="password"
                                placeholder="Confirm New Password"
                                value={formData.confirmPassword}
                                onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                            />
                        </div>
                    </div>
                </div>

                {status.msg && (
                    <div className={`p-4 rounded-xl ${status.type === 'error' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                        {status.msg}
                    </div>
                )}

                <div className="flex gap-4 pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-primary hover:bg-primary/80 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="px-6 py-3 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </form>
        </div>
    );
}
