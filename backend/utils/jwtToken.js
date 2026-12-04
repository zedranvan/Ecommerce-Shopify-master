// Create token and saving the in cookies and send response

const sendToken = (user, statusCode, res) => {
  const token = user.getJwtToken();

  // Cookie options: use secure + sameSite none only in production (HTTPS)
  const isProduction = process.env.NODE_ENV === "production";
  const options = {
    expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
  };

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    user,
    token,
  });
};
module.exports = sendToken;
