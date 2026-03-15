import jwt from 'jsonwebtoken';

const authMiddleware = (req, res, next) => {
    try {
    const token = req.headers.authorization?.split(' ')[1]; // Get token from header

    if(!token){
        return res.status(401).json({
            message: 'No token, authorization denied'
        });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET); // Verify token

    req.user = decoded; // Attach user info to request
    next(); // Proceed to next middleware or route handler

    }
    catch (error) {
        res.status(401).json({
            message: 'Invalid token',
        });
    }
};

export default authMiddleware;