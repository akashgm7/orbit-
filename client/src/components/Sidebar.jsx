import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, BarChart2, CheckSquare, Settings, LogOut } from 'lucide-react';
import { cn } from '../utils/cn';
import { auth } from '../config/firebase'; // Static import
import { analyticsService } from '../services/api';
import ProfileModal from './ProfileModal';

const Sidebar = () => {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState({ level: 1, xp: 0, streak: 0, totalXp: 0 });

    const fetchStats = async (currentUser) => {
        if (!currentUser) return;
        try {
            const { data } = await analyticsService.getOverview();
            if (data.data) {
                setStats({
                    level: 1, // Default lvl for now
                    xp: data.data.totalXp % 1000,
                    streak: currentUser.stats?.currentGlobalStreak || 0,
                    totalXp: data.data.totalXp
                });
            }
        } catch (err) {
            console.error("Failed to fetch sidebar stats", err);
        }
    };

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (u) => {
            setUser(u);
            if (u) fetchStats(u);
        });
        return () => unsubscribe();
    }, []);

    // Re-fetch when profile opens to ensure data is fresh
    useEffect(() => {
        if (isProfileOpen && user) {
            fetchStats(user);
        }
    }, [isProfileOpen, user]);

    const navItems = [
        { icon: Home, path: '/', label: 'Home' },
        { icon: BarChart2, path: '/analytics', label: 'Stats' },
        { icon: CheckSquare, path: '/tasks', label: 'Tasks' },
        { icon: Settings, path: '/settings', label: 'Settings' },
    ];

    const handleLogout = async () => {
        if (window.confirm('Are you sure you want to abort the mission and logout?')) {
            try {
                await auth.signOut();
            } catch (error) {
                console.error("Logout failed", error);
            }
        }
    };

    return (
        <>
            <div className="flex flex-col items-center w-20 h-screen py-8 bg-white dark:bg-space-dark border-r border-gray-200 dark:border-[#1F1F1F] z-50 relative transition-colors duration-300">
                {/* Logo Placeholder - Clickable Profile */}
                <div className="mb-12">
                    <button
                        onClick={() => setIsProfileOpen(true)}
                        className="w-10 h-10 rounded-full bg-accent-lime flex items-center justify-center font-bold text-black text-xl italic hover:scale-110 hover:shadow-[0_0_15px_rgba(204,255,0,0.5)] transition-all cursor-pointer"
                        title="Open Profile"
                    >
                        {user?.photoURL ? (
                            <img src={user.photoURL} alt="Profile" className="w-full h-full rounded-full object-cover" />
                        ) : (
                            "//"
                        )}
                    </button>
                </div>

                {/* Nav Items */}
                <nav className="flex-1 flex flex-col gap-8 w-full items-center">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                cn(
                                    "relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300",
                                    isActive
                                        ? "bg-accent-lime text-black shadow-[0_0_15px_rgba(204,255,0,0.4)]"
                                        : "text-gray-400 hover:text-black dark:hover:text-white"
                                )
                            }
                        >
                            <item.icon size={22} strokeWidth={2.5} />
                        </NavLink>
                    ))}
                </nav>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="text-gray-400 hover:text-black dark:hover:text-white mt-auto transition-colors"
                    title="Logout"
                >
                    <LogOut size={22} />
                </button>
            </div>

            {/* Profile Modal */}
            <ProfileModal
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
                user={user}
                stats={stats}
            />
        </>
    );
};

export default Sidebar;
