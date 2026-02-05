import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Plus, ListTodo, Trash2, X } from 'lucide-react';
import { todoService } from '../services/api';
import { auth } from '../config/firebase';

import { useNotification } from '../context/NotificationContext';

const RightPanel = () => {
    const { showNotification } = useNotification();
    const [currentTime, setCurrentTime] = React.useState(new Date());
    const [todos, setTodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('todo'); // 'todo' | 'done'
    const [showInput, setShowInput] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');

    React.useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Check auth and fetch todos
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((u) => {
            if (u) fetchTodos();
        });
        return () => unsubscribe();
    }, []);

    const fetchTodos = async () => {
        try {
            const { data } = await todoService.getAll();
            if (data.success) {
                setTodos(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch todos", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTodo = async (e) => {
        e.preventDefault();
        if (!newTaskTitle.trim()) return;

        try {
            const { data } = await todoService.create({ title: newTaskTitle });
            if (data.success) {
                setTodos([data.data, ...todos]); // Add to top
                setNewTaskTitle('');
                setShowInput(false);
            }
        } catch (error) {
            console.error("Failed to create todo", error);
        }
    };

    const handleToggleTodo = async (id, currentStatus) => {
        try {
            // Optimistic update
            const updatedTodos = todos.map(t => t.id === id ? { ...t, completed: !currentStatus } : t);
            setTodos(updatedTodos);

            if (!currentStatus) {
                showNotification("Mission Completed!", "success");
            }

            await todoService.update(id, { completed: !currentStatus });
        } catch (error) {
            console.error("Failed to update todo", error);
            showNotification("Failed to update status", "error");
            fetchTodos(); // Revert on error
        }
    };

    const handleDeleteTodo = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm("Delete this task?")) return;
        try {
            const updatedTodos = todos.filter(t => t.id !== id);
            setTodos(updatedTodos);
            await todoService.delete(id);
        } catch (error) {
            console.error("Failed to delete todo", error);
        }
    };

    const formatDate = (date) => {
        return new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'short' }).format(date);
    };

    const formatTime = (date) => {
        return new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
    };

    // Filter Lists
    // Filter active (todo) vs completed (done)
    const todoList = todos.filter(t => !t.completed);
    const doneList = todos.filter(t => t.completed);

    const currentList = activeTab === 'todo' ? todoList : doneList;

    return (
        <div className="w-80 bg-white dark:bg-space-card h-full p-6 flex flex-col relative border-l border-gray-200 dark:border-[#1F1F1F] transition-colors duration-300">
            {/* Clock Header */}
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <div className="relative w-3 h-3">
                        <div className="absolute inset-0 bg-accent-lime rounded-full animate-ping opacity-75"></div>
                        <div className="relative w-3 h-3 bg-accent-lime rounded-full border-2 border-white dark:border-black"></div>
                    </div>
                    <div className="flex flex-col">
                        <h2 className="text-gray-900 dark:text-white font-bold text-lg leading-none">{formatTime(currentTime)}</h2>
                        <span className="text-gray-500 dark:text-text-secondary text-xs">{formatDate(currentTime)}</span>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex p-1 bg-gray-100 dark:bg-space-black rounded-xl mb-6">
                <button
                    onClick={() => setActiveTab('todo')}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'todo' ? 'bg-white dark:bg-space-cardLight text-gray-900 dark:text-white shadow-md' : 'text-gray-500 dark:text-text-secondary hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Tasks ({todoList.length})
                </button>
                <button
                    onClick={() => setActiveTab('done')}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'done' ? 'bg-white dark:bg-space-cardLight text-accent-lime shadow-md' : 'text-gray-500 dark:text-text-secondary hover:text-gray-900 dark:hover:text-white'}`}
                >
                    Done ({doneList.length})
                </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar pb-20">
                {currentList.length > 0 ? (
                    currentList.map((task) => (
                        <div
                            key={task.id}
                            onClick={() => handleToggleTodo(task.id, task.completed)}
                            className="bg-gray-50 dark:bg-space-black/50 p-3 rounded-xl flex items-center gap-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-space-cardLight transition-all group border border-transparent hover:border-gray-200 dark:hover:border-white/5"
                        >
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${task.completed ? 'bg-accent-lime/20 text-accent-lime' : 'bg-gray-200 dark:bg-white/5 text-gray-400 dark:text-text-secondary group-hover:bg-accent-lime/10 group-hover:text-accent-lime'}`}
                            >
                                {task.completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className={`text-sm font-medium truncate transition-colors ${task.completed ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-900 dark:text-white'}`}>
                                    {task.title}
                                </h4>
                            </div>
                            <button
                                onClick={(e) => handleDeleteTodo(e, task.id)}
                                className="opacity-0 group-hover:opacity-100 text-red-500 hover:bg-red-500/10 p-1.5 rounded-lg transition-all"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center h-40 text-text-secondary opacity-50">
                        <ListTodo size={32} className="mb-2" />
                        <p className="text-xs">{activeTab === 'todo' ? 'All caught up!' : 'No completed tasks.'}</p>
                    </div>
                )}
            </div>

            {/* Input Overlay or FAB */}
            {showInput ? (
                <div className="absolute bottom-6 left-6 right-6 bg-white dark:bg-space-cardLight p-4 rounded-2xl border border-accent-lime shadow-[0_4px_20px_rgba(0,0,0,0.1)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-2">
                    <form onSubmit={handleCreateTodo} className="flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-900 dark:text-white text-sm font-bold">New Mission</span>
                            <button type="button" onClick={() => setShowInput(false)} className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                <X size={16} />
                            </button>
                        </div>
                        <input
                            autoFocus
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="Type task..."
                            className="bg-gray-50 dark:bg-space-black text-gray-900 dark:text-white px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 focus:border-accent-lime focus:outline-none placeholder:text-gray-400 dark:placeholder:text-gray-600 font-medium"
                        />
                        <button type="submit" className="bg-accent-lime text-black py-2 rounded-xl font-bold hover:brightness-110">
                            Add Task
                        </button>
                    </form>
                </div>
            ) : (
                <button
                    onClick={() => setShowInput(true)}
                    className="absolute bottom-8 right-6 w-14 h-14 bg-accent-lime rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(204,255,0,0.3)] hover:scale-105 transition-transform"
                >
                    <Plus className="text-black" size={28} />
                </button>
            )}
        </div>
    );
};

export default RightPanel;
