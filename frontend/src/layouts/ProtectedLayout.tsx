
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useIsAuthenticated, useAppStore } from '@/store';
import { useEffect, useState } from 'react';
import { authApi } from '@/api';
import { Loader2 } from 'lucide-react';

const ProtectedLayout = () => {
    const location = useLocation();
    const isAuthenticated = useIsAuthenticated();
    const setUser = useAppStore((state) => state.setUser);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            if (isAuthenticated) {
                setIsChecking(false);
                return;
            }

            try {
                const response = await authApi.getMe();
                setUser(response.data);
            } catch {
                // Not authenticated
            } finally {
                setIsChecking(false);
            }
        };

        checkAuth();
    }, [isAuthenticated, setUser]);

    if (isChecking) {
        return (
            <div className="flex items-center justify-center h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
};

export default ProtectedLayout;
