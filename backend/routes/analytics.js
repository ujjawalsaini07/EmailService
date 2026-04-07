const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Email = require('../models/Email');

// JWT Auth middleware for dashboard
const jwtAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// GET /api/analytics/summary
router.get('/summary', jwtAuth, async (req, res) => {
  try {
    const userId = req.userId;
    
    const totalSent = await Email.countDocuments({ userId, status: { $in: ['SENT', 'READ', 'CLICKED'] }});
    const totalOpened = await Email.countDocuments({ userId, status: { $in: ['READ', 'CLICKED'] }});
    const totalClicked = await Email.countDocuments({ userId, status: 'CLICKED' });
    const totalFailed = await Email.countDocuments({ userId, status: 'FAILED' });
    
    const openRate = totalSent > 0 ? ((totalOpened / totalSent) * 100).toFixed(2) + '%' : '0%';
    const clickRate = totalOpened > 0 ? ((totalClicked / totalOpened) * 100).toFixed(2) + '%' : '0%';
    const failureRate = totalSent + totalFailed > 0 ? ((totalFailed / (totalSent + totalFailed)) * 100).toFixed(2) + '%' : '0%';

    res.json({
      totalSent,
      totalOpened,
      totalClicked,
      totalFailed,
      openRate,
      clickRate,
      failureRate
    });
  } catch (error) {
    console.error('Analytics summary error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/analytics/logs
router.get('/logs', jwtAuth, async (req, res) => {
  try {
    const userId = req.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;

    const query = { userId };
    if (status) {
      query.status = status;
    }

    const logs = await Email.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const totalLogs = await Email.countDocuments(query);

    res.json({
      logs,
      totalPages: Math.ceil(totalLogs / limit),
      currentPage: page,
      totalLogs
    });

  } catch (error) {
    console.error('Analytics logs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
