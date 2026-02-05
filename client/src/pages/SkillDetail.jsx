import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle, Flame, Calendar as CalendarIcon, Check } from 'lucide-react';
import { NavLink, useParams } from 'react-router-dom';
import Calendar from 'react-calendar';
import { skillService, logService } from '../services/api';
import 'react-calendar/dist/Calendar.css';
import { format, isSameDay, parseISO } from 'date-fns';

const SkillDetail = () => {
    const { id } = useParams();
    const [skill, setSkill] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [logging, setLogging] = useState(false);

    useEffect(() => {
        if (id) {
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchData = async () => {
        setLoading(true);
        try {
            console.log("Fetching skill:", id);
            const skillRes = await skillService.get(id);
            if (skillRes.data.success) {
                setSkill(skillRes.data.data);
            } else {
                console.error("Skill API returned success:false");
            }
        } catch (error) {
            console.error("Failed to fetch skill details", error);
        }

        try {
            const logsRes = await logService.get(id);
            if (logsRes.data.success) {
                setLogs(logsRes.data.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch logs", error);
        }

        setLoading(false);
    };

    const handleDailyCheckIn = async () => {
        try {
            setLogging(true);
            await logService.create({
                skillId: id,
                durationMinutes: 30, // Standard daily block
                notes: 'Daily completion',
                date: new Date().toISOString()
            });
            fetchData(); // Refresh to see updated streak/XP/calendar
        } catch (error) {
            console.error("Failed to log progress", error);
            alert("Failed to sign daily log.");
        } finally {
            setLogging(false);
        }
    };

    if (loading) return <div className="h-full flex items-center justify-center text-accent-lime">Loading Data...</div>;
    if (!skill) return <div className="h-full flex items-center justify-center text-red-500">Orbit not found.</div>;

    // Check if logged today
    const today = new Date();
    const isLoggedToday = logs.some(log => isSameDay(parseISO(log.date), today));

    // Tile Class Logic for Calendar
    const tileClassName = ({ date, view }) => {
        if (view === 'month') {
            const hasLog = logs.some(log => isSameDay(parseISO(log.date), date));
            if (hasLog) {
                return 'bg-accent-lime text-black font-bold rounded-lg'; // Tailor this in CSS if inline classes don't work reliably with library
            }
        }
        return 'text-text-secondary'; // Default text color
    };

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <NavLink to="/tasks" className="inline-flex items-center text-text-secondary hover:text-white mb-6 transition-colors">
                <ArrowLeft size={20} className="mr-2" /> Back to Orbits
            </NavLink>

            <div className="grid grid-cols-12 gap-8">
                {/* Main Skill Info */}
                <div className="col-span-8 space-y-6">
                    <div className="bg-white dark:bg-space-card rounded-3xl p-8 flex items-center justify-between relative overflow-hidden shadow-sm dark:shadow-none transition-colors duration-300">
                        {/* Background Glow */}
                        <div
                            className="absolute -right-20 -top-20 w-64 h-64 rounded-full blur-[100px] opacity-20 pointer-events-none"
                            style={{ backgroundColor: skill.color }}
                        />

                        <div className="z-10">
                            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{skill.name}</h1>
                            <div className="flex items-center gap-4 text-gray-500 dark:text-text-secondary">
                                <span className="px-3 py-1 bg-gray-100 dark:bg-white/10 rounded-full text-xs uppercase tracking-wider">{skill.category}</span>
                                <span className="text-accent-lime flex items-center gap-1 font-bold">
                                    <Flame size={18} fill="currentColor" /> {skill.streak?.current || 0} Day Streak
                                </span>
                            </div>
                        </div>
                        {/* Planet Visual */}
                        <div
                            className="w-24 h-24 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.1)] relative z-10"
                            style={{
                                backgroundColor: skill.color,
                                boxShadow: `0 0 40px ${skill.color}50`
                            }}
                        />
                    </div>

                    {/* Progress & Check-in */}
                    <div className="bg-white dark:bg-space-card rounded-3xl p-8 shadow-sm dark:shadow-none transition-colors duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <CalendarIcon size={20} className="text-accent-lime" /> Daily Progress
                            </h2>

                            {!isLoggedToday ? (
                                <button
                                    onClick={handleDailyCheckIn}
                                    disabled={logging}
                                    className="bg-accent-lime text-black font-bold px-6 py-3 rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 disabled:scale-100"
                                >
                                    {logging ? 'Signing...' : (
                                        <>
                                            <CheckCircle size={20} /> Complete for Today
                                        </>
                                    )}
                                </button>
                            ) : (
                                <div className="flex items-center gap-2 text-accent-lime font-bold bg-accent-lime/10 px-6 py-3 rounded-xl border border-accent-lime/20">
                                    <Check size={20} /> Today Complete
                                </div>
                            )}
                        </div>

                        {/* Custom Calendar Container */}
                        <div className="calendar-container bg-gray-50 dark:bg-space-black p-6 rounded-2xl border border-gray-200 dark:border-white/5 transition-colors duration-300">
                            <Calendar
                                tileClassName={tileClassName}
                                className="bg-transparent border-none w-full text-gray-900 dark:text-white font-sans"
                            />
                        </div>

                        <div className="mt-6 text-sm text-gray-500 dark:text-text-secondary text-center">
                            You&apos;ve logged {logs.length} sessions for this orbit.
                        </div>
                    </div>
                </div>

                {/* Sidebar Stats */}
                <div className="col-span-4 space-y-6">
                    <div className="bg-white dark:bg-space-card rounded-3xl p-6 shadow-sm dark:shadow-none transition-colors duration-300">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Orbit Status</h3>

                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm mb-2 text-gray-500 dark:text-text-secondary">
                                    <span>Level {skill.level}</span>
                                    <span>{skill.currentXp} / {skill.nextLevelXp} XP</span>
                                </div>
                                <div className="w-full h-3 bg-gray-100 dark:bg-space-black rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-accent-lime transition-all duration-1000 relative"
                                        style={{ width: `${(skill.currentXp / skill.nextLevelXp) * 100}%`, backgroundColor: skill.color }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 animate-pulse" />
                                    </div>
                                </div>
                            </div>

                            {/* Target Progress */}
                            {skill.targetDays > 0 && (
                                <div className="mt-4">
                                    <div className="flex justify-between text-sm mb-2 text-gray-500 dark:text-text-secondary">
                                        <span>Goal: {skill.totalSessions || 0}/{skill.targetDays} Days</span>
                                        <span>{Math.round(((skill.totalSessions || 0) / skill.targetDays) * 100)}%</span>
                                    </div>
                                    <div className="w-full h-3 bg-gray-100 dark:bg-space-black rounded-full overflow-hidden border border-gray-200 dark:border-white/5">
                                        <div
                                            className="h-full bg-accent-lime transition-all duration-1000 relative"
                                            style={{ width: `${Math.min(((skill.totalSessions || 0) / skill.targetDays) * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 dark:bg-space-black p-4 rounded-xl text-center transition-colors duration-300">
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{skill.streak?.max || 0}</div>
                                    <div className="text-xs text-gray-500 dark:text-text-secondary uppercase tracking-widest mt-1">Best Streak</div>
                                </div>
                                <div className="bg-gray-50 dark:bg-space-black p-4 rounded-xl text-center transition-colors duration-300">
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{Math.floor((skill.totalMinutes || 0) / 60)}h</div>
                                    <div className="text-xs text-gray-500 dark:text-text-secondary uppercase tracking-widest mt-1">Total Time</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                /* Calendar Customization Overrides */
                .react-calendar {
                    background: transparent;
                    color: #111827; /* gray-900 */
                    border: none;
                    width: 100%;
                    font-family: inherit;
                    transition: color 0.3s ease;
                }
                .dark .react-calendar {
                    color: white;
                }

                .react-calendar__navigation button {
                    color: #111827;
                    min-width: 44px;
                    background: none;
                    transition: color 0.3s ease;
                }
                .dark .react-calendar__navigation button {
                    color: white;
                }

                .react-calendar__navigation button:enabled:hover,
                .react-calendar__navigation button:enabled:focus {
                    background-color: rgba(0,0,0,0.05);
                }
                .dark .react-calendar__navigation button:enabled:hover,
                .dark .react-calendar__navigation button:enabled:focus {
                    background-color: rgba(255,255,255,0.1);
                }

                .react-calendar__month-view__weekdays {
                    text-transform: uppercase;
                    font-size: 0.75rem;
                    color: #6B7280; /* gray-500 */
                }
                .dark .react-calendar__month-view__weekdays {
                    color: #888;
                }

                .react-calendar__tile {
                    color: #374151; /* gray-700 */
                    padding: 12px;
                    border-radius: 8px;
                    transition: all 0.2s ease;
                }
                .dark .react-calendar__tile {
                    color: #ccc;
                }

                .react-calendar__tile:enabled:hover,
                .react-calendar__tile:enabled:focus {
                    background-color: rgba(0,0,0,0.05);
                }
                .dark .react-calendar__tile:enabled:hover,
                .dark .react-calendar__tile:enabled:focus {
                    background-color: rgba(255,255,255,0.1);
                }

                .react-calendar__tile--now {
                    background: transparent;
                    border: 1px solid rgb(var(--accent-rgb));
                    color: rgb(var(--accent-rgb)) !important;
                }
                /* Active / Logged tiles logic handled via tileClassName class injection */
                .bg-accent-lime {
                    background-color: rgb(var(--accent-rgb)) !important;
                    color: black !important;
                }
            `}</style>
        </div>
    );
};

export default SkillDetail;
