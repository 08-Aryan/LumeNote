
import { Outlet } from 'react-router-dom';
import Navbar from '@/components/Navbar';

const GlobalLayout = () => {
    return (
        <div className="min-h-screen bg-background font-sans antialiased text-foreground flex flex-col">
            <Navbar />
            <main className="flex-1 flex flex-col pt-16">
                <Outlet />
            </main>
        </div>
    );
};

export default GlobalLayout;
