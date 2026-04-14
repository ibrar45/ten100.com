/**
 * Enterprise-standard JSON envelope for REST APIs.
 */
function sendSuccess(res, { message = 'OK', data = {}, statusCode = 200 }) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    errors: [],
  });
}

function sendFailure(res, { message, errors = [], statusCode = 500, data = null }) {
  return res.status(statusCode).json({
    success: false,
    message,
    data,
    errors,
  });
}

module.exports = {
  sendSuccess,
  sendFailure,
};
