import React, { useEffect, useState } from 'react';
import ActivityChart from '../components/ActivityChart';
import DistributionChart from '../components/DistributionChart';
import { analyticsService } from '../services/api';
import { format, subDays, startOfDay, isSameDay, parseISO } from 'date-fns';

const Analytics = () => {
    const [dailyData, setDailyData] = useState([]);
    const [days, setDays] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();

        // Refresh when window gets focus (in case user logged a task in another tab)
        const onFocus = () => fetchStats();
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
    }, []);

    const [taskBreakdown, setTaskBreakdown] = useState([]);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const { data } = await analyticsService.getOverview();

            if (data.success) {
                console.log("[Analytics] Received Data:", data.data);
                const daily = data.data.dailyActivity || [];
                // Sort by date just in case
                // const minData = daily.map(d => d.minutes); // Old Simple Bar Logic
                const dayLabels = daily.map(d => format(parseISO(d.date), 'EEE')); // 'Mon', 'Tue'

                setDailyData(daily); // Pass full objects for Stacked Chart
                setDays(dayLabels);
                setTaskBreakdown(data.data.breakdown || []);
            }
        } catch (error) {
            console.error("Failed to fetch analytics", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Deep Analytics</h1>

            {/* Charts Row */}
            <div className="grid grid-cols-12 gap-6 mb-6">
                {/* Main Activity Chart */}
                <div className="col-span-8 bg-white dark:bg-space-card rounded-3xl overflow-hidden h-[400px] border border-gray-200 dark:border-transparent transition-colors duration-300">
                    <ActivityChart
                        data={dailyData}
                        labels={days}
                        title="Daily Focus (Last 7 Days)"
                    />
                </div>

                {/* Distribution Chart */}
                <div className="col-span-4 bg-white dark:bg-space-card rounded-3xl overflow-hidden h-[400px] border border-gray-200 dark:border-transparent transition-colors duration-300">
                    <DistributionChart
                        data={taskBreakdown.map(t => ({ name: t.name, value: t.minutes, color: t.color || '#white' }))}
                        title="Focus Distribution"
                    />
                </div>
            </div>

            {/* Task Breakdown */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Task Performance</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {taskBreakdown.map(task => (
                    <div key={task.skillId} className="bg-white dark:bg-space-card rounded-2xl p-6 border border-gray-200 dark:border-white/5 transition-colors duration-300">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{task.name}</h3>
                            <span className="text-accent-lime text-xs font-bold px-2 py-1 bg-accent-lime/10 rounded-lg">{task.hours}h</span>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs text-gray-500 dark:text-text-secondary">
                                <span>Weekly Velocity</span>
                                <span>{task.velocity} h/week</span>
                            </div>
                            <div className="flex justify-between text-xs text-gray-500 dark:text-text-secondary">
                                <span>Frequency</span>
                                <span>{task.frequency} days</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {taskBreakdown.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-space-card rounded-3xl border border-gray-200 dark:border-white/5 transition-colors duration-300">
                    <div className="w-16 h-16 rounded-full bg-accent-lime/10 flex items-center justify-center mb-4">
                        <span className="text-3xl">🚀</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Deep Analytics Offline</h3>
                    <p className="text-gray-500 dark:text-text-secondary text-center max-w-md mb-6">
                        Sensors are active but detecting no activity.
                        Complete your first mission to activate the telemetry systems.
                    </p>
                    <button
                        onClick={() => window.location.href = '/tasks'}
                        className="bg-accent-lime text-black px-6 py-2 rounded-full font-bold hover:scale-105 transition-transform"
                    >
                        Launch Task
                    </button>
                </div>
            )}
        </div>
    );
};

export default Analytics;
