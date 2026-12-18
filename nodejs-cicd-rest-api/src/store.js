// Simple in-memory data store (swap for MongoDB/PostgreSQL in production)
let tasks = [];
let nextId = 1;

module.exports = {
  all: () => tasks,
  find: (id) => tasks.find((t) => t.id === id),
  create: ({ title, description = '' }) => {
    const now = new Date().toISOString();
    const task = { id: nextId++, title, description, completed: false, createdAt: now, updatedAt: now };
    tasks.push(task);
    return task;
  },
  update: (id, changes) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return null;
    Object.assign(task, changes, { updatedAt: new Date().toISOString() });
    return task;
  },
  remove: (id) => {
    const before = tasks.length;
    tasks = tasks.filter((t) => t.id !== id);
    return tasks.length < before;
  },
  reset: () => {
    tasks = [];
    nextId = 1;
  },
};
