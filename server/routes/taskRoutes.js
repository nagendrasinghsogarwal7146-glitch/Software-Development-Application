const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { listTasks, getTask, createTaskHandler, updateTaskHandler, deleteTaskHandler, completeTask } = require('../controllers/taskController');

const router = express.Router();
router.use(authMiddleware);

router.get('/', listTasks);
router.get('/:id', getTask);
router.post('/', createTaskHandler);
router.patch('/:id', updateTaskHandler);
router.delete('/:id', deleteTaskHandler);
router.patch('/:id/complete', completeTask);

module.exports = router;
