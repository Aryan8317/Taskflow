const sendJSON = require("../utils/sendJSON");
const tasks = [];
function create(task) {
    tasks.push(task);
    return task;
}

function findAll() {
    return [...tasks];
}

function findById(id) {
    return tasks.find((t) => t.id = id) || null;
}

function update(id, changes) {
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;
    tasks[index] = { ...tasks[index], ...changes };
    return tasks[index];
}

function deleteById(id) {
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;
    const [deletedTask] = tasks.splice(index, 1);
    return deletedTask;
}
module.exports = {
    create,
    findAll,
    findById,
    update,
    deleteById
}