/**
 * Profile Page - Manage user account and settings
 */
import { useState, useEffect } from 'react';
import { useAppStore } from '@/store';
import { usersApi } from '@/api';
import { Loader2, Save, Trash2, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const { user, setUser, logout } = useAppStore();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [fullName, setFullName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Password State
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        if (user) {
            setEmail(user.email);
            setFullName(user.full_name || '');
        }
    }, [user]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);
        setIsSaving(true);

        try {
            const res = await usersApi.updateProfile({ email, full_name: fullName });
            setUser(res.data);
            setMessage({ type: 'success', text: 'Profile updated successfully' });
        } catch (error: unknown) {
            console.error('Update failed:', error);
            setMessage({ type: 'error', text: (error as { message?: string })?.message || 'Failed to update profile' });
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordMessage(null);
        if (newPassword !== confirmPassword) {
            setPasswordMessage({ type: 'error', text: "New passwords don't match" });
            return;
        }

        setIsChangingPassword(true);
        try {
            await usersApi.changePassword(oldPassword, newPassword);
            setPasswordMessage({ type: 'success', text: 'Password changed successfully' });
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: unknown) {
            setPasswordMessage({ type: 'error', text: (error as { message?: string })?.message || 'Failed to change password' });
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
            return;
        }

        setIsDeleting(true);
        try {
            await usersApi.deleteAccount(); // Ensure this exists in api.ts or use fallback
            logout();
            navigate('/login');
        } catch (error: unknown) {
            console.error('Delete failed:', error);
            setMessage({ type: 'error', text: 'Failed to delete account' });
        } finally {
            setIsDeleting(false);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-2xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-8">Account Settings</h1>

            {/* Profile Info */}
            <div className="bg-card border border-border rounded-xl p-6 mb-8 shadow-sm">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                        <UserIcon size={32} />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold">Profile Information</h2>
                        <p className="text-muted-foreground">Update your details</p>
                    </div>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-destructive/10 text-destructive border border-destructive/20'}`}>
                        {message.text}
                    </div>
                )}

                <form onSubmit={handleUpdateProfile}>
                    <div className="mb-4">
                        <label htmlFor="fullName" className="block text-sm font-medium mb-2">Full Name</label>
                        <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full p-3 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
                            placeholder="John Doe"
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="email" className="block text-sm font-medium mb-2">Email Address</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors"
                    >
                        {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                        Save Changes
                    </button>
                </form>
            </div>

            {/* Change Password */}
            <div className="bg-card border border-border rounded-xl p-6 mb-8 shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Change Password</h2>
                {passwordMessage && (
                    <div className={`p-4 rounded-lg mb-6 ${passwordMessage.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-destructive/10 text-destructive border border-destructive/20'}`}>
                        {passwordMessage.text}
                    </div>
                )}
                <form onSubmit={handleChangePassword}>
                    <div className="space-y-4 mb-6">
                        <div>
                            <label htmlFor="oldPassword" className="block text-sm font-medium mb-1">Current Password</label>
                            <input
                                id="oldPassword"
                                name="oldPassword"
                                type="password"
                                value={oldPassword}
                                onChange={e => setOldPassword(e.target.value)}
                                className="w-full p-3 rounded-lg border border-input bg-background"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="newPassword" className="block text-sm font-medium mb-1">New Password</label>
                            <input
                                id="newPassword"
                                name="newPassword"
                                type="password"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                className="w-full p-3 rounded-lg border border-input bg-background"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">Confirm New Password</label>
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                className="w-full p-3 rounded-lg border border-input bg-background"
                                required
                            />
                        </div>
                    </div>
                    <button type="submit" disabled={isChangingPassword} className="flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-2.5 rounded-lg hover:bg-secondary/90 disabled:opacity-50 transition-colors">
                        {isChangingPassword ? 'Changing...' : 'Change Password'}
                    </button>
                </form>
            </div>

            <div className="bg-card border border-destructive/20 rounded-xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-destructive mb-2">Danger Zone</h2>
                <p className="text-muted-foreground mb-6">Permanently delete your account and all data.</p>

                <button
                    onClick={handleDeleteAccount}
                    disabled={isDeleting}
                    className="flex items-center gap-2 bg-destructive/10 text-destructive px-6 py-2.5 rounded-lg hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50 transition-colors"
                >
                    {isDeleting ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                    Delete Account
                </button>
            </div>
        </div>
    );
};

export default Profile;
