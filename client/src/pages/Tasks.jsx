import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { skillService } from '../services/api'; // Reuse existing services
import SkillModal from '../components/CreateSkillModal'; // Reused modal
import RightPanel from '../components/RightPanel';
import { auth } from '../config/firebase';

const Tasks = () => {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingSkill, setEditingSkill] = useState(null); // For edit mode
    const [user, setUser] = useState(null);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((u) => {
            setUser(u);
            if (u) {
                fetchTasks();
            } else {
                setLoading(false);
            }
        });
        return () => unsubscribe();
    }, []);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const { data } = await skillService.getAll();
            setSkills(data.data);
        } catch (error) {
            console.error("Failed to fetch tasks", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (skill) => {
        setEditingSkill(skill);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this orbit? This cannot be undone.')) {
            try {
                await skillService.delete(id);
                fetchTasks(); // Refresh list
            } catch (error) {
                console.error("Failed to delete task", error);
                alert("Failed to delete task");
            }
        }
    };

    const handleCreate = () => {
        setEditingSkill(null);
        setShowModal(true);
    };

    const handleModalClose = () => {
        setShowModal(false);
        setEditingSkill(null);
    };

    if (loading) return <div className="h-full flex items-center justify-center text-accent-lime">Loading Tasks...</div>;

    if (!user) return (
        <div className="h-full flex flex-col items-center justify-center text-white gap-4">
            <h2 className="text-2xl font-bold">Please Sign In</h2>
            <p className="text-gray-400">You must be logged in to manage tasks.</p>
        </div>
    );

    return (
        <div className="flex h-full bg-gray-100 dark:bg-space-black relative transition-colors duration-300">
            <SkillModal
                isOpen={showModal}
                onClose={handleModalClose}
                onCreated={fetchTasks}
                initialData={editingSkill} // Pass data for editing
            />

            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <header className="flex justify-between items-center px-8 py-6 shrink-0 border-b border-gray-200 dark:border-white/5 transition-colors duration-300">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Tasks & Skills</h1>
                        <p className="text-gray-500 dark:text-text-secondary text-sm">Manage your orbits</p>
                    </div>
                    <button
                        onClick={handleCreate}
                        className="bg-accent-lime text-black px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                    >
                        <Plus size={18} /> New Task
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar">
                    {skills.length === 0 ? (
                        <div className="text-center text-gray-500 dark:text-text-secondary mt-20">
                            <p>No tasks found. Create one to get started!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {skills.map(skill => (
                                <div key={skill.id} className="bg-white dark:bg-space-card rounded-2xl p-6 border border-gray-200 dark:border-white/5 hover:border-accent-lime/20 dark:hover:border-white/10 transition-colors group relative shadow-sm dark:shadow-none">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-4 h-4 rounded-full shadow-[0_0_10px_currentColor]"
                                                style={{ backgroundColor: skill.color, color: skill.color }}
                                            />
                                            <div>
                                                <Link to={`/skill/${skill.id}`} className="block hover:underline">
                                                    <h3 className="text-gray-900 dark:text-white font-bold text-lg">{skill.name}</h3>
                                                </Link>
                                                <span className="text-xs text-gray-500 dark:text-text-secondary bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-md">{skill.category}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleEdit(skill)}
                                                className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg text-gray-400 dark:text-text-secondary hover:text-gray-900 dark:hover:text-white transition-colors"
                                                title="Edit"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(skill.id)}
                                                className="p-2 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-lg text-gray-400 dark:text-text-secondary hover:text-red-600 dark:hover:text-red-500 transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm text-gray-500 dark:text-text-secondary">
                                            <span>Level {skill.level}</span>
                                            <span className="flex items-center gap-1"><span className="text-accent-lime">🔥 {skill.streak?.current || 0}</span> | {skill.currentXp} / {skill.nextLevelXp} XP</span>
                                        </div>
                                        <div className="h-2 bg-gray-100 dark:bg-black rounded-full overflow-hidden">
                                            <div
                                                className="h-full transition-all duration-500"
                                                style={{
                                                    width: `${(skill.currentXp / skill.nextLevelXp) * 100}%`,
                                                    backgroundColor: skill.color
                                                }}
                                            />
                                        </div>
                                        {/* Target Progress */}
                                        {skill.targetDays > 0 && (
                                            <div className="mt-2 text-xs">
                                                <div className="flex justify-between text-gray-500 dark:text-text-secondary mb-1">
                                                    <span>Goal: {skill.totalSessions || 0}/{skill.targetDays} Days</span>
                                                    <span>{Math.round(((skill.totalSessions || 0) / skill.targetDays) * 100)}%</span>
                                                </div>
                                                <div className="h-1.5 bg-gray-100 dark:bg-black rounded-full overflow-hidden border border-gray-200 dark:border-white/5">
                                                    <div
                                                        className="h-full bg-accent-lime transition-all duration-500"
                                                        style={{ width: `${Math.min(((skill.totalSessions || 0) / skill.targetDays) * 100, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            {/* Right Panel (Fixed) */}
            <RightPanel />
        </div>
    );
};

export default Tasks;
