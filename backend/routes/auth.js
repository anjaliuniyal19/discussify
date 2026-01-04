const express = require('express');
const { signup, login } = require('../controllers/authController');
const { signupValidation, loginValidation, validate } = require('../middleware/validation');

const router = express.Router();

router.post('/signup', signupValidation, validate, signup);
router.post('/login', loginValidation, validate, login);

module.exports = router;