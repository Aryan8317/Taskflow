const express=require('express');
const taskController=require('../controllers/task.controller')
const router=express.Router();

router.get('/',taskController.getAllTasks);
router.get('/:id',taskController.getTaskById);
router.post('/',taskController.createTask);
router.put('/:id',taskController.updateTask);

router.patch('/:id',
(req, res, next) =>
taskController.updateTask(req, res, next, { partial: true }));

router.delete('/:id',taskController.deleteTask)

module.exports=router;