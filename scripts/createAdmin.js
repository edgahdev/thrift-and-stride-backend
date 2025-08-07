// createAdmin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User'); // Make sure this path is correct

dotenv.config(); // Load environment variables

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  const email = 'admin@store.com';
  const plainPassword = 'admin123';
  const username = 'admin'; // 🔧 ADD THIS

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('⚠️ Admin already exists');
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const admin = new User({
    username,          // ✅ Add username to match your schema
    email,
    password: hashedPassword,
    isAdmin: true,
  });

  await admin.save();
  console.log('✅ Admin user created successfully!');
  process.exit(0);
})
.catch(err => {
  console.error('❌ MongoDB connection failed:', err.message);
  process.exit(1);
});
