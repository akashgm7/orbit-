import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const Notification = ({ message, type, onClose }) => {
    const isSuccess = type === 'success';

    return (
        <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`
                pointer-events-auto
                flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-md min-w-[300px]
                ${isSuccess
                    ? 'bg-space-cardLight/90 border-accent-lime/50 text-white'
                    : 'bg-red-500/10 border-red-500/50 text-white'}
            `}
        >
            <div className={`p-1 rounded-full ${isSuccess ? 'bg-accent-lime/20 text-accent-lime' : 'bg-red-500/20 text-red-500'}`}>
                {isSuccess ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            </div>

            <span className="flex-1 text-sm font-medium">{message}</span>

            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                <X size={14} />
            </button>
        </motion.div>
    );
};

export default Notification;
