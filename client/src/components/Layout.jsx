import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => {
    return (
        <div className="flex h-screen bg-gray-100 dark:bg-space-black text-gray-900 dark:text-text-primary font-sans overflow-hidden transition-colors duration-300">
            <Sidebar />
            <main className="flex-1 overflow-x-hidden overflow-y-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
