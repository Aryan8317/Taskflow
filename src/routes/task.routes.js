const taskController = require('../controllers/task.controller');
const sendJSON = require('../utils/sendJSON');

const handleTaskRoutes = async (req, res, parsedURL) => {
    const { method } = req;
    const { pathname } = parsedURL;

    const segments = pathname.split('/');
    const isTaskItemRoute =
        segments.length === 3 &&
        segments[1] === 'tasks' &&
        segments[2] !== '';
    const taskId = isTaskItemRoute ? segments[2] : null;

    if (pathname === '/' && method === 'GET') {
        return sendJSON(res, 200, {
            status: 'success',
            message: 'Welcome to TaskFlow'
        });
    }

    if (pathname === '/health' && method === 'GET') {
        return sendJSON(res, 200, {
            status: 'success',
            message: 'TaskFlow server is running'
        });
    }

    if (pathname === '/tasks' && method === 'GET') {
        return taskController.getAllTasks(req, res, parsedURL);
    }

    if (pathname === '/tasks' && method === 'POST') {
        return await taskController.createTask(req, res);
    }

    if (isTaskItemRoute && method === 'GET') {
        return taskController.getTaskById(req, res, taskId);
    }

    if (isTaskItemRoute && (method === 'PUT' || method === 'PATCH')) {
        return await taskController.updateTask(req, res, taskId, {
            partial: method === 'PATCH'
        });
    }

    if (isTaskItemRoute && method === 'DELETE') {
        return taskController.deleteTask(req, res, taskId);
    }

    return sendJSON(res, 404, {
        status: 'error',
        message: 'Route not found'
    });
};

module.exports = handleTaskRoutes;