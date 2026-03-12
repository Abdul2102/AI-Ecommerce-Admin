export function StatusBadge({ status }) {
    const styles = {
        Pending: 'badge-pending',
        Shipped: 'badge-shipped',
        Delivered: 'badge-delivered',
        Cancelled: 'badge-cancelled',
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${status === 'Delivered' ? 'bg-green-600' :
                    status === 'Shipped' ? 'bg-blue-600' :
                        status === 'Pending' ? 'bg-amber-600' :
                            'bg-red-600'
                }`} />
            {status}
        </span>
    );
}

export function EmptyState({ message = 'No data found', icon }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            {icon && <div className="mb-4 opacity-30">{icon}</div>}
            <p className="text-base font-medium text-gray-500">{message}</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters</p>
        </div>
    );
}

export function Pagination({ page, pages, onPageChange }) {
    if (pages <= 1) return null;
    return (
        <div className="flex items-center justify-center gap-2 pt-4">
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
                Previous
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                    key={p}
                    onClick={() => onPageChange(p)}
                    className={`w-8 h-8 rounded-lg text-sm font-semibold ${p === page
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    {p}
                </button>
            ))}
            <button
                onClick={() => onPageChange(page + 1)}
                disabled={page === pages}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
                Next
            </button>
        </div>
    );
}

export function ConfirmDialog({ isOpen, onConfirm, onCancel, title, message }) {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-bounce-in">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-red-600 text-xl">⚠️</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 text-center mb-2">{title || 'Are you sure?'}</h3>
                <p className="text-sm text-gray-500 text-center mb-6">{message || 'This action cannot be undone.'}</p>
                <div className="flex gap-3">
                    <button
                        id="confirm-cancel"
                        onClick={onCancel}
                        className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        id="confirm-delete"
                        onClick={onConfirm}
                        className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 rounded-xl text-sm font-semibold text-white shadow-sm"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
