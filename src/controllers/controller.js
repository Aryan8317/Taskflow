const taskService = require('../services/service');
const validateTask = require('../validators/validateTask');

const getAllTasks = (req, res, next) => {
    try {
        const result = taskService.getAllTasks(req.query);
        return res.status(200).json({
            status: 'success',
            ...result
        });
    } catch (err) {
        return next(err);
    }
};

const getTaskById = (req, res, next) => {
    try {
        const task = taskService.getTaskById(req.params.id);
        return res.status(200).json({
            status: 'success',
            data: task
        });
    } catch (err) {
        return next(err);
    }
};

const createTask = (req, res, next) => {
    try {
        const errors = validateTask(req.body);
        if (errors.length) {
            return res.status(400).json({ errors });
        }

        const task = taskService.createTask(req.body);
        return res.status(201).json({
            status: 'success',
            message: 'Task created successfully',
            task
        });
    } catch (err) {
        return next(err);
    }
};

const updateTask = (req, res, next, { partial = false } = {}) => {
    try {
        const isPartial = partial || req.method === 'PATCH';
        const errors = validateTask(req.body, { partial: isPartial });
        if (errors.length) {
            return res.status(400).json({ errors });
        }

        const task = taskService.updateTask(req.params.id, req.body, { partial: isPartial });
        return res.status(200).json({
            status: 'success',
            message: 'Task updated successfully',
            task
        });
    } catch (err) {
        return next(err);
    }
};

const deleteTask = (req, res, next) => {
    try {
        const task = taskService.deleteTask(req.params.id);
        return res.status(200).json({
            status: 'success',
            message: 'Task deleted successfully',
            task
        });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};