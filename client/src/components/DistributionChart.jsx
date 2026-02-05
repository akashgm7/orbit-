import React from 'react';

const DistributionChart = ({ data, title = "Task Distribution" }) => {
    // data: [{ name, value, color }]

    if (!data || data.length === 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-text-secondary">
                <p>No data to display</p>
            </div>
        );
    }

    const total = data.reduce((acc, item) => acc + item.value, 0);
    let currentAngle = 0;

    // Calculate segments for SVG Pie
    // A simple approach using conic-gradient for simplicity or SVG path
    // Let's use SVG paths for better control and hover effects

    const createPieSegment = (startAngle, endAngle, color, index) => {
        const x1 = 50 + 50 * Math.cos(Math.PI * startAngle / 180);
        const y1 = 50 + 50 * Math.sin(Math.PI * startAngle / 180);
        const x2 = 50 + 50 * Math.cos(Math.PI * endAngle / 180);
        const y2 = 50 + 50 * Math.sin(Math.PI * endAngle / 180);

        // Large arc flag
        const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

        const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

        return (
            <path
                key={index}
                d={pathData}
                fill={color}
                className="hover:opacity-80 transition-opacity cursor-pointer transform origin-center hover:scale-105"
            />
        );
    };

    return (
        <div className="w-full h-full p-6 flex flex-col">
            <h3 className="text-gray-500 dark:text-text-secondary text-sm font-medium mb-6">{title}</h3>

            <div className="flex-1 flex gap-8 items-center justify-center">
                {/* Chart */}
                <div className="relative w-40 h-40 shrink-0">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 overflow-visible">
                        {total === 0 ? (
                            // Empty State Ring
                            <circle cx="50" cy="50" r="50" fill="#333" className="opacity-20" />
                        ) : (
                            data.map((item, i) => {
                                const percentage = item.value / total;
                                const angle = percentage * 360;
                                const start = currentAngle;
                                const end = currentAngle + angle;
                                currentAngle += angle;

                                // Handle single item case (full circle)
                                if (data.length === 1) {
                                    return <circle key={i} cx="50" cy="50" r="50" fill={item.color} />;
                                }

                                return createPieSegment(start, end, item.color, i);
                            })
                        )}
                        {/* Cutout for Donut effect - Match Card Background */}
                        <circle cx="50" cy="50" r="35" className="fill-white dark:fill-space-card transition-colors duration-300" />
                    </svg>

                    {/* Center Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">{data.length}</span>
                        <span className="text-[10px] text-gray-500 dark:text-text-secondary">SOURCES</span>
                    </div>
                </div>

                {/* Legend */}
                <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[200px] custom-scrollbar">
                    {data.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                                <span className="text-gray-900 dark:text-white truncate max-w-[100px]">{item.name}</span>
                            </div>
                            <span className="text-gray-500 dark:text-text-secondary">{total > 0 ? Math.round((item.value / total) * 100) : 0}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DistributionChart;
