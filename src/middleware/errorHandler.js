// Middleware for error handling if needed in separate file
module.exports = (err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Server Error',
        message: err.message
    });
};
