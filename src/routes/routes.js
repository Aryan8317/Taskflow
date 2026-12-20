const express=require('express');
const taskController=require('../controllers/controller')
const router=express.Router();

const requireJson = (req, res, next) => {
    const contentType = (req.headers['content-type'] || '')
        .split(';')[0]
        .trim()
        .toLowerCase();

    if (contentType !== 'application/json') {
        const error = new Error('Content-Type must be application/json');
        error.statusCode = 415;
        return next(error);
    }

    return next();
};

router.get('/',taskController.getAllTasks);
router.get('/:id',taskController.getTaskById);
router.post('/',requireJson,taskController.createTask);
router.put('/:id',requireJson,taskController.updateTask);

router.patch('/:id',
requireJson,
(req, res, next) =>
taskController.updateTask(req, res, next, { partial: true }));

router.delete('/:id',taskController.deleteTask)

module.exports=router;