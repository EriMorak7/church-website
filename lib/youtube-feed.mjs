import https from 'node:https';

export const DEFAULT_CHANNEL_ID = 'UCRfzy_S2xXFXR_eZXDZjDBw';
export const DEFAULT_CHANNEL_HANDLE = '@CHTMIbadanHQ';

const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const YT_CONSENT_COOKIE = 'SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVuIAEaBgiA_LyaBg; CONSENT=YES+cb.20210328-17-p0.en+FX+999';
const DURATION_TEXT_RE = /^\d+(?::\d{2}){1,2}$/;

async function requestText(url, { method = 'GET', headers = {}, body = null, timeoutMs = 8000 } = {}) {
  if (typeof fetch === 'function') {
    const res = await fetch(url, {
      method,
      headers,
      body,
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs)
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`Request to ${url} returned status ${res.status}`);
    }
    return text;
  }

  return new Promise((resolve, reject) => {
    const req = https.request(url, { method, headers }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, url).toString();
        res.resume();
        resolve(requestText(nextUrl, { method, headers, body, timeoutMs }));
        return;
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(text);
        } else {
          reject(new Error(`Request to ${url} returned status ${res.statusCode}`));
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`Request to ${url} timed out`));
    });

    if (body) req.write(body);
    req.end();
  });
}

function decodeXmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function classifyCategory(title) {
  if (/prayer|praise|intercession|siege|vigil|deliverance|healing|night|warfare/i.test(title)) {
    return 'Prevailing Prayer';
  }
  if (/sunday|communion|celebration|worship|thanksgiving/i.test(title)) {
    return 'Sunday Services';
  }
  if (/convention|conference|assembly|eschatology|summit|seminar/i.test(title)) {
    return 'Conferences & Conventions';
  }
  return 'Sermons & Teachings';
}

export function formatDurationSeconds(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total <= 0) return null;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = Math.floor(total % 60);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function parseFeedXml(xml) {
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

    if (!idMatch || !titleMatch) continue;

    const id = idMatch[1].trim();
    const title = decodeXmlEntities(titleMatch[1].trim());
    const pubDate = pubMatch ? new Date(pubMatch[1]) : new Date();
    const formattedPublished = pubDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    const viewsCount = viewsMatch ? parseInt(viewsMatch[1], 10) : 0;
    const viewsText = viewsCount === 1
      ? '1 view'
      : (viewsCount > 1 ? `${viewsCount.toLocaleString('en-US')} views` : '0 views');

    items.push({
      id,
      title,
      category: classifyCategory(title),
      published: formattedPublished,
      publishedISO: pubMatch ? pubMatch[1] : null,
      duration: 'Full Service',
      views: viewsText,
      description: descMatch ? decodeXmlEntities(descMatch[1].trim()) : '',
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${id}`
    });
  }

  return items;
}

function extractDurationsFromChannelHtml(html, durationMap, clientInfo) {
  if (!clientInfo.apiKey) {
    const keyMatch = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
    if (keyMatch) clientInfo.apiKey = keyMatch[1];
  }
  if (!clientInfo.clientVersion) {
    const verMatch = html.match(/"clientVersion":"([^"]+)"/);
    if (verMatch) clientInfo.clientVersion = verMatch[1];
  }

  const dataMatch = html.match(/var ytInitialData\s*=\s*(\{[\s\S]*?\});<\/script>/);
  if (!dataMatch) return;

  let data;
  try {
    data = JSON.parse(dataMatch[1]);
  } catch {
    return;
  }

  const stack = [data];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node || typeof node !== 'object') continue;

    if (node.lockupViewModel) {
      const lv = node.lockupViewModel;
      const vid = lv.contentId;
      const overlays = lv.contentImage?.thumbnailViewModel?.overlays || [];
      for (const ov of overlays) {
        const badges = ov.thumbnailBottomOverlayViewModel?.badges || [];
        for (const b of badges) {
          const text = b.thumbnailBadgeViewModel?.text?.trim();
          if (vid && text && DURATION_TEXT_RE.test(text)) {
            durationMap.set(vid, text);
          }
        }
      }
    }

    if (node.videoRenderer) {
      const vr = node.videoRenderer;
      const vid = vr.videoId;
      const text = vr.lengthText?.simpleText?.trim();
      if (vid && text && DURATION_TEXT_RE.test(text)) {
        durationMap.set(vid, text);
      }
    }

    if (Array.isArray(node)) {
      for (const item of node) stack.push(item);
    } else {
      for (const val of Object.values(node)) {
        if (val && typeof val === 'object') stack.push(val);
      }
    }
  }
}

async function fetchMissingPlayerDurations(missingIds, durationMap, clientInfo) {
  if (!missingIds.length || !clientInfo.apiKey) return;

  const clientVersion = clientInfo.clientVersion || '2.20241201.00.00';
  const endpoint = `https://www.youtube.com/youtubei/v1/player?key=${encodeURIComponent(clientInfo.apiKey)}&prettyPrint=false`;

  await Promise.allSettled(missingIds.map(async (videoId) => {
    const payload = JSON.stringify({
      videoId,
      context: { client: { clientName: 'WEB', clientVersion } }
    });
    const raw = await requestText(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': BROWSER_UA
      },
      body: payload,
      timeoutMs: 5000
    });
    const parsed = JSON.parse(raw);
    const formatted = formatDurationSeconds(parsed.videoDetails?.lengthSeconds);
    if (formatted) {
      durationMap.set(videoId, formatted);
    }
  }));
}

/**
 * Fetches latest channel videos from YouTube RSS and enriches each video with its exact duration.
 */
export async function fetchYouTubeVideos(
  channelId = DEFAULT_CHANNEL_ID,
  channelHandle = DEFAULT_CHANNEL_HANDLE
) {
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  const tabUrls = ['streams', 'videos'].map(tab => `https://www.youtube.com/${channelHandle}/${tab}`);

  const [xml, ...tabResults] = await Promise.all([
    requestText(feedUrl, {
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept': 'application/atom+xml,application/xml,text/xml'
      }
    }),
    ...tabUrls.map(url =>
      requestText(url, {
        headers: {
          'User-Agent': BROWSER_UA,
          'Accept-Language': 'en-US,en;q=0.9',
          'Cookie': YT_CONSENT_COOKIE
        },
        timeoutMs: 6000
      }).catch(() => '')
    )
  ]);

  const videos = parseFeedXml(xml);
  const durationMap = new Map();
  const clientInfo = { apiKey: null, clientVersion: null };

  for (const html of tabResults) {
    if (html) extractDurationsFromChannelHtml(html, durationMap, clientInfo);
  }

  const missingIds = videos.filter(v => !durationMap.has(v.id)).map(v => v.id);
  if (missingIds.length > 0) {
    await fetchMissingPlayerDurations(missingIds, durationMap, clientInfo);
  }

  for (const video of videos) {
    const dur = durationMap.get(video.id);
    if (dur) video.duration = dur;
  }

  return videos;
}
