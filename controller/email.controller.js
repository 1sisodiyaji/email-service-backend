const Email = require('../models/Email.model');
const { sendMail } = require('../services/mailer');
const {successResponse,errorResponse} = require('../config/commonFunction');
const logger = require('../config/logger');

exports.sendEmailViaController = async (req, res) => {
  const { to, subject, html } = req.body;
  if (!to || !subject || !html) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const result = await sendMail({ to, subject, html });
    if (result.success) {
      return successResponse(res, "Email Sent Successfully", null, 200) 
    } else {
      return errorResponse(res, "Email failed after 3 retries", result.error, 403)  
    }
  } catch (err) {
    logger.error(`unexpected Error : ${err.message}`)
     return errorResponse(res, "Unexpected error",  err.message, 500) 
  }
};