const apiResponse = {
  success: (res, statusCode, data) => res.status(statusCode).json({ success: true, ...data }),
  error: (res, statusCode, message, errors = []) => res.status(statusCode).json({ success: false, message, errors }),
};

module.exports = apiResponse;
