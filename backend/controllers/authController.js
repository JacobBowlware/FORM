import express from 'express';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

// Router for auth-related routes
const router = express.Router();

// Get basic user info
// Eventually, this will query the database for the user info based on the JWT token in the request header.
router.get('/getUser', async (req, res) => {
    res.json({
            id: 1,
            email: 'text@example.com'
        }
    );
})

// Refresh the JWT token using the refresh token sent in the request cookie. This will return a new access token and user info.
router.get('/refresh', async (req, res) => {
    res.json({
            accessToken: 'TEST',
            user: {
                id: 1,
                email: 'user@example.com'
            }
        }
    );
})

// Create a new user
router.post('/signup', async (req, res) => {
    const user = User.create({
        email: req.auth.email
    });
})

// Login an existing user
router.post('/login', async (req, res) => {
    const {email, password} = req.body;

    try {
        const user = await User.findOne({email});

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).send('Invalid credentials');
        }

        // Generate tokens
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken; // Save refresh token into the database
        await user.save();
        res.json({user, accessToken});
    }
    catch (error) {
        res.status(500).send('Server error');
    }
})


export default router;