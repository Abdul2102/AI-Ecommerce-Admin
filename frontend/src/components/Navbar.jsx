import { Menu, Bell, LogOut, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Navbar({ onMenuClick }) {
    const { userInfo, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.success('Signed out successfully');
        navigate('/login');
    };

    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-20 shadow-sm">
            {/* Left */}
            <div className="flex items-center gap-3">
                <button
                    id="menu-toggle"
                    onClick={onMenuClick}
                    className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-700 lg:hidden"
                >
                    <Menu className="w-5 h-5" />
                </button>

                {/* Mobile brand */}
                <div className="flex items-center gap-2 lg:hidden">
                    <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
                        <ShoppingBag className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-gray-800">ShopAdmin</span>
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">
                {/* Notification bell */}
                <button className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 hover:text-gray-700">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                </button>

                {/* Divider */}
                <div className="w-px h-6 bg-gray-200 mx-1" />

                {/* User info */}
                <div className="hidden sm:flex items-center gap-2 mr-1">
                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-xs font-bold text-white shadow">
                        A
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-semibold text-gray-700 leading-tight">{userInfo?.name || 'Admin'}</p>
                        <p className="text-xs text-gray-400 leading-tight">{userInfo?.email || 'admin@shop.com'}</p>
                    </div>
                </div>

                {/* Sign out */}
                <button
                    id="signout-btn"
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium"
                >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Sign Out</span>
                </button>
            </div>
        </header>
    );
}
