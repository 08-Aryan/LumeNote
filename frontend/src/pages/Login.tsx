/**
 * Functional Login Page with API Integration and Google OAuth
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, BookOpen } from 'lucide-react';
import { authApi } from '@/api';
import { useAppStore } from '@/store';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Google Icon Component
const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
        />
        <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
        />
        <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
        />
        <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
        />
    </svg>
);

const Login = () => {
    const navigate = useNavigate();
    const setUser = useAppStore((state) => state.setUser);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isRegister, setIsRegister] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (isRegister) {
                // Register then login
                await authApi.register(email, password);
            }

            // Login
            await authApi.login(email, password);

            // Fetch user data
            const userRes = await authApi.getMe();
            setUser(userRes.data);

            // Redirect to dashboard
            navigate('/dashboard');

        } catch (err: unknown) {
            setError((err as { message?: string })?.message || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        setIsGoogleLoading(true);
        // Redirect to backend Google OAuth endpoint
        window.location.href = `${API_URL}/api/v1/auth/google/login`;
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gradient-to-br from-background to-muted">
            <div className="w-full max-w-md p-8 bg-card rounded-xl border border-border shadow-lg">
                {/* Logo */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="p-2 bg-primary rounded-lg">
                        <BookOpen className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <span className="text-2xl font-bold">LumeNote</span>
                </div>

                <h1 className="text-xl font-semibold mb-6 text-center">
                    {isRegister ? 'Create Account' : 'Welcome Back'}
                </h1>

                {/* Error Alert */}
                {error && (
                    <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                        {error}
                    </div>
                )}

                {/* Google OAuth Button */}
                <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isGoogleLoading || isLoading}
                    className="w-full py-3 mb-4 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center justify-center gap-3 font-medium transition-colors shadow-sm"
                >
                    {isGoogleLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                        <GoogleIcon />
                    )}
                    Continue with Google
                </button>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-card text-muted-foreground">or</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-1.5">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="email@example.com"
                            required
                            autoComplete="email"
                            disabled={isLoading || isGoogleLoading}
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium mb-1.5">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="••••••••"
                            required
                            minLength={6}
                            autoComplete="current-password"
                            disabled={isLoading || isGoogleLoading}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading || isGoogleLoading}
                        className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2 font-medium transition-colors"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                {isRegister ? 'Creating Account...' : 'Signing In...'}
                            </>
                        ) : (
                            isRegister ? 'Create Account' : 'Sign In'
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    <span className="text-muted-foreground">
                        {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                    </span>
                    <button
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError(null);
                        }}
                        className="text-primary hover:underline font-medium"
                        disabled={isLoading || isGoogleLoading}
                    >
                        {isRegister ? 'Sign In' : 'Register'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
