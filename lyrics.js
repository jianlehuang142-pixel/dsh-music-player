/**
 * Timed-lyric lookup for the music player.
 *
 * Providers are queried at runtime and only text metadata is cached in the
 * library folder; no lyrics are bundled with the plugin. QQ Music has good
 * Chinese coverage, LRCLIB supplies community-synced LRC files. If a provider
 * only returns plain text, it is returned as unsynchronized rather than being
 * given fake timestamps.
 */

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const REQUEST_TIMEOUT_MS = 12_000
const CREDIT_LINE = /^(乐队队长[^：:]*|作词|作曲|编曲|原唱|词|曲|演唱|制作人|制作团队|监制|总监制|出品人|出品|发行|录音|混音|母带|吉他|贝斯|bass|鼓|drum|piano|键盘|和声|和音|弦乐|打击乐|统筹|策划|企划|歌曲企划|营销策划|营销团队|联合营销|音乐设计|改编编曲|改编|音响总监|PGM|program|programmer|封面|文案|OP|SP|未经许可|未经授权|本歌曲|特别鸣谢|版权|音乐总监|制作统筹|录音室|混音室|母带工作室|lyrics by|composed by|arranged by|written by|produced by|mixed by|mastered by|guitar|bass|drums|piano|strings|chorus)\s*[:：]/i

function decodeEntities(value) {
  return String(value ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
}

function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\u00a0\u3000]/g, ' ')
    .replace(/[\s\-_/\\()[\]{}【】《》「」'"“”‘’·,.，。!！?？:：~～]/g, '')
}

function bigrams(value) {
  const chars = [...value]
  if (chars.length < 2) return chars
  const result = []
  for (let index = 0; index < chars.length - 1; index += 1) result.push(chars[index] + chars[index + 1])
  return result
}

function similarity(left, right) {
  if (left === '' || right === '') return 0
  if (left === right) return 1
  if (left.includes(right) || right.includes(left)) return 0.85
  const a = new Set(bigrams(left))
  const b = new Set(bigrams(right))
  let common = 0
  for (const gram of a) if (b.has(gram)) common += 1
  return (2 * common) / (a.size + b.size || 1)
}

const LANGUAGE_TOKENS = [
  ['cantonese', /粤语|粵語|cantonese/i],
  ['mandarin', /国语|國語|普通话|普通話|mandarin/i],
]

function languageSet(...values) {
  const text = values.filter(Boolean).join(' ')
  return new Set(LANGUAGE_TOKENS.filter(([, pattern]) => pattern.test(text)).map(([id]) => id))
}

function scoreCandidate(candidate, query) {
  const title = normalize(candidate.title)
  const artist = normalize(candidate.artist)
  const queryTitle = normalize(query.title)
  const queryArtist = normalize(query.artist)
  let score = 0
  if (title === queryTitle) score += 100
  else if (title.includes(queryTitle) || queryTitle.includes(title)) score += 55
  else score += Math.round(42 * similarity(title, queryTitle))
  if (queryArtist !== '') {
    if (artist === queryArtist) score += 60
    else if (artist.includes(queryArtist) || queryArtist.includes(artist)) score += 28
    else score += Math.round(20 * similarity(artist, queryArtist))
  }
  if (Number.isFinite(candidate.duration) && candidate.duration > 0
    && Number.isFinite(query.duration) && query.duration > 0) {
    const diff = Math.abs(candidate.duration - query.duration)
    if (diff <= 2) score += 35
    else if (diff <= 6) score += 18
    else if (diff <= 15) score += 5
    else if (diff >= 25) score -= 40
  }
  // When the track title names a language (e.g. "粤语版"), prefer the matching
  // version and reject the same song sung in Mandarin.
  const queryLanguages = languageSet(query.title)
  const candidateLanguages = languageSet(candidate.title, candidate.album)
  if (queryLanguages.size > 0) {
    for (const language of queryLanguages) {
      if (!candidateLanguages.has(language)) score -= 60
    }
    for (const language of candidateLanguages) {
      if (!queryLanguages.has(language)) score -= 35
    }
  }
  if (/(^|[^a-z])(live|现场|現場)/i.test(candidate.title)
    && !/(^|[^a-z])(live|现场|現場)/i.test(query.title)) {
    score -= 10
  }
  if (/(^|[^a-z])(live|现场|現場)/i.test(query.title)
    && !/(^|[^a-z])(live|现场|現場)/i.test(candidate.title)) {
    score -= 20
  }
  if (/(伴奏|纯音乐|純音樂|karaoke|instrumental)/i.test(candidate.title)
    && !/(伴奏|纯音乐|純音樂|karaoke|instrumental)/i.test(query.title)) {
    score -= 60
  }
  if (/(^|[^a-z])(remix|dj)([^a-z]|$)/i.test(candidate.title)
    && !/(^|[^a-z])(remix|dj)([^a-z]|$)/i.test(query.title)) {
    score -= 25
  }
  if (/(翻唱|cover)/i.test(candidate.title) && !/(翻唱|cover)/i.test(query.title)) {
    score -= 30
  }
  if (/(片段|试听|試聽)/i.test(candidate.title) && !/(片段|试听|試聽)/i.test(query.title)) {
    score -= 50
  }
  return score
}

function cleanLyricLine(text) {
  return decodeEntities(text)
    .replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '')
    .replace(/\r/g, '')
    .trim()
}

