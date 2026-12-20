const http = require('node:http');
const sendJSON = require('./utils/sendJSON');
const parsebody = require('./utils/parseBody');
const validateTask = require('./validators/validateTask');
const validateContentType = require('./validators/validateContentType');
const handleError = require('./utils/handleError');
const { randomUUID } = require('node:crypto')
const tasks = [];
const server = http.createServer(async (req, res) => {
    try {
        const { method, url } = req;
        let parsedURL;
        try {
            parsedURL = new URL(url, 'http://localhost:3000');
        } catch (error) {
            error.statusCode = 400;
            handleError(res, error);
            return;
        }
        req.on('error', err => { console.error(err); });
        const segments = parsedURL.pathname.split('/');
        const isTaskItemRoute =
            segments.length === 3 &&
            segments[1] === 'tasks' &&
            segments[2] !== '';

        if (parsedURL.pathname === '/' && method === 'GET') {
            sendJSON(res, 200, { status: "success", message: "Welcome to TaskFlow" })
        } else if (parsedURL.pathname === '/tasks' && method === 'GET') {
            const priority = parsedURL.searchParams.get('priority');
            const completedParam = parsedURL.searchParams.get('completed');
            const searchParam = parsedURL.searchParams.has('search')
                ? parsedURL.searchParams.get('search')
                : parsedURL.searchParams.get('q');
            let filteredTasks = tasks;

            if (priority !== null) {
                if (!['low', 'medium', 'high'].includes(priority)) {
                    return sendJSON(res, 400, {
                        status: "error",
                        message: "priority must be one of: high, medium, low"
                    });
                }
                filteredTasks = filteredTasks.filter((t) => t.priority === priority);
            }

            if (completedParam !== null) {
                if (completedParam !== 'true' && completedParam !== 'false') {
                    return sendJSON(res, 400, {
                        status: "error",
                        message: "completed must be true or false"
                    });
                }
                const completed = completedParam === 'true';
                filteredTasks = filteredTasks.filter((t) => t.completed === completed);
            }

            if (searchParam !== null) {
                const search = searchParam.trim().toLowerCase();
                if (!search) {
                    return sendJSON(res, 400, {
                        status: "error",
                        message: "search must be a non-empty string"
                    });
                }
                filteredTasks = filteredTasks.filter((t) =>
                    t.title.toLowerCase().includes(search)
                );
            }

            const pageParam = parsedURL.searchParams.get('page');
            const limitParam = parsedURL.searchParams.get('limit');
            const page = pageParam !== null ? Number(pageParam) : 1;
            const limit = limitParam !== null ? Number(limitParam) : 10;

            if (!Number.isInteger(page) || page < 1) {
                return sendJSON(res, 400, {
                    status: "error",
                    message: "page must be a positive integer"
                });
            }

            if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
                return sendJSON(res, 400, {
                    status: "error",
                    message: "limit must be an integer between 1 and 100"
                });
            }

            const offset = (page - 1) * limit;
            const total = filteredTasks.length;
            const paginatedTasks = filteredTasks.slice(offset, offset + limit);

            return sendJSON(res, 200, {
                status: "success",
                data: paginatedTasks,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            });
        } else if (parsedURL.pathname === '/tasks' && method === 'POST') {
            validateContentType(req);

            const data = await parsebody(req);

            const errors = validateTask(data);
            if (errors.length) {
                return sendJSON(res, 400, { errors });
            }
            const id = randomUUID();
            const time = new Date().toISOString();
            const payload = {
                id,
                title: data.title.trim(),
                completed: data.completed,
                priority: data.priority,
                createdAt: time,
                updatedAt: time
            };
            tasks.push(payload);

            return sendJSON(res, 201, {
                status: "success",
                message: "Task created successfully",
                task: payload
            });
        } else if (parsedURL.pathname === '/health' && method === 'GET') {
            sendJSON(res, 200, { status: "success", message: "TaskFlow server is running" });
        } else if (method === 'GET' && isTaskItemRoute) {
            const id = segments[2];
            const foundTask = tasks.find((t) => t.id === id);
            if (!foundTask) {
                return sendJSON(res, 404, { status: "error", message: "Task not found" });
            }
            return sendJSON(res, 200, { status: "success", data: foundTask });
        } else if ((method === 'PUT' || method === 'PATCH') && isTaskItemRoute) {
            const isPatch = method === 'PATCH';
            const id = segments[2];

            validateContentType(req);
            const data = await parsebody(req);

            const errors = validateTask(data, { partial: isPatch });
            if (errors.length) {
                return sendJSON(res, 400, { errors });
            }

            const index = tasks.findIndex((t) => t.id === id);
            if (index === -1) {
                return sendJSON(res, 404, { status: "error", message: "Task not found" });
            }

            const updatedTask = {
                ...tasks[index],
                updatedAt: new Date().toISOString()
            };
            if (!isPatch || Object.hasOwn(data, 'title')) {
                updatedTask.title = data.title.trim();
            }
            if (!isPatch || Object.hasOwn(data, 'completed')) {
                updatedTask.completed = data.completed;
            }
            if (!isPatch || Object.hasOwn(data, 'priority')) {
                updatedTask.priority = data.priority;
            }
            tasks[index] = updatedTask;

            return sendJSON(res, 200, {
                status: "success",
                message: "Task updated successfully",
                task: tasks[index]
            });
        } else if (method === 'DELETE' && isTaskItemRoute) {
            const id = segments[2];
            const index = tasks.findIndex((t) => t.id === id);

            if (index === -1) {
                return sendJSON(res, 404, { status: "error", message: "Task not found" });
            }

            const [deletedTask] = tasks.splice(index, 1);

            return sendJSON(res, 200, {
                status: "success",
                message: "Task deleted successfully",
                task: deletedTask
            });
        } else {

            sendJSON(res, 404, { status: "error", message: "Route not found" });
        }
    } catch (error) {
        handleError(res, error);
    }
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => { console.log(`Server is running on port ${PORT}`); });

