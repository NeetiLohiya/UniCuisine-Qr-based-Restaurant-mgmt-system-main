const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Mock Data
let orders = [];

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'UniCuisine API is running' });
});

app.get('/api/orders', (req, res) => {
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: Math.random().toString(36).substr(2, 9).toUpperCase(),
    items: req.body.items,
    total: req.body.total,
    tableId: req.body.tableId,
    status: 'Placed',
    timestamp: new Date()
  };
  orders.push(newOrder);
  res.status(201).json(newOrder);
});

app.patch('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const orderIndex = orders.findIndex(o => o.id === id);
  
  if (orderIndex !== -1) {
    orders[orderIndex].status = status;
    res.json(orders[orderIndex]);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
