const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8080;
const YOUTUBE_CHANNEL_ID = 'UCRfzy_S2xXFXR_eZXDZjDBw';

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
  '.mov': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

// Curated metadata for the Jehovah Convention videos in /convention
const CONVENTION_METADATA = {
  'IMG_7679.MOV': {
    title: 'Opening Praise & Altar Worship Ministration',
    category: 'Praise & Worship',
    duration: '0:30',
    durationSec: 30,
    orientation: 'landscape',
    featured: true,
    description: 'Live worship leader, choir, and instrumentalists leading the congregation in high praise from the sanctuary altar.'
  },
  'IMG_7680.MOV': {
    title: 'Congregational Intercession & Deep Worship',
    category: 'Congregation & Prayer',
    duration: '0:16',
    durationSec: 16,
    orientation: 'landscape',
    featured: false,
    description: 'Members standing across the auditorium in heartfelt prayer, reverence, and spiritual communion during the convention.'
  },
  'IMG_7681.MOV': {
    title: 'Joyful Praise with Tambourine & Lifted Hands',
    category: 'Praise & Worship',
    duration: '0:29',
    durationSec: 29,
    orientation: 'landscape',
    featured: true,
    description: 'Spirit-filled celebration and joyful singing in the congregation with tambourine praise and lifted hands.'
  },
  'IMG_7685.MOV': {
    title: 'Sanctuary Stage & International Flags Snapshot',
    category: 'Altar & Ministration',
    duration: '0:01',
    durationSec: 1,
    orientation: 'landscape',
    featured: false,
    description: 'Brief convention stage moment capturing the altar, live band, and international flags behind the pulpit.'
  },
  'IMG_7686.MOV': {
    title: 'Convention Praise Band & Worship Leader on Stage',
    category: 'Praise & Worship',
    duration: '0:15',
    durationSec: 15,
    orientation: 'landscape',
    featured: false,
    description: 'Full live band—saxophone, bass guitar, drums, and keyboard—ministering alongside the worship team.'
  },
  'IMG_7687.MOV': {
    title: 'Wholehearted Worship in the Sanctuary',
    category: 'Congregation & Prayer',
    duration: '0:06',
    durationSec: 6,
    orientation: 'portrait',
    featured: false,
    description: 'Young men and women lifting up their voices and hands in passionate worship during the convention.'
  },
  'IMG_7688.MOV': {
    title: 'Joyful Fellowship in the Auditorium',
    category: 'Thanksgiving & Dance',
    duration: '0:04',
    durationSec: 4,
    orientation: 'portrait',
    featured: false,
    description: 'Warm smiles and joyful celebration among the brethren during the praise session.'
  },
  'IMG_7689.MOV': {
    title: 'Heartfelt Song of Thanksgiving',
    category: 'Praise & Worship',
    duration: '0:15',
    durationSec: 15,
    orientation: 'portrait',
    featured: false,
    description: 'Congregational worship and thanksgiving chorus filling the sanctuary.'
  },
  'IMG_7690.MOV': {
    title: 'Sisters & Mothers Rejoicing in Thanksgiving',
    category: 'Thanksgiving & Dance',
    duration: '0:24',
    durationSec: 24,
    orientation: 'landscape',
    featured: true,
    description: 'Radiant joy, dancing, and thanksgiving across the congregation during the convention celebration service.'
  },
  'IMG_7691.MOV': {
    title: 'Celebration Dance in the Sanctuary',
    category: 'Thanksgiving & Dance',
    duration: '0:06',
    durationSec: 6,
    orientation: 'portrait',
    featured: false,
    description: 'Members rejoicing and dancing before the Lord in unity and gratitude.'
  },
  'IMG_7692.MOV': {
    title: 'Convention Thanksgiving Procession at the Altar',
    category: 'Thanksgiving & Dance',
    duration: '0:22',
    durationSec: 22,
    orientation: 'landscape',
    featured: true,
    description: 'Joyful thanksgiving procession as men, women, and families dance forward in gratitude to God.'
  },
  'IMG_7693.MOV': {
    title: 'Women of Grace Leading Praise at the Altar',
    category: 'Praise & Worship',
    duration: '0:13',
    durationSec: 13,
    orientation: 'landscape',
    featured: false,
    description: 'Vibrant praise and worship led from the front of the sanctuary during the convention thanksgiving.'
  },
  'IMG_7694.MOV': {
    title: 'Joyful Thanksgiving Dance Before the Pulpit',
    category: 'Thanksgiving & Dance',
    duration: '0:22',
    durationSec: 22,
    orientation: 'landscape',
    featured: false,
    description: 'Colorful celebration and praise dance in front of the golden altar during the convention.'
  },
  'IMG_7695.MOV': {
    title: 'Pastoral Thanksgiving & Altar Celebration',
    category: 'Altar & Ministration',
    duration: '0:27',
    durationSec: 27,
    orientation: 'landscape',
    featured: false,
    description: 'Rev. James Morakinyo and ministers rejoicing at the altar during the convention thanksgiving.'
  },
  'IMG_7696.MOV': {
    title: 'Full Sanctuary Standing in Convention Worship',
    category: 'Congregation & Prayer',
    duration: '0:29',
    durationSec: 29,
    orientation: 'landscape',
    featured: true,
    description: 'Wide sanctuary view capturing the entire church family united in worship and thanksgiving.'
  },
  'IMG_7697.MOV': {
    title: 'Youth Music Ministry & Percussion Session',
    category: 'Children & Youth',
    duration: '0:07',
    durationSec: 7,
    orientation: 'landscape',
    featured: false,
    description: 'Young instrumentalists ministering on acoustic and electronic drums during live worship.'
  },
  'IMG_7698.MOV': {
    title: 'Heritage Kids Convention Presentation — Reigning in Life (Part 1)',
    category: 'Children & Youth',
    duration: '3:04',
    durationSec: 184,
    orientation: 'landscape',
    featured: true,
    description: 'Special Jehovah Convention ("Reigning in Life") recitation and presentation by the Children & Youth Ministry with Rev. James Morakinyo.'
  },
  'IMG_7699.MOV': {
    title: 'Heritage Kids Scripture & Convention Ministration (Part 2)',
    category: 'Children & Youth',
    duration: '1:46',
    durationSec: 106,
    orientation: 'landscape',
    featured: true,
    description: 'Inspiring scripture declaration and special ministration by the children at the Jehovah Convention altar.'
  }
};

