import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LogOut, User } from 'lucide-react';
import { useIsAuthenticated, useUser, useAppStore } from '@/store';
import { authApi } from '@/api';

const Navbar = () => {
    const isAuthenticated = useIsAuthenticated();
    const user = useUser();
    const logoutStore = useAppStore(state => state.logout);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await authApi.logout();
            logoutStore();
            navigate('/');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-border/50 bg-background/80 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-lg shadow-primary/20 group-hover:bg-primary/90 transition-colors">
                        <BookOpen size={18} />
                    </div>
                    <span className="font-bold text-xl tracking-tight">LumeNotes</span>
                </Link>

                {/* Right Actions */}
                <div className="flex items-center gap-6">
                    {/* Navigation Links (Desktop) */}
                    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
                        <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
                        <a href="#features" className="hover:text-foreground transition-colors">Features</a>
                    </div>

                    <div className="h-4 w-px bg-border/50 hidden md:block" />

                    {isAuthenticated ? (
                        <div className="flex items-center gap-4">
                            <Link
                                to="/dashboard"
                                className="hidden md:block text-sm font-medium hover:text-primary transition-colors"
                            >
                                Dashboard
                            </Link>

                            <div className="relative group">
                                <button className="flex items-center gap-2 p-1 rounded-full hover:bg-muted transition-colors">
                                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold ring-2 ring-background">
                                        {user?.email?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                </button>

                                {/* Dropdown */}
                                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border bg-card shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                                    <div className="p-2 space-y-1">
                                        <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border/50 mb-1 truncate">
                                            {user?.email}
                                        </div>
                                        <Link to="/profile" className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                                            <User size={16} />
                                            Profile
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-destructive/10 text-destructive transition-colors text-left"
                                        >
                                            <LogOut size={16} />
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link
                                to="/login"
                                className="text-sm font-medium hover:text-foreground text-muted-foreground transition-colors"
                            >
                                Log in
                            </Link>
                            <Link
                                to="/login"
                                className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
