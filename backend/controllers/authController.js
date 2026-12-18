import express from 'express';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const {JWT_REFRESH_SECRET} = process.env;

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
    // Refresh JWT token 

    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({ message: 'Refresh token missing.' });
    }

    try {
        // Verify the refresh token
        const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);

        // Verify the token still exists in mongo
        const user = await User.findById(decoded._id);
        if (!user || user.refreshToken !== refreshToken) {
            return res.status(403).json({ message: 'Invalid or revoked refresh token.' });
        }

        // Generate a new short-lived access token
        const accessToken = user.generateAccessToken();

        setCookieOptions(res, refreshToken); // Set the refresh token cookie again to extend its expiration

        // Return new access token to the user
        return res.status(200).json({accessToken: accessToken});
    }
    catch (error) {
        console.error('Error during token refresh:', error); // Debugging line
        return res.status(403).json({ message: 'Invalid refresh token.' });
    }
})

// Create a new user
router.post('/signup', async (req, res) => {
    const {email, password} = req.body;
    try {
        // Check if the user already exists with this email
        const existingUser = await User.findOne({email});
        if (existingUser) {
            return res.status(400).send('User already exists');
        }

        // Create the new user
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const newUser = new User({email, passwordHash});

        // Generate tokens 
        const accessToken = newUser.generateAccessToken();
        const refreshToken = newUser.generateRefreshToken();

        // Save refresh into the database
        newUser.refreshToken = refreshToken;

        // Save new user
        await newUser.save();

        setCookieOptions(res, refreshToken); // Set the refresh token cookie
        // send back the user and the access token 
        res.status(201).json({
            user: {
                id: newUser._id.toString(),
                email: newUser.email,
            },
            accessToken,
        });
    }
    catch (error) {
        console.error('Error during signup:', error); // Debugging line
        return res.status(500).send('Server error');
    }
})

// Login an existing user
router.post('/login', async (req, res) => {
    const {email, password} = req.body;

    try {
        const user = await User.findOne({email});

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(400).send('Invalid credentials');
        }

        // Generate tokens
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken; // Save refresh token into the database
        await user.save();

        setCookieOptions(res, refreshToken); // Set the refresh token cookie
        res.json({user, accessToken});
    }
    catch (error) {
        console.error('Error during login:', error); // Debugging line
        res.status(500).send('Server error');
    }
})

router.post('/logout', async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;

    try {
        if (refreshToken) {
            const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
            const user = await User.findById(decoded._id);
            if (user && user.refreshToken === refreshToken) {
                user.refreshToken = null;
                await user.save();
            }
        }

        res.clearCookie('refreshToken', {
            httpOnly: true,
            sameSite: 'Strict',
            path: '/api/auth',
        });
        return res.sendStatus(204);
    }
    catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            res.clearCookie('refreshToken', {
                httpOnly: true,
                sameSite: 'Strict',
                path: '/api/auth',
            });
            return res.sendStatus(204);
        }

        console.error('Error during logout:', error); // Debugging line
        return res.status(500).send('Server error');
    }
})


// Method to set the refresh token cookie with apporpriate options. This is used in both login and signup routes.
const setCookieOptions = (res, refreshToken) => {
      res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            // TODO: If we migrate to https server - we can set this. http server will not allow secure cookies to be set.
            //secure: process.env.NODE_ENV === 'production', // Use secure cookies in production (HTTPS)
            sameSite: 'Strict', // Only allow same web domain to get the cookie
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
            path: '/api/auth', // Only send this cookie to the auth endpoints
        })
}


export default router;