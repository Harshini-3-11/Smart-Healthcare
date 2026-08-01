const express = require('express');
const router = express.Router();
const { getMedications, addMedication, deleteMedication } = require('../controllers/medicationController');
const auth = require('../middleware/auth');
router.get('/', auth, getMedications);
router.post('/', auth, addMedication);
router.delete('/:id', auth, deleteMedication);
module.exports = router;
