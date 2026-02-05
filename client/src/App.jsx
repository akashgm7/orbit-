import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import SkillDetail from './pages/SkillDetail';
import Tasks from './pages/Tasks';
import Auth from './pages/Auth';
import CursorEffect from './components/CursorEffect';
import { auth } from './config/firebase';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((u) => {
            setUser(u);
            setLoading(false);
        });

        // Safety timeout: If Firebase doesn't respond in 2s, stop loading (allows fallback to Login)
        const timeout = setTimeout(() => {
            setLoading(false);
        }, 2000);

        return () => {
            unsubscribe();
            clearTimeout(timeout);
        };
    }, []);

    if (loading) return <div className="h-screen bg-gray-100 dark:bg-space-black flex items-center justify-center text-black dark:text-accent-lime">Initializing...</div>;

    return (
        <Router>
            <CursorEffect />
            <Routes>
                <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/" />} />

                <Route path="/" element={user ? <Layout /> : <Navigate to="/auth" />}>
                    <Route index element={<Dashboard />} />
                    {/* Placeholders for other routes */}
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="skill/:id" element={<SkillDetail />} />
                    <Route path="tasks" element={<Tasks />} />
                    <Route path="settings" element={<div className="p-10">Settings Page</div>} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;