function plainFromLrc(raw) {
  const lines = String(raw ?? '')
    .replace(/\r/g, '')
    .split('\n')
    .map(line => cleanLyricLine(line.replace(/\[[^\]]*\]/g, '')))
    .filter(line => line !== '' && !CREDIT_LINE.test(line))
  return lines.join('\n')
}

function isTitleCredit(line, query) {
  if (line.time > 1.5) return false
  const text = normalize(line.text)
  const title = normalize(query.title)
  const artist = normalize(query.artist)
  if (text === '') return true
  if (text === title) return true
  if (title !== '' && (text.startsWith(title) || text.endsWith(title))
    && [...text].length <= [...title].length + 60) {
    return true
  }
  if (artist !== '' && text === normalize(`${query.title} - ${query.artist}`)) return true
  if (artist !== '' && text.includes(title) && text.includes(artist)
    && [...text].length <= [...title].length + [...artist].length + 8) {
    return true
  }
  return /^lyricsby/.test(text)
}

/** Remove the "Song - Artist" / "Lyrics by" header that LRC files put at 0:00. */
function filterLyrics(parsed, query) {
  const lines = parsed.lines.filter(line => !isTitleCredit(line, query))
  const plainLines = String(parsed.plain ?? '')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line !== '' && !isTitleCredit({ time: 0, text: line }, query))
  return {
    lines,
    synced: parsed.synced && lines.length >= 2,
    plain: plainLines.join('\n'),
  }
}

/** Parse LRC timestamps; returns synced lines, or a plain-text fallback. */
export function parseLrc(raw) {
  const source = String(raw ?? '').replace(/\r/g, '')
  const offsetMatch = source.match(/\[offset:\s*([+-]?\d+)\s*\]/i)
  const offset = offsetMatch ? Number(offsetMatch[1]) / 1000 : 0
  const lines = []
  for (const line of source.split('\n')) {
    const stamps = [...line.matchAll(/\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g)]
    if (stamps.length === 0) continue
    const text = cleanLyricLine(line.replace(/\[[^\]]*\]/g, ''))
    if (text === '' || CREDIT_LINE.test(text)) continue
    for (const stamp of stamps) {
      const minutes = Number(stamp[1])
      const seconds = Number(stamp[2])
      const fraction = stamp[3] ?? ''
      const millis = fraction === '' ? 0 : Number(fraction.padEnd(3, '0').slice(0, 3))
      const time = minutes * 60 + seconds + millis / 1000 + offset
      if (Number.isFinite(time) && time >= 0) lines.push({ time: Math.round(time * 1000) / 1000, text })
    }
  }
  lines.sort((left, right) => left.time - right.time)
  const deduped = []
  for (const line of lines) {
    const previous = deduped[deduped.length - 1]
    if (previous && previous.time === line.time && previous.text === line.text) continue
    deduped.push(line)
  }
  const plain = plainFromLrc(source) || deduped.map(line => line.text).join('\n')
  return { synced: deduped.length >= 2, lines: deduped, plain }
}

async function requestJson(url, headers) {
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, ...headers },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const text = await response.text()
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('Unexpected lyric response')
  }
}

async function searchQQCatalog(keyword) {
  const query = encodeURIComponent(keyword)
  const endpoints = [
    `https://c.y.qq.com/soso/fcgi-bin/search_for_qq_cp?p=1&n=15&w=${query}&format=json`,
    `https://c.y.qq.com/soso/fcgi-bin/client_search_cp?p=1&n=15&w=${query}&format=json`,
  ]
  for (const endpoint of endpoints) {
    try {
      const data = await requestJson(endpoint, { referer: 'https://y.qq.com/' })
      const list = data?.data?.song?.list
      if (Array.isArray(list) && list.length > 0) return list
    } catch {
      /* Try the next QQ search endpoint. */
    }
  }
  return []
}

