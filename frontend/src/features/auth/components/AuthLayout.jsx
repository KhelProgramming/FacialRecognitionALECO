import React from 'react';

export function AuthLayout({ children, title, subtitle }) {
    return (
        
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 font-sans">
            
            {/* The Crisp White Floating Card with an elegant top brand line */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 overflow-hidden border border-gray-100">
                
                {/* Brand Accent Top Strip */}
                <div className="absolute top-0 left-0 right-0 h-[5px] bg-[#fbbf24]" />

                {/* Header Section with isolated Circular Logo Frame */}
                <div className="text-center mb-8 flex flex-col items-center">
                    
                    {/* ALECO Circular Logo Container with light contrast ring */}
                    <div className="w-20 h-20 bg-gray-50 border border-gray-200 rounded-full flex items-center justify-center mb-4 p-2 shadow-sm">
                        <img 
                            src="/aleco-logo.png" 
                            alt="ALECO Logo" 
                            className="w-full h-full object-contain rounded-full"
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.parentNode.innerHTML = '<span class="text-gray-400 text-xs font-bold tracking-wider">ALECO</span>';
                            }}
                        />
                    </div>

                    {/* Highly legible charcoal titles */}
                    <h2 className="text-2xl font-bold text-gray-800 mb-2 tracking-tight">{title}</h2>
                    <p className="text-gray-500 text-sm max-w-[280px] mx-auto leading-relaxed">{subtitle}</p>
                </div>

                {/* Compound Form Body Injection */}
                {children}

                {/* Footer Section */}
                <div className="mt-8 text-center text-xs text-gray-400 border-t border-gray-100 pt-4">
                    <p>Strictly for authorized ALECO personnel only.</p>
                </div>
            </div>
        </div>
    );
}