const { Worker } = require('bullmq');
const nodemailer = require('nodemailer');
const { connection } = require('./queue');
const Email = require('./models/Email');
const User = require('./models/User');
const { decrypt } = require('./utils/encryption');
const { injectTracking } = require('./utils/tracking');

const emailWorker = new Worker('email-sending', async job => {
  const { emailId, subject, bodyHtml, recipientEmail, userId } = job.data;
  
  // 1. Fetch from DB
  const emailDoc = await Email.findById(emailId);
  if (!emailDoc) {
    throw new Error(`Email sequence ${emailId} not found`);
  }
  
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  try {
    // 2. Decrypt App Password
    const decryptedAppPassword = decrypt(user.encryptedAppPassword, user.encryptionIV);

    // 3. Inject Tracking (pixel and rewrites)
    const finalHtml = injectTracking(bodyHtml, emailId);

    // 4. Send via SMTP
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', // Customize if a different provider is used
      port: 465,
      secure: true,
      auth: {
        user: user.smtpEmail,
        pass: decryptedAppPassword
      }
    });

    await transporter.sendMail({
      from: user.smtpEmail,
      to: recipientEmail,
      subject: subject,
      html: finalHtml
    });

    // 5. Update Status
    emailDoc.status = 'SENT';
    emailDoc.sentAt = new Date();
    await emailDoc.save();
    
    return { success: true };

  } catch (error) {
    emailDoc.retryCount += 1;
    emailDoc.failureLog = error.message;
    // Set to FAILED if maximum attempts reached
    if (job.attemptsMade >= job.opts.attempts - 1) {
      emailDoc.status = 'FAILED';
    }
    await emailDoc.save();
    throw error;
  }
}, { 
  connection,
  concurrency: 5 // Rate limiting to prevent SMTP provider bans
});

emailWorker.on('completed', job => {
  console.log(`Job email-sending:${job.id} completed successfully`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`Job email-sending:${job.id} failed with error ${err.message}`);
});

module.exports = emailWorker;