async function searchQQ(query) {
  const keyword = [query.title, query.artist].filter(Boolean).join(' ').trim()
  if (keyword === '') return null
  const list = await searchQQCatalog(keyword)
  if (list.length === 0) return null
  let best = null
  for (const song of list) {
    const candidate = {
      title: song.songname ?? '',
      artist: Array.isArray(song.singer) ? song.singer.map(singer => singer.name).filter(Boolean).join(' / ') : '',
      album: song.albumname ?? '',
      duration: Number(song.interval) || 0,
      mid: song.songmid,
    }
    if (!candidate.mid) continue
    if (query.duration > 0 && candidate.duration > 0
      && Math.abs(candidate.duration - query.duration) > 25) continue
    const score = scoreCandidate(candidate, query)
    if (best === null || score > best.score) best = { ...candidate, score }
  }
  if (best === null || best.score < 45) return null
  const lyricData = await requestJson(
    `https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=${encodeURIComponent(best.mid)}&format=json&nobase64=1`,
    { referer: 'https://y.qq.com/portal/player.html' },
  )
  const raw = lyricData?.lyric
  if (typeof raw !== 'string' || raw.trim() === '') return null
  const parsed = filterLyrics(parseLrc(decodeEntities(raw)), query)
  if (parsed.lines.length === 0 && parsed.plain === '') return null
  return {
    source: 'qq',
    synced: parsed.synced,
    lines: parsed.lines,
    plain: parsed.plain,
    matchedTitle: best.title,
    matchedArtist: best.artist,
    score: best.score,
  }
}

async function searchLrclib(query) {
  const keyword = [query.title, query.artist].filter(Boolean).join(' ').trim()
  if (keyword === '') return null
  const data = await requestJson(
    `https://lrclib.net/api/search?q=${encodeURIComponent(keyword)}`,
    { 'lrclib-client': 'dsh-music-player/1.0' },
  )
  if (!Array.isArray(data) || data.length === 0) return null
  let best = null
  for (const record of data) {
    const candidate = {
      title: record.trackName ?? '',
      artist: record.artistName ?? '',
      album: record.albumName ?? '',
      duration: Number(record.duration) || 0,
      instrumental: record.instrumental === true,
      syncedText: record.syncedLyrics,
      plainText: record.plainLyrics,
    }
    if (!candidate.title) continue
    if (query.duration > 0 && candidate.duration > 0
      && Math.abs(candidate.duration - query.duration) > 25) continue
    const score = scoreCandidate(candidate, query)
    if (best === null || score > best.score) best = { ...candidate, score }
  }
  if (best === null || best.score < 45) return null
  const parsed = filterLyrics(best.syncedText
    ? parseLrc(best.syncedText)
    : { synced: false, lines: [], plain: String(best.plainText ?? '') }, query)
  if (parsed.lines.length === 0 && parsed.plain === '' && !best.instrumental) return null
  return {
    source: 'lrclib',
    synced: parsed.synced,
    lines: parsed.lines,
    plain: parsed.plain,
    instrumental: best.instrumental === true,
    matchedTitle: best.title,
    matchedArtist: best.artist,
    score: best.score,
  }
}

/**
 * Resolve one track's lyrics.
 * @param {{ title: string, artist?: string, durationSec?: number, originalTitle?: string }} track
 */
export async function fetchLyrics(track) {
  const title = String(track?.title ?? '').trim()
  const artist = String(track?.artist ?? '').trim()
  if (title === '') return { source: 'none', synced: false, lines: [], plain: '', error: 'no-title' }
  const attempts = [{ title, artist, duration: Number(track?.durationSec) || 0 }]
  if (artist !== '') attempts.push({ title, artist: '', duration: Number(track?.durationSec) || 0 })
  const originalTitle = String(track?.originalTitle ?? '').trim()
  if (originalTitle !== '' && originalTitle !== title) {
    attempts.push({ title: originalTitle, artist, duration: Number(track?.durationSec) || 0 })
  }

  let best = null
  for (const attempt of attempts) {
    for (const provider of [searchQQ, searchLrclib]) {
      try {
        const result = await provider(attempt)
        if (result === null) continue
        if (best === null || result.score > best.score
          || (result.synced && !best.synced)
          || (result.synced === best.synced && result.lines.length > best.lines.length)) {
          best = result
        }
        if (result.synced && result.lines.length >= 4 && result.score >= 65) return best
      } catch {
        /* Try the next provider or query. */
      }
    }
    if (best?.synced && best.lines.length >= 4) return best
  }
  if (best === null) return { source: 'none', synced: false, lines: [], plain: '', error: 'not-found' }
  return best
}
