const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const User = require('../models/User');
const Email = require('../models/Email');
const { emailQueue } = require('../queue');

// Middleware to protect API with API Key
const apiKeyAuth = async (req, res, next) => {
  const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
  
  if (!apiKey) {
    return res.status(401).json({ error: 'API Key missing' });
  }

  const hashedApiKey = crypto.createHash('sha256').update(apiKey).digest('hex');
  
  const user = await User.findOne({ hashedApiKey });
  if (!user) {
    return res.status(403).json({ error: 'Invalid API Key' });
  }
  
  req.user = user;
  next();
};

// POST /api/v1/send
router.post('/send', apiKeyAuth, async (req, res) => {
  try {
    const { to, subject, bodyHtml } = req.body;
    
    if (!to || !subject || !bodyHtml) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const email = new Email({
      userId: req.user._id,
      recipientEmail: to,
      subject,
      bodyHtml,
      status: 'QUEUED'
    });
    await email.save();

    // Push to Queue, with exponential backoff configuration
    await emailQueue.add('send-email', {
      emailId: email._id.toString(),
      subject,
      bodyHtml,
      recipientEmail: to,
      userId: req.user._id.toString()
    }, {
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 60000 // Backoff scale: 1 min, 2 min, 4 min
      },
      removeOnComplete: true
    });

    res.status(202).json({
      message: 'Email queued successfully',
      emailId: email._id
    });
  } catch (error) {
    console.error('Queue error:', error);
    res.status(500).json({ error: 'Failed to queue email' });
  }
});

module.exports = router;
