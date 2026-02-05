import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ label, value, trend, isPositive, onClick }) => {
    return (
        <div
            onClick={onClick}
            className={`bg-white dark:bg-space-card border border-gray-200 dark:border-transparent rounded-2xl p-5 flex flex-col justify-between h-32 hover:bg-gray-50 dark:hover:bg-space-cardLight transition-colors cursor-pointer group ${onClick ? 'active:scale-95' : ''}`}
        >
            <div className="flex justify-between items-start">
                <span className="text-gray-500 dark:text-[#666] text-xs uppercase tracking-wider font-semibold w-20 leading-relaxed">{label}</span>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isPositive ? 'bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-500' : 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-500'}`}>
                    {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                </div>
            </div>
            <div>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white group-hover:text-accent-lime dark:group-hover:text-accent-lime transition-colors">{value}</h3>
            </div>
        </div>
    );
};

export default MetricCard;
