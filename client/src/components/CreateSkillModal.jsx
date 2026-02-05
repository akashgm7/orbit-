import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { skillService } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const SkillModal = ({ isOpen, onClose, onCreated, initialData = null }) => {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('General');
    const [targetDays, setTargetDays] = useState('');
    const [selectedColor, setSelectedColor] = useState('#CCFF00');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setName(initialData.name || '');
            setCategory(initialData.category || 'General');
            setTargetDays(initialData.targetDays || '');
            setSelectedColor(initialData.color || '#CCFF00');
        } else {
            // Reset form for create mode
            setName('');
            setCategory('General');
            setTargetDays('');
            setSelectedColor('#CCFF00');
        }
    }, [initialData, isOpen]);

    const colors = [
        '#CCFF00', // Lime
        '#F5C518', // Yellow
        '#33CCFF', // Cyan
        '#FF66B2', // Pink
        '#9966FF', // Purple
        '#FF5733', // Orange
        '#00FF99', // Green
        '#FFFFFF', // White
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        try {
            setLoading(true);
            const skillData = {
                name,
                category,
                color: selectedColor,
                icon: 'star', // Default icon for now
                targetDays: targetDays ? Number(targetDays) : 0
            };

            if (initialData) {
                await skillService.update(initialData.id, skillData);
            } else {
                await skillService.create(skillData);
            }

            onCreated();
            onClose();
        } catch (error) {
            console.error('Failed to save skill:', error);
            const msg = error.response?.data?.message || error.message || 'Failed to save skill';
            console.error('Failed to save skill:', error);
            alert(`Error: ${msg}`);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const isEdit = !!initialData;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-space-card w-full max-w-md rounded-3xl p-8 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-white">{isEdit ? 'Edit Orbit' : 'New Orbit'}</h2>
                        <button onClick={onClose} className="text-text-secondary hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name Input */}
                        <div>
                            <label className="block text-sm text-text-secondary mb-2">Skill Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Learn Piano"
                                className="w-full bg-space-black border border-[#2C2C2C] text-white rounded-xl px-4 py-3 focus:outline-none focus:border-accent-lime transition-colors"
                                autoFocus
                            />
                        </div>

                        {/* Category Input */}
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block text-sm text-text-secondary mb-2">Category</label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full bg-space-black border border-[#2C2C2C] text-white rounded-xl px-4 py-3 focus:outline-none focus:border-accent-lime transition-colors accent-accent-lime"
                                >
                                    <option>General</option>
                                    <option>Coding</option>
                                    <option>Music</option>
                                    <option>Language</option>
                                    <option>Fitness</option>
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm text-text-secondary mb-2">Target Days (Goal)</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={targetDays}
                                    onChange={(e) => setTargetDays(e.target.value)}
                                    placeholder="e.g. 30"
                                    className="w-full bg-space-black border border-[#2C2C2C] text-white rounded-xl px-4 py-3 focus:outline-none focus:border-accent-lime transition-colors"
                                />
                            </div>
                        </div>

                        {/* Color Selection */}
                        <div>
                            <label className="block text-sm text-text-secondary mb-3">Orbit Color</label>
                            <div className="flex flex-wrap gap-3">
                                {colors.map(color => (
                                    <button
                                        key={color}
                                        type="button"
                                        onClick={() => setSelectedColor(color)}
                                        className={`w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center ${selectedColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-space-card' : ''}`}
                                        style={{ backgroundColor: color }}
                                    >
                                        {selectedColor === color && <Check size={14} className="text-black" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={!name.trim() || loading}
                            className="w-full bg-accent-lime text-black font-bold py-4 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 mt-4 flex items-center justify-center gap-2"
                        >
                            {loading ? (isEdit ? 'Updating...' : 'Launching...') : (isEdit ? 'Update Orbit' : 'Launch Orbit')}
                        </button>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default SkillModal;
