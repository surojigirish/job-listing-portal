const roleMiddleware = (allowedRole) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          message: "Not authorized"
        });
      }

      if (req.user.role !== allowedRole) {
        return res.status(403).json({
          message: "Access denied. Insufficient permissions."
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        message: "Role verification failed"
      });
    }
  };
};

export default roleMiddleware;