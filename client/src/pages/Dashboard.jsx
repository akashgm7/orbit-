
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, ChevronDown, MoreHorizontal, Plus } from 'lucide-react';
import SkillOrbit from '../components/SkillOrbit';

import MetricCard from '../components/MetricCard';
import RightPanel from '../components/RightPanel';
import { skillService, analyticsService } from '../services/api';
import { auth } from '../config/firebase';
import SkillModal from '../components/CreateSkillModal';

const Dashboard = () => {
    const navigate = useNavigate();
    const [skills, setSkills] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((u) => {
            setUser(u);
            if (u) {
                fetchData();
            } else {
                setLoading(false);
            }
        });
        return () => unsubscribe();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setLoading(true);
            const [skillsResult, statsResult] = await Promise.allSettled([
                skillService.getAll(),
                analyticsService.getOverview()
            ]);

            // Handle Skills
            if (skillsResult.status === 'fulfilled' && skillsResult.value?.data?.success) {
                const skillsData = skillsResult.value.data.data;
                const formattedSkills = skillsData.map(s => ({
                    ...s,
                    progress: (s.currentXp / s.nextLevelXp) * 100 // Estimate progress %
                }));
                setSkills(formattedSkills);
            } else {
                console.error("Failed to fetch skills", skillsResult.reason);
            }

            // Handle Stats
            if (statsResult.status === 'fulfilled' && statsResult.value?.data?.success) {
                setStats(statsResult.value.data.data);
            } else {
                console.error("Failed to fetch stats", statsResult.reason);
                // Set default stats to avoid UI crash
                setStats({ totalXp: 0, totalHours: 0, breakdown: [] });
            }
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCreateModal = () => {
        setShowCreateModal(true);
    };

    if (loading) return <div className="h-full flex items-center justify-center text-accent-lime">Loading Orbit...</div>;





    // Default Metrics based on Real Data
    // Default Metrics based on Real Data
    const metrics = [
        { label: 'Total XP', value: stats?.totalXp || 0, trend: 'up', isPositive: true },
        { label: 'Hours Logged', value: stats?.totalHours || 0, trend: 'up', isPositive: true, onClick: () => navigate('/analytics') },
        { label: 'Active Skills', value: skills.length, trend: 'neutral', isPositive: true, onClick: () => navigate('/tasks') },
        { label: 'Global Streak', value: user.stats?.currentGlobalStreak || 0, trend: 'up', isPositive: true },
    ];

    return (
        <div className="flex h-full bg-gray-100 dark:bg-space-black relative transition-colors duration-300">
            <SkillModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onCreated={fetchData}
            />

            {/* Middle Scrollable Section */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">

                {/* Header */}
                <header className="flex justify-between items-center px-8 py-6 shrink-0">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Stats</h1>
                        <p className="text-gray-500 dark:text-text-secondary text-sm">Analytics Overview</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="bg-white dark:bg-space-card border border-gray-200 dark:border-transparent px-4 py-2 rounded-full flex items-center gap-2 text-sm text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-space-cardLight transition-colors">
                            <div className="w-2 h-2 rounded-full bg-accent-lime" />
                            <span>{user.displayName || 'Astronaut'}</span>
                            <ChevronDown size={14} className="text-gray-500 dark:text-text-secondary ml-2" />
                        </div>
                    </div>
                </header>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">

                    {/* Row 1: Orbit & Chart */}
                    <div className="grid grid-cols-12 gap-6 h-[400px] mb-6">
                        {/* Large Card: Orbit */}
                        <div className="col-span-7 bg-white dark:bg-space-card border border-gray-200 dark:border-transparent rounded-3xl overflow-hidden relative group transition-colors duration-300">
                            {skills.length > 0 ? (
                                <SkillOrbit skills={skills} />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 dark:text-text-secondary">
                                    <p className="mb-4">No planets in orbit yet.</p>
                                    <button onClick={handleOpenCreateModal} className="flex items-center gap-2 bg-black/10 dark:bg-white/10 px-4 py-2 rounded-full hover:bg-black/20 dark:hover:bg-white/20 text-gray-900 dark:text-white transition-colors">
                                        <Plus size={16} /> Create First Skill
                                    </button>
                                </div>
                            )}

                            {/* Floating Add Button for quick testing */}
                            <button
                                onClick={handleOpenCreateModal}
                                className="absolute bottom-4 right-4 bg-gray-100 dark:bg-space-black/50 p-2 rounded-full text-gray-900 dark:text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent-lime hover:text-black dark:hover:bg-accent-lime dark:hover:text-black"
                                title="Add New Skill"
                            >
                                <Plus size={20} />
                            </button>
                        </div>

                        {/* Smaller Card: Chart */}
                        <div className="col-span-5 bg-white dark:bg-space-card border border-gray-200 dark:border-transparent rounded-3xl overflow-hidden p-6 transition-colors duration-300">
                            <h3 className="text-gray-900 dark:text-white font-bold mb-4">Focus Breakdown</h3>
                            {stats?.breakdown?.length > 0 ? (
                                <div className="space-y-4">
                                    {stats.breakdown.map(s => (
                                        <div key={s.skillId} className="space-y-1">
                                            <div className="flex justify-between text-xs text-gray-500 dark:text-text-secondary">
                                                <span>{s.name}</span>
                                                <span>{s.hours}h</span>
                                            </div>
                                            <div className="w-full h-2 bg-gray-100 dark:bg-space-black rounded-full overflow-hidden">
                                                <div className="h-full bg-accent-lime" style={{ width: `${stats.totalMinutes > 0 ? (s.minutes / stats.totalMinutes) * 100 : 0}%` }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-gray-500 dark:text-text-secondary text-sm">Log time to see breakdown.</div>
                            )}
                        </div>
                    </div>

                    {/* Row 2: Metrics */}
                    <div className="grid grid-cols-4 gap-6 mb-8">
                        {metrics.map((metric, i) => (
                            <MetricCard key={i} {...metric} />
                        ))}
                    </div>

                    {/* Row 3: Active Skills Grid */}
                    <div>
                        <div className="flex justify-between items-center mb-4 px-2">
                            <h3 className="text-gray-900 dark:text-white font-bold">Active Missions</h3>
                            <button onClick={() => navigate('/tasks')} className="text-accent-lime text-xs hover:underline">View All</button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {skills.slice(0, 4).map(skill => (
                                <div
                                    key={skill.id}
                                    onClick={() => navigate(`/skill/${skill.id}`)}
                                    className="bg-white dark:bg-space-card border border-gray-200 dark:border-transparent hover:border-accent-lime/20 dark:hover:border-accent-lime/20 hover:shadow-lg dark:hover:shadow-none hover:bg-gray-50 dark:hover:bg-space-cardLight transition-all p-4 rounded-3xl cursor-pointer group"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 dark:bg-space-black text-2xl border border-black/5 dark:border-white/5 group-hover:scale-110 transition-transform`} style={{ color: skill.color }}>
                                            {skill.icon || '🪐'}
                                        </div>
                                        <span className="text-xs text-gray-500 dark:text-text-secondary bg-gray-100 dark:bg-space-black px-2 py-1 rounded-full">{skill.currentLevel} Lvl</span>
                                    </div>
                                    <h4 className="text-gray-900 dark:text-white font-bold truncate mb-1">{skill.name}</h4>
                                    <div className="w-full h-1.5 bg-gray-200 dark:bg-space-black rounded-full overflow-hidden mb-2">
                                        <div
                                            className="h-full bg-accent-lime transition-all duration-500"
                                            style={{ width: `${(skill.currentXp / skill.nextLevelXp) * 100}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] text-gray-500 dark:text-text-secondary">
                                        <span>{skill.currentXp} XP</span>
                                        <span>{skill.nextLevelXp} XP</span>
                                    </div>
                                </div>
                            ))}

                            {/* Create New Card */}
                            <div
                                onClick={handleOpenCreateModal}
                                className="bg-white/50 dark:bg-space-card/50 hover:bg-white dark:hover:bg-space-cardLight border-2 border-dashed border-gray-300 dark:border-white/5 hover:border-accent-lime/50 transition-all p-4 rounded-3xl cursor-pointer flex flex-col items-center justify-center text-gray-500 dark:text-text-secondary hover:text-gray-900 dark:hover:text-white h-full min-h-[140px]"
                            >
                                <Plus size={24} className="mb-2" />
                                <span className="text-sm font-medium">New Mission</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Right Panel (Fixed) */}
            <RightPanel />
        </div>
    );
};

export default Dashboard;

