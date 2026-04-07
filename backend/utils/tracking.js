const cheerio = require('cheerio');

// App public URL to construct tracking links
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

function injectTracking(htmlContent, emailId) {
  if (!htmlContent) return '';
  const $ = cheerio.load(htmlContent, { decodeEntities: false });

  // 1. Rewrite all links
  $('a').each((i, link) => {
    const originalUrl = $(link).attr('href');
    if (originalUrl && !originalUrl.startsWith('mailto:') && !originalUrl.startsWith('#')) {
      const trackingUrl = `${BASE_URL}/t/c/${emailId}?url=${encodeURIComponent(originalUrl)}`;
      $(link).attr('href', trackingUrl);
    }
  });

  // 2. Inject tracking pixel
  const pixelUrl = `${BASE_URL}/t/o/${emailId}`;
  const imgTag = `<img src="${pixelUrl}" width="1" height="1" style="display:none; opacity:0;" alt="" />`;
  
  if ($('body').length > 0) {
    $('body').append(imgTag);
  } else {
    // If no body tag, just append to the root
    $.root().append(imgTag);
  }

  return $.html();
}

module.exports = { injectTracking };
