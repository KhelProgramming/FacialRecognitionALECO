import React, { createContext } from 'react';

const AuthFormContext = createContext();

export function AuthForm({ onSubmit, children }) {
    return (
        <AuthFormContext.Provider value={{}}>
            <form onSubmit={onSubmit} className="space-y-5">
                {children}
            </form>
        </AuthFormContext.Provider>
    );
}

AuthForm.Username = function AuthFormUsername({ name, placeholder }) {
    return (
        <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Username
            </label>
            <input 
                type="text"
                name={name}
                placeholder={placeholder}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 placeholder-gray-400 focus:ring-2 focus:ring-[#fbbf24] focus:border-[#fbbf24] focus:bg-white focus:outline-none transition-all duration-200"
                required
            />
        </div>
    );
};

AuthForm.Password = function AuthFormPassword({ name, placeholder }) {
    return (
        <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Password
            </label>
            <input 
                type="password"
                name={name}
                placeholder={placeholder}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-2.5 placeholder-gray-400 focus:ring-2 focus:ring-[#fbbf24] focus:border-[#fbbf24] focus:bg-white focus:outline-none transition-all duration-200"
                required
             />
        </div>
    );
};

AuthForm.Submit = function AuthFormSubmit({ children, isLoading }) {
    return (
        <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#fbbf24] hover:bg-[#f59e0b] text-[#0f172a] font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 active:scale-[0.99] transform"
        >
            {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-[#0f172a]" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Verifying Credentials...
                </span>
            ) : (
                children
            )}
        </button>
    );
};