const { randomUUID } = require('node:crypto');
const taskRepository = require('../repositories/task.repository');

const validPriorities = ['low', 'medium', 'high'];

function createHttpError(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function getAllTasks(query = {}) {
    const hasPriority = Object.hasOwn(query, 'priority');
    const hasCompleted = Object.hasOwn(query, 'completed');
    const hasSearch = Object.hasOwn(query, 'search');
    const hasQ = Object.hasOwn(query, 'q');
    const searchParam = hasSearch ? query.search : hasQ ? query.q : undefined;

    let filteredTasks = taskRepository.findAll();

    if (hasPriority) {
        if (!validPriorities.includes(query.priority)) {
            throw createHttpError(400, 'priority must be one of: high, medium, low');
        }
        filteredTasks = filteredTasks.filter((t) => t.priority === query.priority);
    }

    if (hasCompleted) {
        if (query.completed !== 'true' && query.completed !== 'false') {
            throw createHttpError(400, 'completed must be true or false');
        }
        const completed = query.completed === 'true';
        filteredTasks = filteredTasks.filter((t) => t.completed === completed);
    }

    if (searchParam !== undefined) {
        if (typeof searchParam !== 'string') {
            throw createHttpError(400, 'search must be a non-empty string');
        }
        const search = searchParam.trim().toLowerCase();
        if (!search) {
            throw createHttpError(400, 'search must be a non-empty string');
        }
        filteredTasks = filteredTasks.filter((t) =>
            t.title.toLowerCase().includes(search)
        );
    }

    const page = Object.hasOwn(query, 'page') ? Number(query.page) : 1;
    const limit = Object.hasOwn(query, 'limit') ? Number(query.limit) : 10;

    if (!Number.isInteger(page) || page < 1) {
        throw createHttpError(400, 'page must be a positive integer');
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw createHttpError(400, 'limit must be an integer between 1 and 100');
    }

    const offset = (page - 1) * limit;
    const total = filteredTasks.length;
    const data = filteredTasks.slice(offset, offset + limit);

    return {
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

function getTaskById(id) {
    const task = taskRepository.findById(id);
    if (!task) {
        throw createHttpError(404, 'Task not found');
    }
    return task;
}

function createTask(data) {
    const time = new Date().toISOString();
    const task = {
        id: randomUUID(),
        title: data.title.trim(),
        completed: data.completed,
        priority: data.priority,
        createdAt: time,
        updatedAt: time
    };
    return taskRepository.create(task);
}

function updateTask(id, data, { partial = false } = {}) {
    const changes = {
        updatedAt: new Date().toISOString()
    };

    if (!partial || Object.hasOwn(data, 'title')) {
        changes.title = data.title.trim();
    }
    if (!partial || Object.hasOwn(data, 'completed')) {
        changes.completed = data.completed;
    }
    if (!partial || Object.hasOwn(data, 'priority')) {
        changes.priority = data.priority;
    }

    const updatedTask = taskRepository.update(id, changes);
    if (!updatedTask) {
        throw createHttpError(404, 'Task not found');
    }
    return updatedTask;
}

function deleteTask(id) {
    const deletedTask = taskRepository.deleteById(id);
    if (!deletedTask) {
        throw createHttpError(404, 'Task not found');
    }
    return deletedTask;
}

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};