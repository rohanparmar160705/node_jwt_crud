// Error handling middleware
// notFound creates a 404 error; errorHandler formats error responses
// Centralizes error response logic for consistent API behavior

function notFound(req, res, next) {
    // Build a 404 error and forward to error handler
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    // Use response status if already set, otherwise default to 500
    const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
    res.status(statusCode).json({
        message: err.message || 'Server Error'
    });
}

module.exports = { notFound, errorHandler };

// End of middleware/errorMiddleware.js
// Attach at the end of the middleware chain in server.js


