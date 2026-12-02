const express = require('express');
const router = express.Router();
const { recommendProducts } = require('../controllers/aiController');

// Route: POST /api/ai/recommend
router.post('/recommend', recommendProducts);

module.exports = router;