import React from 'react';
import { Database } from 'lucide-react';

export const SAPView: React.FC = () => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 text-gray-500 p-8">
            <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center max-w-lg">
                <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mb-6">
                    <Database size={40} className="text-purple-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">SAP Integration</h2>
                <p className="text-gray-500 mb-6">
                    This module is currently under development. It will provide seamless integration with SAP ERP systems for asset and inventory tracking.
                </p>
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold uppercase tracking-wide">
                    Coming Soon
                </span>
            </div>
        </div>
    );
};
