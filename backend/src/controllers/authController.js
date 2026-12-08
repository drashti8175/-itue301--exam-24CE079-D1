const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const isStrongPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 8 &&
  /[a-z]/.test(password) &&
  /[A-Z]/.test(password) &&
  /\d/.test(password);

const toPublicCustomer = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || !phone)
      return res.status(400).json({ success: false, message: 'name, email, phone and password are required' });
    if (name.trim().length < 2)
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });
    if (!/^[6-9]\d{9}$/.test(phone.trim()))
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit Indian mobile number' });
    if (!isStrongPassword(password))
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and include uppercase, lowercase, and a number' });

    const hashed = await bcrypt.hash(password, 10);
    // Role is intentionally fixed here; clients can never self-register as agents/admins.
    const customer = await Customer.create({ name: name.trim(), email, password: hashed, phone: phone.trim(), role: 'customer' });
    res.status(201).json({ success: true, message: 'Registered successfully', id: customer._id });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'email and password are required' });

    const user = await Customer.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    // Explicit fields ensure a selected password hash can never leave the API.
    res.json({
      success: true,
      token,
      customer: toPublicCustomer(user),
    });
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await Customer.findById(req.user.id).lean();
    if (!user) return res.status(404).json({ success: false, message: 'Account not found' });
    res.json({ success: true, customer: toPublicCustomer(user) });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    if (!name || name.trim().length < 2)
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });
    if (!phone || !/^[6-9]\d{9}$/.test(phone.trim()))
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit Indian mobile number' });

    const user = await Customer.findByIdAndUpdate(
      req.user.id,
      { $set: { name: name.trim(), phone: phone.trim() } },
      { new: true, runValidators: true },
    );
    if (!user) return res.status(404).json({ success: false, message: 'Account not found' });
    res.json({ success: true, customer: toPublicCustomer(user) });
  } catch (err) {
    next(err);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Current and new passwords are required' });
    if (!isStrongPassword(newPassword))
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and include uppercase, lowercase, and a number' });

    const user = await Customer.findById(req.user.id).select('+password');
    if (!user) return res.status(404).json({ success: false, message: 'Account not found' });
    if (!(await bcrypt.compare(currentPassword, user.password)))
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getProfile, updateProfile, updatePassword };
