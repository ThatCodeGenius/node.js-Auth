const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({
      success: false,
      message:
        "Access denied, no token provided. You can't continue without a token",
    });
  }

  //decode user's information. I.e to get user's information
  try {
    const decodedTokenInfo = jwt.verify(token, process.env.JWT_SECRET_KEY); //This code checks if a login token is valid and trustworthy.

    req.userInfo = decodedTokenInfo;
    next();
  } catch (e) {
    return res.status(401).json({
      success: false,
      message: "Access denied, mismatched, expired or no token provided",
    });
  }
};

module.exports = authMiddleware;
