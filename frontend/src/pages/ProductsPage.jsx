import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { EmptyState, Pagination, ConfirmDialog } from '../components/SharedUI';
import { PageLoader } from '../components/Spinner';
import { Search, Plus, Edit2, Trash2, Package, ZoomIn, ShoppingCart } from 'lucide-react';

import { Upload } from 'lucide-react';

const EMPTY_FORM = { name: '', price: '', category: '', stock: '', imageUrl: '', imageFile: null };

function ProductCard({ product, onEdit, onDelete, onAddOrder }) {
    const [lightbox, setLightbox] = useState(false);

    return (
        <>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden card-hover group">
                {/* Image */}
                <div
                    className="relative h-48 bg-gray-50 cursor-pointer overflow-hidden"
                    onClick={() => setLightbox(true)}
                >
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=6366f1&color=fff&size=200`; }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-indigo-600 text-xs font-bold px-2.5 py-1 rounded-full shadow">
                        {product.category}
                    </span>
                </div>

                {/* Content */}
                <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm mb-1 truncate">{product.name}</h3>
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold text-indigo-600">${Number(product.price).toFixed(2)}</span>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${product.stock > 20 ? 'bg-green-50 text-green-700' :
                            product.stock > 0 ? 'bg-amber-50 text-amber-700' :
                                'bg-red-50 text-red-700'
                            }`}>
                            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                    </div>

                    {/* Action buttons */}
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            onClick={() => onEdit(product)}
                            className="flex items-center justify-center gap-1.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-semibold"
                        >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                        </button>
                        <button
                            onClick={() => onAddOrder(product)}
                            className="flex items-center justify-center gap-1.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-semibold"
                        >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Order
                        </button>
                        <button
                            onClick={() => onDelete(product._id)}
                            className="flex items-center justify-center gap-1.5 py-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl text-xs font-semibold"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            Del
                        </button>
                    </div>
                </div>
            </div>

            {/* Lightbox */}
            {lightbox && (
                <div
                    className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4"
                    onClick={() => setLightbox(false)}
                >
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain"
                        style={{ maxHeight: '80vh', maxWidth: '80vw' }}
                    />
                </div>
            )}
        </>
    );
}

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [quickOrderModal, setQuickOrderModal] = useState(false);
    const [quickOrderData, setQuickOrderData] = useState(null);
    const [qoCustomer, setQoCustomer] = useState('');
    const [qoQty, setQoQty] = useState(1);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/products', { params: { search, page, limit: 6 } });
            setProducts(data.products);
            setPages(data.pages);
        } catch (err) {
            toast.error('Failed to fetch products');
        } finally {
            setLoading(false);
        }
    }, [search, page]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = 'Product name is required';
        if (!form.price || Number(form.price) < 0) e.price = 'Price must be a positive number';
        if (!form.category.trim()) e.category = 'Category is required';
        if (form.stock === '' || Number(form.stock) < 0) e.stock = 'Stock must be 0 or more';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const openAdd = () => {
        setEditingProduct(null);
        setForm(EMPTY_FORM);
        setErrors({});
        setModalOpen(true);
    };

    const openEdit = (product) => {
        setEditingProduct(product);
        setForm({
            name: product.name,
            price: product.price,
            category: product.category,
            stock: product.stock,
            imageUrl: product.imageUrl || '',
            imageFile: null
        });
        setErrors({});
        setModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSaving(true);
        try {
            let uploadedImageUrl = form.imageUrl;

            // Upload image if file exists
            if (form.imageFile) {
                const formData = new FormData();
                formData.append('image', form.imageFile);

                // Call our new upload endpoint
                const uploadRes = await api.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                // For local deployment, need to prepend backend URL to the returned static path
                // api.defaults.baseURL is normally http://localhost:5000/api
                // We want to access the public path http://localhost:5000/uploads/...
                const backendUrl = api.defaults.baseURL.replace('/api', '');
                uploadedImageUrl = `${backendUrl}${uploadRes.data.imageUrl}`;
            }

            const payload = {
                name: form.name,
                price: Number(form.price),
                category: form.category,
                stock: Number(form.stock),
                imageUrl: uploadedImageUrl
            };

            if (editingProduct) {
                await api.put(`/products/${editingProduct._id}`, payload);
                toast.success('Product updated!');
            } else {
                await api.post('/products', payload);
                toast.success('Product created!');
            }
            setModalOpen(false);
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save product');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/products/${deleteId}`);
            toast.success('Product deleted!');
            setDeleteId(null);
            fetchProducts();
        } catch {
            toast.error('Failed to delete product');
        }
    };

    const handleQuickOrder = (product) => {
        setQuickOrderData(product);
        setQoCustomer('');
        setQoQty(1);
        setQuickOrderModal(true);
    };

    const submitQuickOrder = async () => {
        if (!qoCustomer.trim()) { toast.error('Customer name is required'); return; }
        try {
            await api.post('/orders', {
                customerName: qoCustomer,
                product: quickOrderData.name,
                quantity: qoQty,
                amount: quickOrderData.price * qoQty,
                status: 'Pending'
            });
            toast.success(`Order created for ${quickOrderData.name}!`);
            setQuickOrderModal(false);
        } catch {
            toast.error('Failed to create order');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Products</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Manage your product catalog</p>
                </div>
                <button
                    id="add-product-btn"
                    onClick={openAdd}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Add Product
                </button>
            </div>

            {/* Search */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        id="products-search"
                        type="text"
                        placeholder="Search by product name or category..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
            </div>

            {/* Product Grid */}
            {loading ? (
                <PageLoader />
            ) : products.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <EmptyState message="No products found" icon={<Package className="w-16 h-16" />} />
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        {products.map((product) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                onEdit={openEdit}
                                onDelete={setDeleteId}
                                onAddOrder={handleQuickOrder}
                            />
                        ))}
                    </div>
                    <Pagination page={page} pages={pages} onPageChange={setPage} />
                </>
            )}

            {/* Add/Edit Product Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingProduct ? 'Edit Product' : 'Add New Product'}>
                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.name ? 'border-red-300' : 'border-gray-200'}`}
                            placeholder="Enter product name"
                        />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Price ($) *</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.price}
                                onChange={(e) => setForm({ ...form, price: e.target.value })}
                                className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.price ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="0.00"
                            />
                            {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                            <input
                                type="number"
                                min="0"
                                value={form.stock}
                                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                                className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.stock ? 'border-red-300' : 'border-gray-200'}`}
                                placeholder="0"
                            />
                            {errors.stock && <p className="text-xs text-red-500 mt-1">{errors.stock}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                        <input
                            type="text"
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className={`w-full px-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.category ? 'border-red-300' : 'border-gray-200'}`}
                            placeholder="e.g. Electronics, Fashion, Sports"
                        />
                        {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Image (Upload or Image URL)</label>

                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <input
                                    type="url"
                                    value={form.imageUrl}
                                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value, imageFile: null })}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="https://example.com/image.jpg"
                                    disabled={!!form.imageFile}
                                />
                            </div>

                            <div className="relative">
                                <input
                                    type="file"
                                    id="productImageUpload"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setForm({ ...form, imageFile: e.target.files[0], imageUrl: '' });
                                        }
                                    }}
                                />
                                <label
                                    htmlFor="productImageUpload"
                                    className="cursor-pointer inline-flex items-center justify-center h-full px-4 py-2 border border-indigo-200 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-semibold hover:bg-indigo-100 transition-colors"
                                >
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload
                                </label>
                            </div>
                        </div>

                        {/* Show selected file name if a local file is chosen */}
                        {form.imageFile && (
                            <p className="text-xs text-indigo-600 mt-2 font-medium">Selected file: {form.imageFile.name}</p>
                        )}

                        {/* Preview */}
                        {(form.imageUrl || form.imageFile) && (
                            <div className="mt-3 relative h-32 w-full rounded-xl overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center">
                                <img
                                    src={form.imageFile ? URL.createObjectURL(form.imageFile) : form.imageUrl}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-xl text-sm font-semibold text-white shadow-sm">
                            {saving ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Quick Order Modal */}
            <Modal isOpen={quickOrderModal} onClose={() => setQuickOrderModal(false)} title={`Quick Order: ${quickOrderData?.name}`}>
                <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <img
                            src={quickOrderData?.imageUrl}
                            alt={quickOrderData?.name}
                            className="w-12 h-12 rounded-xl object-cover bg-gray-200"
                            onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=P&background=6366f1&color=fff`; }}
                        />
                        <div>
                            <p className="text-sm font-semibold text-gray-900">{quickOrderData?.name}</p>
                            <p className="text-xs text-indigo-600 font-bold">${quickOrderData?.price?.toFixed(2)} each</p>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
                        <input
                            type="text"
                            value={qoCustomer}
                            onChange={(e) => setQoCustomer(e.target.value)}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter customer name"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                        <input
                            type="number"
                            min="1"
                            value={qoQty}
                            onChange={(e) => setQoQty(Number(e.target.value))}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-xl">
                        <span className="text-sm text-gray-600">Total Amount</span>
                        <span className="text-base font-bold text-indigo-600">${((quickOrderData?.price || 0) * qoQty).toFixed(2)}</span>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setQuickOrderModal(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
                        <button onClick={submitQuickOrder} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-sm font-semibold text-white shadow-sm">Create Order</button>
                    </div>
                </div>
            </Modal>

            {/* Confirm Delete */}
            <ConfirmDialog
                isOpen={!!deleteId}
                onConfirm={handleDelete}
                onCancel={() => setDeleteId(null)}
                title="Delete Product"
                message="Are you sure you want to delete this product? This action cannot be undone."
            />
        </div>
    );
}
