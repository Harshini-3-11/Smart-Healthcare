const express = require('express');
const router = express.Router();
const { predictDisease, getPredictionHistory } = require('../controllers/predictionController');
const auth = require('../middleware/auth');
router.post('/predict', auth, predictDisease);
router.get('/history', auth, getPredictionHistory);
module.exports = router;
