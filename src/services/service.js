const http = require('node:http');
const handleTaskRoutes = require('./routes/task.routes');
const handleError = require('./utils/handleError');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    try {
        req.on('error', (err) => {
            console.error(err);
        });

        let parsedURL;
        try {
            parsedURL = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);
        } catch (error) {
            error.statusCode = 400;
            handleError(res, error);
            return;
        }

        await handleTaskRoutes(req, res, parsedURL);
    } catch (error) {
        handleError(res, error);
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});