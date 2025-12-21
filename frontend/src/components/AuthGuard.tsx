/**
 * Auth Guard Component - Protects routes requiring authentication
 */
import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAppStore, useIsAuthenticated } from '@/store';
import { authApi } from '@/api';

interface AuthGuardProps {
    children: React.ReactNode;
}

const AuthGuard = ({ children }: AuthGuardProps) => {
    const location = useLocation();
    const isAuthenticated = useIsAuthenticated();
    const setUser = useAppStore((state) => state.setUser);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            // If already authenticated, skip check
            if (isAuthenticated) {
                setIsChecking(false);
                return;
            }

            // Try to get user from API (cookie will be sent automatically)
            try {
                const response = await authApi.getMe();
                setUser(response.data);
            } catch (error) {
                // Not authenticated - will redirect
            } finally {
                setIsChecking(false);
            }
        };

        checkAuth();
    }, [isAuthenticated, setUser]);

    // Show loading while checking auth
    if (isChecking) {
        return (
            <div className="flex items-center justify-center h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default AuthGuard;
