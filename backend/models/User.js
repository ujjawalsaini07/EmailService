const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  smtpEmail: { type: String, required: true },
  encryptedAppPassword: { type: String, required: true },
  encryptionIV: { type: String, required: true },
  hashedApiKey: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
