const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const todos = [];

/**
 * @swagger
 * components:
 *   schemas:
 *     Todo:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the todo
 *         title:
 *           type: string
 *           description: The title of the todo
 *         description:
 *           type: string
 *           description: The description of the todo
 *         completed:
 *           type: boolean
 *           description: The completion status of the todo
 *         userId:
 *           type: integer
 *           description: The id of the user who created the todo
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the todo was created
 */

/**
 * @swagger
 * /api/todos:
 *   get:
 *     summary: Get all todos for the authenticated user
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of todos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Todo'
 *       401:
 *         description: Unauthorized
 */

router.get(
    '/',
    authMiddleware,
    (req, res) => {
        try {
            const userTodos = todos.filter(todo => todo.userId === req.user.id);
            res.json({
                success: true,
                todos: userTodos
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Server Error'
            });
        }
    }
);

/**
 * @swagger
 * /api/todos/{id}:
 *   get:
 *     summary: Get a todo by id
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The todo id
 *     responses:
 *       200:
 *         description: Todo details
 *       404:
 *         description: Todo not found
 */

router.get(
    '/:id',
    authMiddleware,
    (req, res) => {
        try {
            const todo = todos.find(t => t.id === parseInt(req.params.id) && t.userId === req.user.id);
            if (!todo) {
                return res.status(404).json({
                    success: false,
                    message: 'Todo not found'
                });
            }
            res.json({
                success: true,
                data: todo
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Server Error'
            });
        }
    }
);

/**
 * @swagger
 * /api/todos:
 *   post:
 *     summary: Create a new todo
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Todo created successfully
 *       400:
 *         description: Validation error
 */

router.post(
    '/',
    authMiddleware,
    [
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('description').trim().notEmpty().withMessage('Description is required')
    ],
    (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }
            const { title, description } = req.body;
            const newTodo = {
                id: todos.length + 1,
                title,
                description,
                completed: false,
                userId: req.user.id,
                createdAt: new Date().toISOString()  
            };
            todos.push(newTodo);
            res.status(201).json({ 
                success: true,
                message: 'Todo created successfully',
                data: newTodo 
            }); 

        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Server Error'
            });
        }
    }
);

/**
 * @swagger
 * /api/todos/{id}:
 *   put:
 *     summary: Update a todo
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The todo id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               completed:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Todo updated successfully
 *       404:
 *         description: Todo not found
 */

router.put(
    '/:id',
    authMiddleware,
    [
        body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
        body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
        body('completed').optional().isBoolean().withMessage('Completed must be a boolean')
    ],
    (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }
            const todoIndex = todos.findIndex(t => t.id === parseInt(req.params.id) && t.userId === req.user.id);
            if (todoIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Todo not found'
                });
            }
            const { title, description, completed } = req.body;
            if (title !== undefined) todos[todoIndex].title = title;
            if (description !== undefined) todos[todoIndex].description = description;
            if (completed !== undefined) todos[todoIndex].completed = completed;
            res.json({
                success: true,
                message: 'Todo updated successfully',
                data: todos[todoIndex]
            });         
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Server Error'
            });
        }
    }
);

/**
 * @swagger
 * /api/todos/{id}:
 *   delete:
 *     summary: Delete a todo
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: The todo id
 *     responses:
 *       200:
 *         description: Todo deleted successfully
 *       404:
 *         description: Todo not found
 */

router.delete(
    '/:id',
    authMiddleware,
    (req, res) => {
        try {
            const todoIndex = todos.findIndex(t => t.id === parseInt(req.params.id) && t.userId === req.user.id);
            if (todoIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Todo not found'
                });
            }
            todos.splice(todoIndex, 1);
            res.json({
                success: true,
                message: 'Todo deleted successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Server Error'
            });
        }
    }
);
module.exports = router;
    