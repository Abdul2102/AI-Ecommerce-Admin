import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', className = '' }) {
    const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
    return (
        <div className={`flex items-center justify-center ${className}`}>
            <Loader2 className={`${sizes[size]} text-indigo-600 spinner`} />
        </div>
    );
}

export function PageLoader() {
    return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center">
                <Loader2 className="w-10 h-10 text-indigo-600 spinner mx-auto mb-3" />
                <p className="text-sm text-gray-500">Loading data...</p>
            </div>
        </div>
    );
}
