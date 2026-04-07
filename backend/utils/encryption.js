const crypto = require('crypto');
require('dotenv').config();

const algorithm = 'aes-256-gcm';
const secretKey = process.env.ENCRYPTION_KEY;

if (!secretKey || secretKey.length !== 32) {
  throw new Error("ENCRYPTION_KEY must be exactly 32 characters long");
}

function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, Buffer.from(secretKey), iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag().toString('hex');
  
  // Store authTag with encrypted data, separated by colon
  return {
    iv: iv.toString('hex'),
    encryptedData: `${encrypted}:${authTag}`
  };
}

function decrypt(encryptedDataWithTag, ivHex) {
  const [encryptedData, authTagHex] = encryptedDataWithTag.split(':');
  
  const decipher = crypto.createDecipheriv(
    algorithm, 
    Buffer.from(secretKey), 
    Buffer.from(ivHex, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

module.exports = { encrypt, decrypt };
