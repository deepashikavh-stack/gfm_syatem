import React from 'react';
import { Building2 } from 'lucide-react';

export const BSMView: React.FC = () => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 text-gray-500 p-8">
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center max-w-lg">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                    <Building2 size={40} className="text-blue-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Building Systems Management</h2>
                <p className="text-gray-500 mb-6">
                    This module is currently under development. It will include controls for HVAC, Lighting, and Energy Monitoring.
                </p>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold uppercase tracking-wide">
                    Coming Soon
                </span>
            </div>
        </div>
    );
};
