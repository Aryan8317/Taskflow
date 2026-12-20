const validateContentType = (req) => {
    const contentType = (req.headers['content-type'] || '')
        .split(';')[0]
        .trim()
        .toLowerCase();

    if (contentType !== 'application/json') {
        const error = new Error("Content-Type must be application/json");

        error.statusCode = 415;

        throw error;
    }
};

module.exports = validateContentType;