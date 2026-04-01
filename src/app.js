const express = require('express');
const app = express();

app.use(express.json());

let todos = [
  { id: 1, title: 'Buy groceries', done: false },
  { id: 2, title: 'Write tests', done: true },
];
let nextId = 3;

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Todo API', version: '1.0.0' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

app.get('/api/todos/:id', (req, res) => {
  const todo = todos.find((t) => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  res.json(todo);
});

app.post('/api/todos', (req, res) => {
  const { title } = req.body;
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }
  const todo = { id: nextId++, title: title.trim(), done: false };
  todos.push(todo);
  res.status(201).json(todo);
});
// hello world
app.patch('/api/todos/:id', (req, res) => {
  const todo = todos.find((t) => t.id === parseInt(req.params.id));
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  if (typeof req.body.done === 'boolean') todo.done = req.body.done;
  if (req.body.title) todo.title = req.body.title.trim();
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const index = todos.findIndex((t) => t.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Todo not found' });
  todos.splice(index, 1);
  res.status(204).send();
});

app._reset = () => {
  todos = [
    { id: 1, title: 'Buy groceries', done: false },
    { id: 2, title: 'Write tests', done: true },
  ];
  nextId = 3;
};

module.exports = app;
