// Centralized error response helper
const sendError = (res, statusCode, message) => {
  return res.status(statusCode).json({ success: false, message });
};

// Centralized success response helper
const sendSuccess = (res, statusCode, message, data = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

module.exports = { sendError, sendSuccess };
