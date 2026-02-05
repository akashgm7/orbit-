import React, { useState, useEffect } from 'react';
import { X, User, Trophy, Zap, Settings, Shield, LogOut, Download, Moon, Volume2, Palette, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../config/firebase';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';

const ProfileModal = ({ isOpen, onClose, user, stats }) => {
    const { showNotification } = useNotification();
    const { theme, toggleTheme, accentColor, setAccentColor, accentPresets } = useTheme();
    const [activeSection, setActiveSection] = useState('overview'); // overview, badges, settings, account

    if (!isOpen) return null;

    const handleLogout = async () => {
        if (window.confirm('Are you sure you want to logout?')) {
            try {
                await auth.signOut();
                onClose();
            } catch (error) {
                console.error("Logout failed", error);
            }
        }
    };

    const handleExport = () => {
        showNotification("Exporting data...", "success");
        // Mock export
        setTimeout(() => showNotification("Data exported to CSV", "success"), 1500);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="fixed left-24 top-8 bottom-8 w-[480px] bg-space-card border border-white/10 rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-white/5 bg-space-black/50 relative">
                            <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-white">
                                <X size={20} />
                            </button>

                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-accent-lime flex items-center justify-center text-black font-bold text-2xl">
                                    {user?.displayName?.[0] || 'A'}
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">{user?.displayName || 'Astronaut'}</h2>
                                    <p className="text-text-secondary text-sm">@{user?.email?.split('@')[0]}</p>
                                </div>
                            </div>

                            <div className="mt-6">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-white font-medium">Level {stats?.level || 1}</span>
                                    <span className="text-accent-lime">{stats?.xp || 0} / {stats?.nextLevelXP || 1000} XP</span>
                                </div>
                                <div className="h-2 bg-space-black rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-accent-lime transition-all duration-1000 ease-out"
                                        style={{ width: `${Math.min(((stats?.xp || 0) / (stats?.nextLevelXP || 1000)) * 100, 100)}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">

                            {/* Progress Snapshot */}
                            <section>
                                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Progress Snapshot</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-space-black/50 p-4 rounded-2xl border border-white/5">
                                        <div className="text-accent-lime mb-1"><Zap size={20} /></div>
                                        <div className="text-2xl font-bold text-white">{stats?.streak || 0}</div>
                                        <div className="text-xs text-gray-500">Day Streak</div>
                                    </div>
                                    <div className="bg-space-black/50 p-4 rounded-2xl border border-white/5">
                                        <div className="text-purple-400 mb-1"><Trophy size={20} /></div>
                                        <div className="text-2xl font-bold text-white">{stats?.totalXp || 0}</div>
                                        <div className="text-xs text-gray-500">Total XP</div>
                                    </div>
                                </div>
                            </section>

                            {/* Achievements (Mock) */}
                            <section>
                                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Recent Badges</h3>
                                <div className="grid grid-cols-4 gap-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="aspect-square bg-space-black/50 rounded-xl border border-white/5 flex items-center justify-center text-2xl grayscale hover:grayscale-0 transition-all cursor-pointer">
                                            🏅
                                        </div>
                                    ))}
                                    <div className="aspect-square bg-space-black/30 rounded-xl border border-white/5 flex items-center justify-center text-gray-700">
                                        🔒
                                    </div>
                                </div>
                            </section>

                            {/* Preferences */}
                            <section>
                                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Preferences</h3>
                                <div className="space-y-2">
                                    <div
                                        onClick={toggleTheme}
                                        className="bg-space-black/50 p-3 rounded-xl flex items-center justify-between border border-white/5 cursor-pointer hover:bg-white/5 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Moon size={18} className="text-gray-400" />
                                            <span className="text-sm text-white">Theme</span>
                                        </div>
                                        {/* Visual Toggle Switch */}
                                        <div className={`w-11 h-6 rounded-full relative transition-colors border border-white/10 ${theme === 'dark' ? 'bg-accent-lime' : 'bg-gray-600'}`}>
                                            <div className={`absolute top-1 w-4 h-4 rounded-full shadow-sm transition-all duration-300 ${theme === 'dark' ? 'translate-x-[22px] bg-black' : 'translate-x-1 bg-white'}`} />
                                        </div>
                                    </div>
                                    <div className="bg-space-black/50 p-3 rounded-xl border border-white/5 hover:bg-white/5 transition-colors">
                                        <div className="flex items-center justify-between mb-3 cursor-pointer" onClick={() => setActiveSection(activeSection === 'colors' ? 'overview' : 'colors')}>
                                            <div className="flex items-center gap-3">
                                                <Palette size={18} className="text-gray-400" />
                                                <span className="text-sm text-white">Accent Color</span>
                                            </div>
                                            <div
                                                className="w-4 h-4 rounded-full shadow-[0_0_10px_currentColor] transition-colors duration-300"
                                                style={{ backgroundColor: accentColor }}
                                            />
                                        </div>

                                        {/* Color Grid */}
                                        <div className="grid grid-cols-7 gap-2 pt-2 border-t border-white/5">
                                            {accentPresets.map((color) => (
                                                <button
                                                    key={color.name}
                                                    onClick={() => setAccentColor(color.value)}
                                                    className={`w-8 h-8 rounded-full border-2 transition-all duration-300 flex items-center justify-center relative group ${accentColor === color.value ? 'border-white scale-110' : 'border-transparent hover:scale-105'}`}
                                                    style={{ backgroundColor: color.value }}
                                                    title={color.name}
                                                >
                                                    {accentColor === color.value && (
                                                        <div className="w-2 h-2 bg-white rounded-full shadow-sm" />
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-space-black/50 p-3 rounded-xl flex items-center justify-between border border-white/5 cursor-pointer hover:bg-white/5 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <Volume2 size={18} className="text-gray-400" />
                                            <span className="text-sm text-white">Sounds</span>
                                        </div>
                                        <span className="text-xs text-accent-lime">On</span>
                                    </div>
                                </div>
                            </section>

                            {/* Account */}
                            <section>
                                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Account</h3>
                                <div className="space-y-2">
                                    <button onClick={handleExport} className="w-full bg-space-black/50 p-3 rounded-xl flex items-center gap-3 border border-white/5 hover:bg-white/5 transition-colors text-left text-white">
                                        <Download size={18} className="text-gray-400" />
                                        <span className="text-sm">Export Data</span>
                                    </button>
                                    <button onClick={handleLogout} className="w-full bg-red-500/10 p-3 rounded-xl flex items-center gap-3 border border-red-500/20 hover:bg-red-500/20 transition-colors text-left text-red-500">
                                        <LogOut size={18} />
                                        <span className="text-sm">Log Out</span>
                                    </button>
                                </div>
                            </section>

                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ProfileModal;
