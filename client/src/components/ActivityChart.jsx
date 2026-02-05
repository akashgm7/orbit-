import React from 'react';

const ActivityChart = ({ data, labels, title = "Weekly Activity" }) => {
    // data: Array of { totalMinutes, skills: [{ name, color, minutes }] }

    // Fallback if no data
    const chartData = data?.length > 0 ? data : Array(7).fill({ totalMinutes: 0, skills: [] });
    const chartLabels = labels?.length > 0 ? labels : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    // Determine Y-Axis Scale
    const maxDay = Math.max(...chartData.map(d => d.totalMinutes || 0), 60); // Min scale 60m

    return (
        <div className="w-full h-full p-6 flex flex-col">
            <div className="mb-8 flex justify-between items-end">
                <h3 className="text-gray-500 dark:text-text-secondary text-sm font-medium">{title}</h3>
                <span className="text-[10px] text-gray-500 dark:text-text-secondary">Scale: {Math.round(maxDay / 60)}h</span>
            </div>

            <div className="flex-1 flex items-end justify-between gap-2">
                {chartData.map((day, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">

                        {/* Track Container */}
                        <div className="w-full max-w-[24px] bg-gray-100 dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2C2C2C] rounded-full h-full relative overflow-hidden flex flex-col-reverse justify-start transition-colors duration-300">
                            {/* Stacked Bars (column-reverse logic or similar) */}
                            {day.skills && day.skills.length > 0 ? (
                                day.skills.map((skill, idx) => {
                                    const heightPct = (skill.minutes / maxDay) * 100;
                                    return (
                                        <div
                                            key={idx}
                                            className="w-full relative group transition-all duration-500 hover:brightness-125"
                                            style={{
                                                height: `${heightPct}%`,
                                                backgroundColor: skill.color
                                            }}
                                        >
                                            {/* Tooltip */}
                                            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-20 pointer-events-none border border-white/10">
                                                {skill.name}: {skill.minutes}m
                                            </div>
                                        </div>
                                    );
                                })
                            ) : null}
                        </div>

                        {/* Label */}
                        <span className="text-[10px] text-gray-500 dark:text-text-secondary">{chartLabels[i]}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ActivityChart;
