const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), storeName: user.storeName },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { storeName, email, password } = req.body;
    if (!storeName || !email || !password) {
      return res.status(400).json({ error: 'storeName, email y password son requeridos' });
    }
    const exists = await User.findOne({ $or: [{ email }, { storeName }] });
    if (exists) return res.status(409).json({ error: 'Tienda o email ya registrado' });

    const user = await User.create({ storeName, email, password });
    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, storeName, password } = req.body;
    if ((!email && !storeName) || !password) {
      return res.status(400).json({ error: 'email o storeName + password requeridos' });
    }
    const user = await User.findOne(email ? { email } : { storeName });
    if (!user) return res.status(401).json({ error: 'Credenciales invalidas' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: 'Credenciales invalidas' });

    const token = signToken(user);
    res.json({ user, token });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
