// Vite proxies development requests so the browser stays on its own origin.
const API_URL = import.meta.env.DEV ? '' : 'http://127.0.0.1:8000';

// Fetches posts from backend based on the feed mode and what the diversity weight is set to
const sessionId = crypto.randomUUID();

export async function fetchFeed(mode, weight = 0.5, dataset = 'debater') {
  const params = new URLSearchParams({
    mode,
    dataset,
    session_id: sessionId,
    weight: String(weight),
  });

  // Sends a GET request to the /feed endpoint
  const response = await fetch(
    `${API_URL}/feed?${params}`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch feed: ${response.status}`);
  }

  const data = await response.json();
  return data.posts;
}
