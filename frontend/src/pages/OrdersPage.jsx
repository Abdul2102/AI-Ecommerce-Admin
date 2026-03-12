import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { StatusBadge, EmptyState, Pagination, ConfirmDialog } from '../components/SharedUI';
import { PageLoader } from '../components/Spinner';
import { Search, Plus, Edit2, Trash2, ShoppingCart } from 'lucide-react';

const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
const EMPTY_FORM = { customerName: '', product: '', quantity: 1, amount: '', status: 'Pending' };

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/orders', { params: { search, page, limit: 5 } });
            setOrders(data.orders);
            setPages(data.pages);
        } catch (err) {
            toast.error('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    }, [search, page]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const validate = () => {
        const e = {};
        if (!form.customerName.trim()) e.customerName = 'Customer name is required';
        if (!form.product.trim()) e.product = 'Product is required';
        if (!form.quantity || form.quantity < 1) e.quantity = 'Quantity must be at least 1';
        if (!form.amount || Number(form.amount) <= 0) e.amount = 'Amount must be positive';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const openAdd = () => {
        setEditingOrder(null);
        setForm(EMPTY_FORM);
        setErrors({});
        setModalOpen(true);
    };

    const openEdit = (order) => {
        setEditingOrder(order);
        setForm({
            customerName: order.customerName,
            product: order.product,
            quantity: order.quantity,
            amount: order.amount,
            status: order.status
        });
        setErrors({});
        setModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSaving(true);
        try {
            if (editingOrder) {
                await api.put(`/orders/${editingOrder._id}`, form);
                toast.success('Order updated successfully!');
            } else {
                await api.post('/orders', form);
                toast.success('Order created successfully!');
            }
            setModalOpen(false);
            fetchOrders();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save order');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/orders/${deleteId}`);
            toast.success('Order deleted successfully!');
            setDeleteId(null);
            fetchOrders();
        } catch (err) {
            toast.error('Failed to delete order');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Manage and track all customer orders</p>
                </div>
                <button
                    id="add-order-btn"
                    onClick={openAdd}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Add Order
                </button>
            </div>

            {/* Search */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        id="orders-search"
                        type="text"
                        placeholder="Search by Order ID or Customer name..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <PageLoader />
                ) : orders.length === 0 ? (
                    <EmptyState message="No orders found" icon={<ShoppingCart className="w-16 h-16" />} />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px]">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['Order ID', 'Customer', 'Product', 'Qty', 'Amount', 'Status', 'Actions'].map(h => (
                                        <th key={h} className="px-6 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {orders.map((order) => (
                                    <tr key={order._id} className="table-row-hover">
                                        <td className="px-6 py-4 text-sm font-mono font-bold text-indigo-600">{order.orderId}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-800">{order.customerName}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500 max-w-[140px] truncate">{order.product}</td>
                                        <td className="px-6 py-4 text-sm text-gray-700">{order.quantity}</td>
                                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">${Number(order.amount).toFixed(2)}</td>
                                        <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openEdit(order)}
                                                    className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteId(order._id)}
                                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && orders.length > 0 && (
                    <div className="px-6 py-4 border-t border-gray-50">
                        <Pagination page={page} pages={pages} onPageChange={setPage} />
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editingOrder ? 'Edit Order' : 'Add New Order'}
            >
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
                        <input
                            type="text"
                            value={form.customerName}
                            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                            className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.customerName ? 'border-red-300' : 'border-gray-200'}`}
                            placeholder="Enter customer name"
                        />
                        {errors.customerName && <p className="text-xs text-red-500 mt-1">{errors.customerName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product *</label>
                        <input
                            type="text"
                            value={form.product}
                            onChange={(e) => setForm({ ...form, product: e.target.value })}
                            className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.product ? 'border-red-300' : 'border-gray-200'}`}
                            placeholder="Enter product name"
                        />
                        {errors.product && <p className="text-xs text-red-500 mt-1">{errors.product}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity *</label>
                            <input
                                type="number"
                                min="1"
                                value={form.quantity}
                                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                                className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.quantity ? 'border-red-300' : 'border-gray-200'}`}
                            />
                            {errors.quantity && <p className="text-xs text-red-500 mt-1">{errors.quantity}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($) *</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.amount}
                                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.amount ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="0.00"
                            />
                            {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-xl text-sm font-semibold text-white shadow-sm"
                        >
                            {saving ? 'Saving...' : editingOrder ? 'Update Order' : 'Create Order'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete */}
            <ConfirmDialog
                isOpen={!!deleteId}
                onConfirm={handleDelete}
                onCancel={() => setDeleteId(null)}
                title="Delete Order"
                message="Are you sure you want to delete this order? This action cannot be undone."
            />
        </div>
    );
}
