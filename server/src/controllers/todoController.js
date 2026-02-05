const { db, admin } = require('../config/firebase');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const COLLECTION_TODOS = 'todos';

// List todos (optionally filter by date, but for now list all incomplete or today's completed)
const getTodos = async (req, res) => {
    try {
        const { uid } = req.user;
        const todosRef = db.collection('users').doc(uid).collection(COLLECTION_TODOS);

        // Simple fetch all for now, client can filter or we can add query params later
        // Default sort by createdAt desc
        const snapshot = await todosRef.orderBy('createdAt', 'desc').get();

        const todos = [];
        snapshot.forEach(doc => {
            todos.push({ id: doc.id, ...doc.data() });
        });

        return successResponse(res, todos, 'Todos retrieved');
    } catch (error) {
        return errorResponse(res, 'Failed to fetch todos', 500, error);
    }
};

const createTodo = async (req, res) => {
    try {
        const { uid } = req.user;
        const { title, icon, color, bg } = req.body;

        if (!title) return errorResponse(res, 'Title is required', 400);

        const newTodo = {
            title,
            completed: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            // Optional styling fields if we want to simulate the "Mail/Phone" icons, 
            // otherwise frontend can assign random/default
            icon: icon || 'Circle',
            color: color || 'text-white',
            bg: bg || 'bg-white/10'
        };

        const docRef = await db.collection('users').doc(uid).collection(COLLECTION_TODOS).add(newTodo);

        return successResponse(res, { id: docRef.id, ...newTodo }, 'Todo created', 201);
    } catch (error) {
        return errorResponse(res, 'Failed to create todo', 500, error);
    }
};

const updateTodo = async (req, res) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;
        const updates = req.body;

        const todoRef = db.collection('users').doc(uid).collection(COLLECTION_TODOS).doc(id);

        // If toggling complete, maybe add completedAt
        if (updates.completed === true) {
            updates.completedAt = admin.firestore.FieldValue.serverTimestamp();
        }

        await todoRef.update(updates);
        return successResponse(res, { id, ...updates }, 'Todo updated');
    } catch (error) {
        return errorResponse(res, 'Failed to update todo', 500, error);
    }
};

const deleteTodo = async (req, res) => {
    try {
        const { uid } = req.user;
        const { id } = req.params;

        await db.collection('users').doc(uid).collection(COLLECTION_TODOS).doc(id).delete();
        return successResponse(res, { id }, 'Todo deleted');
    } catch (error) {
        return errorResponse(res, 'Failed to delete todo', 500, error);
    }
};

module.exports = {
    getTodos,
    createTodo,
    updateTodo,
    deleteTodo
};
