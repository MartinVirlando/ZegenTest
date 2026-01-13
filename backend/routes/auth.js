const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const users = []; 

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - username
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           description: The user's username
 *         password:
 *           type: string
 *           description: The user's password
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error or user already exists
 */

router.post(
    '/register',
    [
        body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters long'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
    ],
    async (req, res) => {
        try {
          const errors = validationResult(req);
          if (!errors.isEmpty()) {
              return res.status(400).json({ 
                  success: false,
                  errors: errors.array() 
              });
          }  
          const{ username, password} = req.body;
          const existingUser = users.find(user => user.username === username);
          if (existingUser) {
              return res.status(400).json({ 
                  success: false,
                  message: 'Username already exists' 
              });
          }
          const hashPass = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(password, hashPass);

          const newUser = {
            id: users.length + 1,
            username,
            password: hashedPassword
          };
          users.push(newUser);
          
          const token = jwt.sign(
            { id: newUser.id, username: newUser.username },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
          );
          res.status(201).json({ 
            success: true,
            message: 'User registered successfully',
            token,
            user: { id: newUser.id, username: newUser.username }
          });

        }catch (error) {
            res.status(500).json({
                success: false,
                message: 'Server Error'
            });
        }
    }
)

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid credentials
 */

router.post(
    '/login',
    [
        body('username').trim().notEmpty().withMessage('Username is required'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ 
                    success: false,
                    errors: errors.array() 
                });
            }
            const { username, password } = req.body;
            const user = users.find(user => user.username === username);
            if (!user) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Invalid credentials' 
                });
            }
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(400).json({ 
                    success: false,
                    message: 'Invalid credentials' 
                });
            }
            const token = jwt.sign(
                { id: user.id, username: user.username },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );
            res.json({ 
                success: true,
                message: 'Login successful',
                token,
                user: { id: user.id, username: user.username }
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