const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const YOUTUBE_CHANNEL_ID = 'UCRfzy_S2xXFXR_eZXDZjDBw';
const YOUTUBE_FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

// In-memory cache for YouTube videos feed (10 minutes TTL)
let youtubeCache = {
  timestamp: 0,
  data: null
};
const CACHE_TTL_MS = 10 * 60 * 1000;

function fetchYoutubeFeed(channelId) {
  return new Promise((resolve, reject) => {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    const req = https.get(feedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/atom+xml,application/xml,text/xml'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(data);
        } else {
          reject(new Error(`YouTube returned status ${res.statusCode}`));
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(8000, () => {
      req.destroy();
      reject(new Error('YouTube feed request timed out'));
    });
  });
}

function parseFeedXml(xml) {
  const items = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null) {
    const entry = match[1];
    const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
    const pubMatch = entry.match(/<published>([^<]+)<\/published>/);
    const descMatch = entry.match(/<media:description>([\s\S]*?)<\/media:description>/);
    const viewsMatch = entry.match(/<media:statistics views="([^"]+)"/);

    if (idMatch && titleMatch) {
      const id = idMatch[1].trim();
      let title = titleMatch[1].trim();
      // Decode standard HTML entities in title
      title = title.replace(/&amp;/g, '&')
                   .replace(/&lt;/g, '<')
                   .replace(/&gt;/g, '>')
                   .replace(/&quot;/g, '"')
                   .replace(/&#39;/g, "'");

      const pubDate = pubMatch ? new Date(pubMatch[1]) : new Date();
      const formattedPublished = pubDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      // Automatic category tagging based on liturgical and title keywords
      let category = 'Sermons & Teachings';
      if (/prayer|praise|intercession|siege|vigil|deliverance|healing|night|warfare/i.test(title)) {
        category = 'Prevailing Prayer';
      } else if (/sunday|communion|celebration|worship|thanksgiving/i.test(title)) {
        category = 'Sunday Services';
      } else if (/convention|conference|assembly|eschatology|summit|seminar/i.test(title)) {
        category = 'Conferences & Conventions';
      }

      const viewsCount = viewsMatch ? parseInt(viewsMatch[1], 10) : 0;
      const viewsText = viewsCount ? `${viewsCount.toLocaleString()} views` : '';

      items.push({
        id: id,
        title: title,
        category: category,
        published: formattedPublished,
        publishedISO: pubMatch ? pubMatch[1] : null,
        duration: 'Full Service',
        views: viewsText,
        description: descMatch ? descMatch[1].trim() : '',
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        url: `https://www.youtube.com/watch?v=${id}`
      });
    }
  }

  return items;
}

// Fallback: load static data from js/videos-data.js if YouTube is unavailable
function getStaticVideosFallback() {
  try {
    const dataPath = path.join(__dirname, 'js', 'videos-data.js');
    if (fs.existsSync(dataPath)) {
      const content = fs.readFileSync(dataPath, 'utf8');
      const jsonMatch = content.match(/window\.CHURCH_VIDEOS\s*=\s*(\[[\s\S]*?\]);/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1]);
      }
    }
  } catch (err) {
    console.error('Failed reading static fallback:', err.message);
  }
  return [];
}

const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const [reqPath, queryString] = req.url.split('?');
  const params = new URLSearchParams(queryString || '');

  // API Endpoint: /api/youtube-videos (and alias /api/videos)
  if (reqPath === '/api/youtube-videos' || reqPath === '/api/videos') {
    const forceRefresh = params.get('force') === '1' || params.get('refresh') === '1';
    const now = Date.now();

    if (!forceRefresh && youtubeCache.data && (now - youtubeCache.timestamp < CACHE_TTL_MS)) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        success: true,
        cached: true,
        channel: '@CHTMIbadanHQ',
        count: youtubeCache.data.length,
        updated: new Date(youtubeCache.timestamp).toISOString(),
        videos: youtubeCache.data
      }));
      return;
    }

    try {
      const xml = await fetchYoutubeFeed(YOUTUBE_CHANNEL_ID);
      const videos = parseFeedXml(xml);

      if (videos.length > 0) {
        youtubeCache.timestamp = now;
        youtubeCache.data = videos;

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: true,
          cached: false,
          channel: '@CHTMIbadanHQ',
          count: videos.length,
          updated: new Date(now).toISOString(),
          videos: videos
        }));
        return;
      }
    } catch (fetchErr) {
      console.warn('YouTube feed fetch error, using cache/fallback:', fetchErr.message);
    }

    // Fallback: If cache exists use it, otherwise use static catalog
    const fallbackList = youtubeCache.data || getStaticVideosFallback();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      success: true,
      cached: true,
      fallback: true,
      channel: '@CHTMIbadanHQ',
      count: fallbackList.length,
      updated: new Date().toISOString(),
      videos: fallbackList
    }));
    return;
  }

  // Static File Serving
  let targetPath = reqPath;
  if (targetPath === '/') targetPath = '/index.html';

  const filePath = path.join(__dirname, targetPath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    // Support range requests for video playback
    const range = req.headers.range;
    if (range && ext === '.mp4') {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(filePath, { start, end });
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stats.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType
      });
      file.pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Length': stats.size,
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Christ Heritage Tabernacle Ministries server running at http://localhost:${PORT}/`);
  console.log(`YouTube Auto-Sync API available at http://localhost:${PORT}/api/youtube-videos`);
});
