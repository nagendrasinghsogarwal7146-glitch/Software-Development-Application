const apiResponse = require('../helpers/apiResponse');

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  const errors = err.errors || [];
  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }
  return apiResponse.error(res, statusCode, message, errors);
};

module.exports = errorHandler;
