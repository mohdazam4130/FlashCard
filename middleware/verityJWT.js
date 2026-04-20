import jwt from 'jsonwebtoken';

const verifyJWT = (req,res, next) => {
    const token = req.cookies.token;

    if(!token) {
        res.status(401).json({
            message: "You are not authorize to access, Kindly login first"
        })
    }

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decode;
        next();
    } catch (error) {
        res.status(500).json({
            message: "Error in Protected Middleware"
        })
    }
}

export default verifyJWT;