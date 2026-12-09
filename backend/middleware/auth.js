import jwt from 'jsonwebtoken';

const {JWT_ACCESS_SECRET} = process.env;

export const verifyAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    console.log('Authorization header:', authHeader); // Debugging line
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({message: 'Authorization header missing or malformed.'});
    }    

    try {
        const token = authHeader.split(' ')[1];

        console.log('Token:', token); // Debugging line

        const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
        req.auth = {
            userId: decoded._id,
            email: decoded.email,
        };
        next();
    }
    catch (error) {
        console.error('Error verifying token:', error); // Debugging line
        return res.status(403).json({message: 'Forbidden: Invalid or expired token.'});
    }
}