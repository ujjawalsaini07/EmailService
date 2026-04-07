const express = require('express');
const router = express.Router();
const Email = require('../models/Email');

// Open tracking (pixel)
router.get('/o/:emailId', async (req, res) => {
  try {
    const { emailId } = req.params;
    const email = await Email.findById(emailId);
    
    if (email) {
      if (email.status !== 'READ' && email.status !== 'CLICKED') {
        email.status = 'READ';
      }
      if (!email.openedAt) {
        email.openedAt = new Date();
      }
      await email.save();
    }
  } catch (err) {
    console.error('Tracking open error:', err);
  } finally {
    // Return a 1x1 transparent GIF
    const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    res.writeHead(200, {
      'Content-Type': 'image/gif',
      'Content-Length': pixel.length,
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    res.end(pixel);
  }
});

// Click tracking & redirect
router.get('/c/:emailId', async (req, res) => {
  try {
    const { emailId } = req.params;
    const { url } = req.query; // the encoded original URL
    
    const email = await Email.findById(emailId);
    
    if (email) {
      email.status = 'CLICKED';
      if (!email.clickedAt) {
        email.clickedAt = new Date();
      }
      await email.save();
    }
    
    if (url) {
      return res.redirect(302, url);
    } else {
      return res.status(400).send('No URL provided to redirect');
    }
  } catch (err) {
    console.error('Tracking click error:', err);
    res.status(500).send('Error occurred');
  }
});

module.exports = router;
