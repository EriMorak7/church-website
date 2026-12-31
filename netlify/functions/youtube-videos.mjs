const YOUTUBE_CHANNEL_ID = 'UCRfzy_S2xXFXR_eZXDZjDBw';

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

export default async (req) => {
  const url = new URL(req.url);
  const forceRefresh = url.searchParams.get('force') === '1' || url.searchParams.get('refresh') === '1';

  try {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
    const response = await fetch(feedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ChristHeritageWebsite/1.0)'
      },
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      throw new Error(`YouTube returned status ${response.status}`);
    }

    const xml = await response.text();
    const videos = parseFeedXml(xml);

    return Response.json(
      {
        success: true,
        cached: false,
        channel: '@CHTMIbadanHQ',
        count: videos.length,
        updated: new Date().toISOString(),
        videos
      },
      {
        status: 200,
        headers: {
          'Cache-Control': forceRefresh ? 'no-store' : 'public, max-age=300, stale-while-revalidate=600'
        }
      }
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: error.message || 'Failed to fetch YouTube feed'
      },
      { status: 502 }
    );
  }
};

export const config = {
  path: ['/api/youtube-videos', '/api/videos']
};
