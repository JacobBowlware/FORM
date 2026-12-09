const jwt = require('jsonwebtoken');

const {ACCESS_TOKEN_SECRET} = process.env;

export const verifyAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({message: 'Authorization header missing or malformed.'});
    }    

    try {
        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);
        req.auth = {
            userId: decoded._id,
            email: decoded.email,
        };
        next();
    }
    catch (error) {
        return res.status(403).json({message: 'Forbidden: Invalid or expired token.'});
    }
}