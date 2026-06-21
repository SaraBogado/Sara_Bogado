import React, { useEffect, useState } from 'react';

export default function SlideAlert({ message, type = 'success', onClose }) {
    const [shouldRender, setShouldRender] = useState(false);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        if (message) {
            setShouldRender(true);
            setIsExiting(false);
            const timer = setTimeout(() => {
                handleClose();
            }, 4000); // Auto hide after 4 seconds
            return () => clearTimeout(timer);
        }
    }, [message]);

    const handleClose = () => {
        setIsExiting(true);
        setTimeout(() => {
            setShouldRender(false);
            if (onClose) onClose();
        }, 400); // Matches slideOutLeft animation duration
    };

    if (!shouldRender || !message) return null;

    const isSuccess = type === 'success';

    return (
        <div
            className={`fixed bottom-5 left-5 z-50 flex items-center max-w-md p-4 rounded-xl shadow-lg border ${
                isExiting ? 'animate-slide-out' : 'animate-slide-in'
            } ${
                isSuccess
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
        >
            <div className={`mr-3 flex items-center justify-center w-8 h-8 rounded-full ${
                isSuccess ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}>
                {isSuccess ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                )}
            </div>
            <div className="flex-1 text-sm font-semibold pr-2">
                {message}
            </div>
            <button
                onClick={handleClose}
                className="text-slate-400 hover:text-slate-600 transition-colors duration-150"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
}
