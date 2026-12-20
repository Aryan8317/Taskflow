const priorities = ['low', 'medium', 'high'];
const maxTitleLen = 120;
const updatableFields = ['title', 'priority', 'completed'];

const validateTask = (data, { partial = false } = {}) => {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        return ['Body must be a JSON object'];
    }

    const errs = [];
    const hasTitle = Object.hasOwn(data, 'title');
    const hasPriority = Object.hasOwn(data, 'priority');
    const hasCompleted = Object.hasOwn(data, 'completed');

    if (partial && !hasTitle && !hasPriority && !hasCompleted) {
        errs.push(`At least one of ${updatableFields.join(', ')} must be provided`);
        return errs;
    }

    if (!partial || hasTitle) {
        const title = typeof data.title === 'string' ? data.title.trim() : '';
        if (!title) {
            errs.push('title must be a non-empty string');
        } else if (title.length > maxTitleLen) {
            errs.push(`title must not exceed ${maxTitleLen} characters`);
        }
    }

    if (!partial || hasPriority) {
        if (typeof data.priority !== 'string' || !priorities.includes(data.priority)) {
            errs.push('priority must be one of: high, medium, low');
        }
    }

    if (!partial || hasCompleted) {
        if (typeof data.completed !== 'boolean') {
            errs.push('completed must be a boolean');
        }
    }

    return errs;
};

module.exports = validateTask;