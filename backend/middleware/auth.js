const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to protect routes - verify JWT token
 */
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check if token exists in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        error: 'Not authorized to access this route'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from token
      req.user = await User.findById(decoded.id);
      
      if (!req.user) {
        return res.status(401).json({
          error: 'User no longer exists'
        });
      }

      next();
    } catch (err) {
      return res.status(401).json({
        error: 'Not authorized to access this route'
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to check if user is admin
 */
exports.authorize = async (req, res, next) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({
        error: 'Not authorized to perform this action'
      });
    }
    next();
  } catch (error) {
    next(error);
  }
};