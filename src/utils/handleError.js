const sendJSON = require('./sendJSON');
const handleError = (res, error) => {
    if (res.destroyed || res.writableEnded) {
        return;
    }
    if (res.headersSent) {
        res.destroy();
        return;
    }
    const statusCode = error.statusCode || 500;
    console.error(error.message);
    const message = statusCode >= 500 ?
        "Internal server error" : error.message;
    if (statusCode === 413) {
        res.setHeader('Connection', 'close');
    }
    return sendJSON(res, statusCode, {
        status: "error",
        message: message
    });

};
module.exports = handleError;