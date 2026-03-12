import { useState, useEffect } from 'react';
import api from '../services/api';
import { PageLoader } from '../components/Spinner';
import { StatusBadge } from '../components/SharedUI';
import {
    DollarSign, ShoppingCart, Package, Users, TrendingUp, Search, Star
} from 'lucide-react';

function StatCard({ title, value, icon: Icon, color, trend, prefix = '' }) {
    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 card-hover cursor-default">
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                {trend && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        <TrendingUp className="w-3 h-3" />
                        {trend}
                    </span>
                )}
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">
                {prefix}{typeof value === 'number' ? value.toLocaleString() : value}
            </p>
        </div>
    );
}

export default function DashboardPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data: stats } = await api.get('/dashboard/stats');
                setData(stats);
            } catch (err) {
                console.error('Dashboard error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <PageLoader />;

    const filteredOrders = (data?.recentOrders || []).filter(o =>
        o.orderId?.toLowerCase().includes(search.toLowerCase()) ||
        o.customerName?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Welcome back, here's what's happening today</p>
                </div>
                {/* Global search */}
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        id="dashboard-search"
                        type="text"
                        placeholder="Search orders..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    title="Total Revenue"
                    value={data?.totalRevenue?.toFixed(2) || 0}
                    icon={DollarSign}
                    color="bg-indigo-600"
                    trend="+12.5%"
                    prefix="$"
                />
                <StatCard
                    title="Total Orders"
                    value={data?.totalOrders || 0}
                    icon={ShoppingCart}
                    color="bg-emerald-500"
                    trend="+8.2%"
                />
                <StatCard
                    title="Total Products"
                    value={data?.totalProducts || 0}
                    icon={Package}
                    color="bg-violet-500"
                    trend="+3.1%"
                />
                <StatCard
                    title="Total Customers"
                    value={data?.totalCustomers || 0}
                    icon={Users}
                    color="bg-orange-500"
                    trend="+5.7%"
                />
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Recent Orders */}
                <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="p-6 border-b border-gray-50">
                        <h2 className="text-base font-bold text-gray-900">Recent Orders</h2>
                        <p className="text-xs text-gray-500 mt-0.5">Last 5 transactions</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-50">
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Order ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Customer</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Product</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredOrders.length === 0 ? (
                                    <tr><td colSpan={5} className="text-center py-8 text-gray-400 text-sm">No orders found</td></tr>
                                ) : (
                                    filteredOrders.map((order) => (
                                        <tr key={order._id} className="table-row-hover">
                                            <td className="px-6 py-4 text-sm font-mono font-semibold text-indigo-600">{order.orderId}</td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{order.customerName}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500 hidden md:table-cell truncate max-w-[120px]">{order.product}</td>
                                            <td className="px-6 py-4 text-sm font-semibold text-gray-900">${order.amount?.toFixed(2)}</td>
                                            <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="p-6 border-b border-gray-50">
                        <h2 className="text-base font-bold text-gray-900">Top Products</h2>
                        <p className="text-xs text-gray-500 mt-0.5">By sales volume</p>
                    </div>
                    <div className="p-4 space-y-3">
                        {(data?.topProducts || []).map((product, idx) => (
                            <div key={product._id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                                <div className="relative flex-shrink-0">
                                    <img
                                        src={product.imageUrl}
                                        alt={product.name}
                                        className="w-12 h-12 rounded-xl object-cover bg-gray-100"
                                        onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6366f1&color=fff`; }}
                                    />
                                    <span className={`absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold text-white flex items-center justify-center shadow
                    ${idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-gray-400' : 'bg-orange-400'}`}>
                                        {idx + 1}
                                    </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-800 truncate">{product.name}</p>
                                    <p className="text-xs text-gray-500">{product.category}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-indigo-600">${product.price}</p>
                                    <div className="flex items-center gap-1 text-xs text-gray-400 justify-end">
                                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                        {product.sales} sales
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
