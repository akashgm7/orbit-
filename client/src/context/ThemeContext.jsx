import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export const ThemeProvider = ({ children }) => {
    // Default to dark mode
    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem('theme');
        return saved || 'dark';
    });

    const [accentColor, setAccentColor] = useState(() => {
        return localStorage.getItem('accentColor') || '#CCFF00'; // Default Lime
    });

    // Color Presets
    const accentPresets = [
        { name: 'Lime', value: '#CCFF00' },
        { name: 'Cyan', value: '#06b6d4' },
        { name: 'Purple', value: '#a855f7' },
        { name: 'Pink', value: '#ec4899' },
        { name: 'Orange', value: '#f97316' },
        { name: 'Blue', value: '#3b82f6' },
        { name: 'Red', value: '#ef4444' },
    ];

    // Helper to convert hex to space-separated RGB
    const hexToRgb = (hex) => {
        const bigint = parseInt(hex.replace('#', ''), 16);
        const r = (bigint >> 16) & 255;
        const g = (bigint >> 8) & 255;
        const b = bigint & 255;
        return `${r} ${g} ${b}`;
    };

    useEffect(() => {
        const root = window.document.documentElement;

        // Handle Dark Mode
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);

        // Handle Accent Color
        const rgb = hexToRgb(accentColor);
        root.style.setProperty('--accent-rgb', rgb);
        localStorage.setItem('accentColor', accentColor);

    }, [theme, accentColor]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    return (
        <ThemeContext.Provider value={{
            theme,
            toggleTheme,
            accentColor,
            setAccentColor,
            accentPresets
        }}>
            {children}
        </ThemeContext.Provider>
    );
};
