import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const CursorEffect = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    // Smooth spring physics for the cursor follower
    const cursorX = useMotionValue(-100);
    const cursorY = useMotionValue(-100);

    const springConfig = { damping: 25, stiffness: 400 };
    const cursorXSpring = useSpring(cursorX, springConfig);
    const cursorYSpring = useSpring(cursorY, springConfig);

    useEffect(() => {
        const moveMouse = (e) => {
            cursorX.set(e.clientX - 16); // Center the 32px circle
            cursorY.set(e.clientY - 16);
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        const handleMouseDown = () => setIsHovering(true);
        const handleMouseUp = () => setIsHovering(false);

        window.addEventListener('mousemove', moveMouse);
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', moveMouse);
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
            {/* Main Glow Follower */}
            <motion.div
                className="absolute w-8 h-8 rounded-full bg-accent-lime/20 blur-xl"
                style={{
                    x: cursorXSpring,
                    y: cursorYSpring,
                    scale: isHovering ? 1.5 : 1,
                }}
            />

            {/* Inner Core */}
            <motion.div
                className="absolute w-2 h-2 rounded-full bg-accent-lime shadow-[0_0_10px_currentColor]"
                style={{
                    x: cursorXSpring, // Use raw values for tighter tracking on the core? No, spring is good.
                    y: cursorYSpring,
                    translateX: 12, // Offset to center in 32px box
                    translateY: 12,
                }}
            />
        </div>
    );
};

export default CursorEffect;
