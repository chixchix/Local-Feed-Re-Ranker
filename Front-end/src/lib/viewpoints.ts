export interface Post {
  id: string
  title?: string
  text: string
  topic?: string
  stance?: number | string | null
  name?: string
  handle?: string
  time?: string
}

export const datasets = [
  { id: 'allsides', tab: 'News', source: 'AllSides',
    description: 'Explore political perspectives across news content.',
    labels: [
    [-1, 'Left'], [-0.5, 'Leaning left'], [0, 'Center'], [0.5, 'Leaning right'], [1, 'Right'],
  ] },
  { id: 'debater', tab: 'Debates', source: 'Debater',
    description: 'Explore arguments for and against different propositions.',
    labels: [
    [-1, 'Against the proposition'], [1, 'In favor of the proposition'],
  ] },
  { id: 'tweet_eval', tab: 'Social Posts', source: 'TweetEval',
    description: 'Explore different stances expressed toward specific topics.',
    labels: [
    [-1, 'Against the topic'], [0, 'Neutral'], [1, 'In favor of the topic'],
  ] },
  { id: 'youtube', tab: 'Comments', source: 'YouTube',
    description: 'Explore positive, neutral, and negative sentiment in comments.',
    labels: [
    [-1, 'Negative'], [0, 'Neutral'], [1, 'Positive'],
  ] },
] as const

export type Dataset = typeof datasets[number]

export function viewpoint(post: Post, dataset: Dataset) {
  if (post.stance == null || String(post.stance).trim() === '') return undefined
  return dataset.labels.find(([value]) => value === Number(post.stance))
}
