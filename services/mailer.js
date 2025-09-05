const nodemailer = require('nodemailer');
const Email = require('../models/Email.model');
const logger = require('../config/logger');

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_HOST,
  auth: {
    user: process.env.USER_EMAIL,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendMail({ to, subject, html }, maxRetries = 3) {
  const mailData = {
    from: process.env.USER_EMAIL,
    to,
    subject,
    html,
    status: 'sent',
    sentAt: null,
    error: null,
    retries: 0,
  };

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const info = await transporter.sendMail({
        from: mailData.from,
        to,
        subject,
        html,
      });

      mailData.sentAt = new Date();
      mailData.retries = attempt;
      await Email.create(mailData);
      logger.info(`Email trying to send to ${to} : ${attempt} attempt`);
      return { success: true, info };
    } catch (error) {
      mailData.retries = attempt;
      mailData.error = error.message;
      logger.error(`Email send Failed for ${to} Storing in DB`);
      if (attempt === maxRetries) {
        mailData.status = 'failed';
        await Email.create(mailData);
        return { success: false, error: error.message };
      }
    }
  }
}

module.exports = { sendMail };
