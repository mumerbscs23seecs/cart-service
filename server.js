require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Cart = require('./models/Cart');

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI);

// GET — fetch a cart by session
app.get('/cart/:sessionId', async (req, res) => {
  const cart = await Cart.findOne({ sessionId: req.params.sessionId });
  res.json(cart || { sessionId: req.params.sessionId, items: [] });
});

// POST — add item to cart
app.post('/cart/:sessionId/add', async (req, res) => {
  const { productId, name, price } = req.body;
  let cart = await Cart.findOne({ sessionId: req.params.sessionId });
  if (!cart) cart = new Cart({ sessionId: req.params.sessionId, items: [] });
  const existing = cart.items.find(i => i.productId === productId);
  if (existing) existing.qty += 1;
  else cart.items.push({ productId, name, price });
  await cart.save();
  res.json(cart);
});

// DELETE — remove one item from cart
app.delete('/cart/:sessionId/item/:productId', async (req, res) => {
  const cart = await Cart.findOne({ sessionId: req.params.sessionId });
  if (cart) {
    cart.items = cart.items.filter(i => i.productId !== req.params.productId);
    await cart.save();
  }
  res.json(cart);
});

app.listen(3002, () => console.log('Cart service on port 3002'));