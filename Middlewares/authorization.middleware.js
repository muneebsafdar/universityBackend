import jwt from 'jsonwebtoken';

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Check if authorization header is present
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token provided, authorization denied.' });
    }

    const token = authHeader.split(' ')[1]; // Extract token from 'Bearer <token>'

    try {
        // Verify the token using the secret key
        const decoded = jwt.verify(token, 'asim');  // 'asim' is your secret key
        
        // Attach user information from the token to the request object
        req.user = decoded;
        next(); // Proceed to the next middleware or route handler
    } catch (error) {
        return res.status(401).json({ message: 'Token is not valid.' });
    }
};

export { authenticate };
