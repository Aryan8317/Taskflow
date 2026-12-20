const taskService = require('../services/service');
const sendJSON = require('../utils/sendJSON');
const parseBody = require('../utils/parseBody');
const validateTask = require('../validators/validateTask');
const validateContentType = require('../validators/validateContentType');

const getAllTasks = (req, res, parsedURL) => {
    const query = Object.fromEntries(parsedURL.searchParams);
    const result = taskService.getAllTasks(query);

    return sendJSON(res, 200, {
        status: 'success',
        ...result
    });
};

const getTaskById = (req, res, id) => {
    const task = taskService.getTaskById(id);

    return sendJSON(res, 200, {
        status: 'success',
        data: task
    });
};

const createTask = async (req, res) => {
    validateContentType(req);

    const data = await parseBody(req);

    const errors = validateTask(data);
    if (errors.length) {
        return sendJSON(res, 400, { errors });
    }

    const task = taskService.createTask(data);

    return sendJSON(res, 201, {
        status: 'success',
        message: 'Task created successfully',
        task
    });
};

const updateTask = async (req, res, id, { partial = false } = {}) => {
    validateContentType(req);
    const data = await parseBody(req);

    const errors = validateTask(data, { partial });
    if (errors.length) {
        return sendJSON(res, 400, { errors });
    }

    const task = taskService.updateTask(id, data, { partial });

    return sendJSON(res, 200, {
        status: 'success',
        message: 'Task updated successfully',
        task
    });
};

const deleteTask = (req, res, id) => {
    const task = taskService.deleteTask(id);

    return sendJSON(res, 200, {
        status: 'success',
        message: 'Task deleted successfully',
        task
    });
};

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};