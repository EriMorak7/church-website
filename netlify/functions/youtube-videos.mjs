import {
  DEFAULT_CHANNEL_HANDLE,
  DEFAULT_CHANNEL_ID,
  fetchYouTubeVideos
} from '../../lib/youtube-feed.mjs';

export default async (req) => {
  const url = new URL(req.url);
  const forceRefresh = url.searchParams.get('force') === '1' || url.searchParams.get('refresh') === '1';

  try {
    const videos = await fetchYouTubeVideos(DEFAULT_CHANNEL_ID, DEFAULT_CHANNEL_HANDLE);

    return Response.json(
      {
        success: true,
        cached: false,
        channel: DEFAULT_CHANNEL_HANDLE,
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
