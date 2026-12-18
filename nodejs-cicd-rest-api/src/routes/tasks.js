const express = require('express');
const store = require('../store');
const { validateTask } = require('../middleware/validate');

const router = express.Router();

function parseId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  req.taskId = id;
  next();
}

router.get('/', (req, res) => {
  let list = store.all();
  if (req.query.completed !== undefined) {
    list = list.filter((t) => String(t.completed) === req.query.completed);
  }
  res.json(list);
});

router.get('/:id', parseId, (req, res) => {
  const task = store.find(req.taskId);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

router.post('/', validateTask(), (req, res) => {
  const task = store.create(req.body);
  res.status(201).json(task);
});

router.put('/:id', parseId, validateTask({ partial: true }), (req, res) => {
  const { title, description, completed } = req.body;
  const changes = {};
  if (title !== undefined) changes.title = title.trim();
  if (description !== undefined) changes.description = description;
  if (completed !== undefined) changes.completed = completed;
  const task = store.update(req.taskId, changes);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

router.delete('/:id', parseId, (req, res) => {
  if (!store.remove(req.taskId)) return res.status(404).json({ error: 'Task not found' });
  res.status(204).send();
});

module.exports = router;