// Scan /convention directory for video files and return structured items
function getConventionVideos() {
  const convDir = path.join(__dirname, 'convention');
  if (!fs.existsSync(convDir)) return [];

  const rawFiles = fs.readdirSync(convDir).filter(f => {
    const ext = path.extname(f).toLowerCase();
    return ['.mp4', '.mov', '.webm', '.m4v'].includes(ext);
  });

  // Prefer compressed .mp4 over raw .MOV when both exist for the same clip
  const byBase = new Map();
  for (const f of rawFiles) {
    const base = path.basename(f, path.extname(f));
    const ext = path.extname(f).toLowerCase();
    if (!byBase.has(base) || ext === '.mp4') {
      byBase.set(base, f);
    }
  }
  const files = Array.from(byBase.values());

  return files.map((file, idx) => {
    const base = path.basename(file, path.extname(file));
    const meta = CONVENTION_METADATA[file] || CONVENTION_METADATA[`${base}.MOV`] || {};
    const thumbRel = `convention/thumbnails/${base}.jpg`;
    const thumbAbs = path.join(__dirname, 'convention', 'thumbnails', `${base}.jpg`);
    const hasThumb = fs.existsSync(thumbAbs);

    return {
      id: base,
      filename: file,
      title: meta.title || `Jehovah Convention Highlight #${idx + 1} (${base})`,
      category: meta.category || 'Praise & Worship',
      duration: meta.duration || 'Clip',
      durationSec: meta.durationSec || 15,
      orientation: meta.orientation || 'landscape',
      featured: Boolean(meta.featured),
      description: meta.description || 'Live moment captured during the Jehovah Convention ("Reigning in Life") at Christ Heritage Tabernacle Ministries, Ibadan.',
      src: `convention/${encodeURIComponent(file)}`,
      streamSrc: `/api/convention-stream?file=${encodeURIComponent(file)}`,
      thumbnail: hasThumb ? thumbRel : 'sanctuary_interior.jpg',
      event: 'Jehovah Convention • Reigning in Life'
    };
  });
}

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

      let category = 'Sermons & Teachings';
      if (/prayer|praise|intercession|siege|vigil|deliverance|healing|night|warfare/i.test(title)) {
        category = 'Prevailing Prayer';
      } else if (/sunday|communion|celebration|worship|thanksgiving/i.test(title)) {
        category = 'Sunday Services';
      } else if (/convention|conference|assembly|eschatology|summit|seminar/i.test(title)) {
        category = 'Conferences & Conventions';
      }

      const viewsCount = viewsMatch ? parseInt(viewsMatch[1], 10) : 0;
      const viewsText = viewsCount === 1 ? '1 view' : (viewsCount > 1 ? `${viewsCount.toLocaleString()} views` : '0 views');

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
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const [rawReqPath, queryString] = req.url.split('?');
  const reqPath = decodeURIComponent(rawReqPath);
  const params = new URLSearchParams(queryString || '');

  // API Endpoint: /api/convention-videos (returns all videos from the convention folder)
  if (reqPath === '/api/convention-videos') {
    const list = getConventionVideos();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      success: true,
      folder: 'convention',
      count: list.length,
      videos: list
    }));
    return;
  }

  // API Endpoint: /api/convention-stream?file=IMG_7679.MOV
  // Live on-demand H.264 MP4 stream via ffmpeg for browsers without native HEVC codec support
  if (reqPath === '/api/convention-stream') {
    const fileParam = path.basename(params.get('file') || '');
    const sourcePath = path.join(__dirname, 'convention', fileParam);
    if (!fileParam || !fs.existsSync(sourcePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Video file not found');
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'video/mp4',
      'Cache-Control': 'public, max-age=3600',
      'Connection': 'keep-alive'
    });

    const ffArgs = [
      '-i', sourcePath,
      '-vf', 'scale=-2:720',
      '-r', '30',
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-crf', '26',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
      '-f', 'mp4',
      'pipe:1'
    ];

    const ff = spawn('ffmpeg', ffArgs, { stdio: ['ignore', 'pipe', 'ignore'] });
    ff.stdout.pipe(res);

    req.on('close', () => {
      ff.kill('SIGKILL');
    });
    return;
  }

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

    // Support range requests for video playback (.mp4, .mov, .webm, .m4v)
    const range = req.headers.range;
    if (range && ['.mp4', '.mov', '.webm', '.m4v'].includes(ext)) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
      if (isNaN(start) || isNaN(end) || start > end || end >= stats.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` });
        res.end();
        return;
      }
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
  console.log(`Convention Gallery API available at http://localhost:${PORT}/api/convention-videos`);
});
