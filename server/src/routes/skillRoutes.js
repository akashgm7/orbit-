const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');

// All routes here are protected by the auth middleware used in index.js
router.get('/', skillController.getSkills);
router.post('/', skillController.createSkill);
router.get('/:id', skillController.getSkill);
router.put('/:id', skillController.updateSkill);
router.delete('/:id', skillController.deleteSkill);

module.exports = router;
