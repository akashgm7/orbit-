import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to convert polar to cartesian coordinates
const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
    };
}

const OrbitSystem = ({ skills = [] }) => {
    const navigate = useNavigate();
    // Canvas dimensions
    const width = 600;
    const height = 600;
    const cx = width / 2;
    const cy = height / 2;

    // Configuration
    const minRadius = 60;
    const radiusStep = 50;

    const [hoveredSkill, setHoveredSkill] = useState(null);

    // Sort skills by difficulty/radius preference if needed, or just index
    // We reverse so outer orbits render first (behind inner ones if overlap, though wires don't matter)
    const sortedSkills = useMemo(() => {
        return skills.map((skill, index) => ({
            ...skill,
            radius: minRadius + (index * radiusStep)
        }));
    }, [skills]);

    return (
        <div className="relative flex items-center justify-center w-full h-full min-h-[500px]">
            <svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${width} ${height}`}
                className="max-w-[800px] w-full"
            >
                {/* Central Star / Core */}
                <circle cx={cx} cy={cy} r="20" fill="#fff" opacity="0.1" />
                <circle cx={cx} cy={cy} r="4" fill="#fff" />

                {sortedSkills.map((skill) => {
                    const progress = skill.progress || 0; // 0 to 100
                    const circumference = 2 * Math.PI * skill.radius;
                    // Arc length for progress
                    const strokeDashoffset = circumference - (progress / 100) * circumference;

                    // Planet Position (at the end of the progress bar, or just rotating?)
                    // "Orbit fill based on progress" -> The ring fills. Planet sits at tip.
                    const angle = (progress / 100) * 360;
                    const planetPos = polarToCartesian(cx, cy, skill.radius, angle);

                    const isHovered = hoveredSkill === skill.id;

                    return (
                        <g key={skill.id}
                            onMouseEnter={() => setHoveredSkill(skill.id)}
                            onMouseLeave={() => setHoveredSkill(null)}
                            onClick={() => navigate(`/skill/${skill.id}`)}
                            style={{ cursor: 'pointer' }}
                        >
                            {/* Track (Background Ring) */}
                            <circle
                                cx={cx}
                                cy={cy}
                                r={skill.radius}
                                fill="none"
                                className="stroke-gray-200 dark:stroke-[#1E1E1E] transition-colors duration-300"
                                strokeWidth="2"
                            />

                            {/* Progress Ring */}
                            <motion.circle
                                cx={cx}
                                cy={cy}
                                r={skill.radius}
                                fill="none"
                                stroke={skill.color}
                                strokeWidth={isHovered ? 4 : 2}
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                            />

                            {/* Planet Node */}
                            <motion.circle
                                cx={planetPos.x}
                                cy={planetPos.y}
                                r={isHovered ? 12 : 8}
                                className="fill-gray-100 dark:fill-[#121212] transition-colors duration-300"
                                stroke={skill.color}
                                strokeWidth="2"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1, cx: planetPos.x, cy: planetPos.y }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                            />
                        </g>
                    );
                })}
            </svg>

            {/* Hover Tooltip Overlay */}
            <AnimatePresence>
                {hoveredSkill && (() => {
                    const skill = skills.find(s => s.id === hoveredSkill);
                    if (!skill) return null;
                    return (
                        <motion.div
                            className="absolute bg-white/90 dark:bg-space-card/90 backdrop-blur border border-gray-200 dark:border-white/10 p-4 rounded-xl shadow-xl pointer-events-none transition-colors duration-300"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                        >
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1" style={{ color: skill.color }}>{skill.name}</h3>
                            <div className="text-xs text-gray-500 dark:text-text-secondary">
                                <p>Level {skill.level || 1}</p>
                                <p>Progress: {skill.progress}%</p>
                                <div className="mt-2 text-[10px] uppercase tracking-wider opacity-60">Click for details</div>
                            </div>
                        </motion.div>
                    )
                })()}
            </AnimatePresence>
        </div>
    );
};

export default OrbitSystem;
