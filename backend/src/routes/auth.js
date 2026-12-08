const router = require('express').Router();
const { register, login, getProfile, updateProfile, updatePassword } = require('../controllers/authController');
const authGuard = require('../middleware/authGuard');

router.post('/register', register);
router.post('/login', login);
router.get('/me', authGuard, getProfile);
router.patch('/profile', authGuard, updateProfile);
router.patch('/password', authGuard, updatePassword);

module.exports = router;
