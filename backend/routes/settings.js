const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { encrypt } = require('../utils/encryption');

// POST /api/settings/credentials
router.post('/credentials', async (req, res) => {
  try {
    const { email, smtpEmail, appPassword } = req.body;

    if (!email || !smtpEmail || !appPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Encrypt SMTP password
    const { encryptedData, iv } = encrypt(appPassword);

    // Generate API Key
    const rawApiKey = crypto.randomBytes(32).toString('hex');
    const hashedApiKey = crypto.createHash('sha256').update(rawApiKey).digest('hex');

    // Update or Create user
    let user = await User.findOne({ email });
    if (user) {
      user.smtpEmail = smtpEmail;
      user.encryptedAppPassword = encryptedData;
      user.encryptionIV = iv;
      user.hashedApiKey = hashedApiKey;
      await user.save();
    } else {
      user = new User({
        email,
        smtpEmail,
        encryptedAppPassword: encryptedData,
        encryptionIV: iv,
        hashedApiKey: hashedApiKey
      });
      await user.save();
    }

    // Create JWT token for dashboard access (auth scope)
    const token = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Respond. Only return API key once.
    res.json({
      message: 'Credentials saved successfully',
      apiKey: rawApiKey,
      token,
      user: {
        email: user.email,
        smtpEmail: user.smtpEmail
      }
    });

  } catch (error) {
    console.error('Error saving credentials:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
