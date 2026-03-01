Manoj:
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Redis = require('ioredis');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests' }
});
app.use('/api/', limiter);

// Redis
const redis = new Redis(process.env.REDIS_URL);

// MongoDB
mongoose.connect(process.env.MONGODB_URI, { 
  useNewUrlParser: true, 
  useUnifiedTopology: true 
}).then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// Schemas
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  email: { type: String, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'reseller'], default: 'reseller' },
  balance: { type: Number, default: 0 },
  referralCode: String,
  generatedReferralCodes: [{ code: String, used: { type: Boolean, default: false }, usedBy: String }],
  generatedKeys: [{
    key: String,
    type: { type: String, enum: ['premium', 'lifetime'] },
    price: Number,
    createdAt: { type: Date, default: Date.now }
  }],
  totalRecharge: { type: Number, default: 0 },
  totalKeysSold: { type: Number, default: 0 }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// JWT Middleware
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ success: false, error: 'No token' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ success: false, error: 'Invalid token' });
    
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ success: false, error: 'Token expired/invalid' });
  }
};

const adminAuth = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });
  next();
};

// Routes
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.json({ success: false, error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: user._id, username: user.username, role: user.role, balance: user.balance } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password, referralCode } = req.body;
    
    // Validate referral code
    const admin = await User.findOne({ 
      role: 'admin', 
      'generatedReferralCodes.code': referralCode,
      'generatedReferralCodes.used': false 
    });
    
    if (!admin) {
      return res.json({ success: false, error: 'Invalid referral code' });
    }
    
    // Mark code as used
    await User.updateOne(
      { _id: admin._id, 'generatedReferralCodes.code': referralCode },

{ $set: { 'generatedReferralCodes.$.used': true, 'generatedReferralCodes.$.usedBy': username } }
    );
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashedPassword, role: 'reseller' });
    await newUser.save();
    
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      success: true, 
      token, 
      user: { id: newUser._id, username: newUser.username, role: newUser.role, balance: newUser.balance } 
    });
  } catch (err) {
    if (err.code === 11000) {
      res.json({ success: false, error: 'Username/Email already exists' });
    } else {
      res.status(500).json({ success: false, error: 'Registration failed' });
    }
  }
});

app.get('/api/dashboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Dashboard error' });
  }
});

// ADMIN ROUTES
app.post('/api/admin/generate-referral-codes', auth, adminAuth, async (req, res) => {
  try {
    const { count } = req.body;
    const codes = [];
    for (let i = 0; i < count; i++) {
      const code = TITAN${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()};
      codes.push({ code, used: false });
    }
    
    await User.updateOne(
      { _id: req.user.id },
      { $push: { generatedReferralCodes: { $each: codes } } }
    );
    
    res.json({ success: true, codes });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Code generation failed' });
  }
});

app.get('/api/admin/resellers', auth, adminAuth, async (req, res) => {
  try {
    const resellers = await User.find({ role: 'reseller' }).select('-password -generatedKeys');
    res.json({ success: true, resellers });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Fetch failed' });
  }
});

app.post('/api/admin/recharge-reseller', auth, adminAuth, async (req, res) => {
  try {
    const { username, amount } = req.body;
    const reseller = await User.findOne({ username, role: 'reseller' });
    if (!reseller) return res.json({ success: false, error: 'Reseller not found' });
    
    reseller.balance += amount;
    reseller.totalRecharge += amount;
    await reseller.save();
    
    res.json({ success: true, message: $${amount} added to ${username}, newBalance: reseller.balance });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Recharge failed' });
  }
});

// RESELLER ROUTES
app.post('/api/reseller/generate-keys', auth, async (req, res) => {
  if (req.user.role !== 'reseller') return res.status(403).json({ success: false, error: 'Reseller only' });
  
  try {
    const { type, quantity } = req.body;
    const prices = { premium: 8, lifetime: 15 };
    const price = prices[type];
    const totalCost = price * quantity;
    
    if (req.user.balance < totalCost) {
      return res.json({ success: false, error: Insufficient balance. Need $${totalCost}, have $${req.user.balance} });
    }
    
    const keys = [];
    for (let i = 0; i < quantity; i++) {
      const key = TITAN${Date.now()}${Math.random().toString(36).substr(2, 10).toUpperCase()};
      keys.push({ key, type, price });
    }
    
    // Deduct balance
    req.user.balance -= totalCost;
    req.user.totalKeysSold += quantity;
    req.user.generatedKeys.push(...keys);
    await req.user.save();
    
    res.json({ 
      success: true, 
      keys, 
      totalCost, 
      newBalance: req.user.balance,
      message: ${quantity} ${type} keys generated! 
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Key generation failed' });
  }
});

app.get('/api/reseller/keys', auth, async (req, res) => {
  if (req.user.role !== 'reseller') return res.status(403).json({ success: false, error: 'Reseller only' });
  try {
    const user = await User.findById(req.user.id).select('generatedKeys balance totalKeysSold');
    res.json({ success: true, keys: user.generatedKeys, balance: user.balance, totalKeysSold: user.totalKeysSold });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Fetch failed' });
  }
});

// Socket.io for real-time (optional)
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

io.on('connection', (socket) => {
  console.log('🔥 User connected:', socket.id);
  socket.on('disconnect', () => console.log('👋 User disconnected'));
});

server.listen(PORT, () => {
  console.log(🚀 TITAN Server running on port ${PORT});
  console.log(📊 Mongo: ${process.env.MONGODB_URI ? 'Connected' : 'Missing URI'});
  console.log(🔴 Redis: ${process.env.REDIS_URL ? 'Connected' : 'Missing URL'});
});