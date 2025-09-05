const express = require('express');
const router = express.Router();
const EmailController = require('../controller/email.controller');

router.post('/send', EmailController.sendEmailViaController);

module.exports = router;
