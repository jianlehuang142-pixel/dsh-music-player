/**
 * Host half of the music player bundle.
 *
 * Owns the on-disk music library, the HTTP routes the browser half talks to,
 * Range-capable audio streaming, file import, and Bilibili audio extraction.
 * The browser half never touches the filesystem: it uploads file bytes or a
 * Bilibili link, and plays whatever the library route indexes.
 *
 * Music files live in `DSH_MUSIC_DIR` when set, otherwise `Music/DSH Music`
 * under the user's home directory. Only MP3, MP4, M4A, and FLAC files are
 * indexed (recursively, six levels deep).
 */
import { createHash, randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { createReadStream, createWriteStream, closeSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, statSync, writeSync } from 'node:fs'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { deriveTrackMeta } from './metadata.js'
import { fetchLyrics, searchLyricCandidates, fetchLyricsForCandidate } from './lyrics.js'

/** The Host service this plugin needs before it can serve anything. */
export const inject = ['webServer']

const ROUTE_PREFIX = '/dsh-music'
const JSON_LIMIT = 1024 * 1024
const MAX_UPLOAD_BYTES = 512 * 1024 * 1024
const SCAN_TTL_MS = 2000
const LYRICS_RESOLVER_VERSION = 4
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const SUPPORTED = new Map([
  ['.mp3', 'audio/mpeg'],
  ['.mp4', 'video/mp4'],
  ['.m4a', 'audio/mp4'],
  ['.flac', 'audio/flac'],
])

const LIBRARY_DIR = (() => {
  const override = process.env.DSH_MUSIC_DIR?.trim()
  return override ? path.resolve(override) : path.join(homedir(), 'Music', 'DSH Music')
})()

const METADATA_DIR = path.join(LIBRARY_DIR, '.dsh-music')
const METADATA_FILE = path.join(METADATA_DIR, 'metadata.json')
const LYRICS_FILE = path.join(METADATA_DIR, 'lyrics.json')
const LYRICS_OVERRIDES_FILE = path.join(METADATA_DIR, 'lyrics-overrides.json')
const FILENAME_MIGRATION_MARKER = path.join(METADATA_DIR, 'filenames-v1.json')

const BILI_DOMAINS = ['bilibili.com', 'b23.tv']
const MEDIA_DOMAINS = ['bilivideo.com', 'bilivideo.cn', 'akamaized.net', 'hdslb.com', 'bilibili.com', 'szbdyd.com']

let scanCache = null
let serverOrigin = null

/** Serialize library writes so name allocation and rename never interleave. */
let writeQueue = Promise.resolve()
function serializeWrite(task) {
  const result = writeQueue.then(task, task)
  writeQueue = result.then(() => {}, () => {})
  return result
}

class ApiError extends Error {
  /**
   * @param {string} code - stable machine code the browser half translates.
   * @param {string} [detail] - human detail such as an upstream message.
   * @param {number} [status] - HTTP status.
   */
  constructor(code, detail, status = 400) {
    super(detail || code)
    this.code = code
    this.detail = detail
    this.status = status
  }
}

function fail(code, detail, status) {
  return new ApiError(code, detail, status)
}

function isApiError(error) {
  return error instanceof ApiError
}

function messageOf(error) {
  if (error instanceof Error) return error.message
  return String(error)
}

function hostMatches(hostname, domains) {
  const host = String(hostname).toLowerCase()
  return domains.some(domain => host === domain || host.endsWith(`.${domain}`))
}

function isBilibiliHost(hostname) {
  return hostMatches(hostname, BILI_DOMAINS)
}

function isMediaUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && hostMatches(url.hostname, MEDIA_DOMAINS)
  } catch {
    return false
  }
}

/**
 * Admit only same-origin browser requests to this local route. A same-origin
 * request carries our Host; a cross-origin page carries its own Origin, and a
 * DNS-rebinding page carries the attacker's Host.
 */
function admitRequest(req, allowedHost) {
  const host = typeof req.headers.host === 'string' ? req.headers.host : ''
  if (host === '') return false
  if (allowedHost !== null) {
    if (host !== allowedHost && !sameLoopbackAuthority(host, allowedHost)) return false
  } else {
    const name = host.replace(/:\d+$/, '').toLowerCase()
    if (name !== '127.0.0.1' && name !== 'localhost' && name !== '[::1]') return false
  }
  const origin = req.headers.origin
  if (typeof origin === 'string' && origin !== '') {
    try {
      if (new URL(origin).host !== host) return false
    } catch {
      return false
    }
  }
  const site = req.headers['sec-fetch-site']
  if (typeof site === 'string' && site !== 'same-origin' && site !== 'none') return false
  return true
}

/** Treat `localhost`, `127.0.0.1`, and `[::1]` on the same port as one authority. */
function sameLoopbackAuthority(left, right) {
  try {
    const a = new URL(`http://${left}`)
    const b = new URL(`http://${right}`)
    if (a.port !== b.port) return false
    const loopback = name => name === '127.0.0.1' || name === 'localhost' || name === '[::1]' || name === '::1'
    return loopback(a.hostname) && loopback(b.hostname)
  } catch {
    return false
  }
}

/** Create the library folder if it is missing. */
async function ensureLibrary() {
  try {
    await mkdir(LIBRARY_DIR, { recursive: true })
  } catch (error) {
    throw fail('library_unavailable', messageOf(error), 500)
  }
}

/** Sync version used during plugin activation; never throws. */
function ensureLibrarySync() {
  try {
    mkdirSync(LIBRARY_DIR, { recursive: true })
  } catch (error) {
    console.warn(`[dsh-music] cannot create library folder ${LIBRARY_DIR}: ${messageOf(error)}`)
  }
}

/** Display metadata written for downloads; keyed by library-relative path. */
function readMetadataSync() {
  try {
    const parsed = JSON.parse(readFileSync(METADATA_FILE, 'utf8'))
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

async function readMetadataAsync() {
  try {
    const parsed = JSON.parse(await readFile(METADATA_FILE, 'utf8'))
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

/** Persist the whole sidecar file atomically. */
async function persistMetadata(all) {
  await mkdir(METADATA_DIR, { recursive: true })
  const temporary = path.join(METADATA_DIR, `.metadata-${randomUUID()}.tmp`)
  await writeFile(temporary, JSON.stringify(all, null, 2), 'utf8')
  await rename(temporary, METADATA_FILE)
}

/** Persist one track's display metadata; failure never fails the download. */
async function saveMetadataEntry(fileName, entry) {
  try {
    const all = await readMetadataAsync()
    all[fileName] = entry
    await persistMetadata(all)
  } catch (error) {
    console.warn(`[dsh-music] cannot save metadata for ${fileName}: ${messageOf(error)}`)
  }
}

async function readLyricsCache() {
  try {
    const parsed = JSON.parse(await readFile(LYRICS_FILE, 'utf8'))
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

async function persistLyricsCache(all) {
  await mkdir(METADATA_DIR, { recursive: true })
  const temporary = path.join(METADATA_DIR, `.lyrics-${randomUUID()}.tmp`)
  await writeFile(temporary, JSON.stringify(all, null, 2), 'utf8')
  await rename(temporary, LYRICS_FILE)
}

async function readLyricsOverrides() {
  try {
    const parsed = JSON.parse(await readFile(LYRICS_OVERRIDES_FILE, 'utf8'))
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

async function persistLyricsOverrides(all) {
  await mkdir(METADATA_DIR, { recursive: true })
  const temporary = path.join(METADATA_DIR, `.lyrics-overrides-${randomUUID()}.tmp`)
  await writeFile(temporary, JSON.stringify(all, null, 2), 'utf8')
  await rename(temporary, LYRICS_OVERRIDES_FILE)
}

async function saveLyricsOverride(track, entry) {
  await serializeWrite(async () => {
    const all = await readLyricsOverrides()
    all[track.id] = entry
    await persistLyricsOverrides(all)
  })
}

async function removeLyricsOverride(id) {
  await serializeWrite(async () => {
    const all = await readLyricsOverrides()
    if (Object.prototype.hasOwnProperty.call(all, id)) {
      delete all[id]
      await persistLyricsOverrides(all)
    }
  })
}

function lyricsCacheUsable(entry, track) {
  if (entry === null || typeof entry !== 'object') return false
  if (entry.resolverVersion !== LYRICS_RESOLVER_VERSION) return false
  if (entry.title !== track.title || entry.artist !== track.artist) return false
  const age = Date.now() - (Number(entry.fetchedAt) || 0)
  if (entry.error) return age < 10 * 60 * 1000
  if (!entry.synced && !entry.plain) return age < 6 * 60 * 60 * 1000
  return age < 30 * 24 * 60 * 60 * 1000
}

const lyricsInFlight = new Map()

/** Resolve (and cache) one track's lyrics, deduplicating concurrent requests. */
async function resolveLyrics(track, force = false) {
  const override = (await readLyricsOverrides())[track.id]
  if (override !== null && typeof override === 'object') {
    return { ...override, manual: true, cached: true }
  }
  if (!force) {
    const cached = (await readLyricsCache())[track.id]
    if (lyricsCacheUsable(cached, track)) return { ...cached, cached: true }
  }
  if (lyricsInFlight.has(track.id)) return lyricsInFlight.get(track.id)
  const promise = (async () => {
    let result
    try {
      result = await fetchLyrics({
        title: track.title,
        artist: track.artist,
        durationSec: track.durationSec,
        originalTitle: track.originalTitle,
      })
    } catch (error) {
      result = { source: 'none', synced: false, lines: [], plain: '', error: 'lyrics_network' }
      console.warn(`[dsh-music] lyric lookup failed for ${track.rel}: ${messageOf(error)}`)
    }
    const entry = {
      resolverVersion: LYRICS_RESOLVER_VERSION,
      manual: false,
      title: track.title,
      artist: track.artist,
      source: result.source ?? 'none',
      providerId: result.providerId ?? null,
      synced: result.synced === true,
      lines: Array.isArray(result.lines) ? result.lines : [],
      plain: typeof result.plain === 'string' ? result.plain : '',
      instrumental: result.instrumental === true,
      matchedTitle: result.matchedTitle ?? null,
      matchedArtist: result.matchedArtist ?? null,
      matchedAlbum: result.matchedAlbum ?? null,
      matchedDuration: Number.isFinite(result.matchedDuration) ? result.matchedDuration : null,
      error: result.error ?? null,
      fetchedAt: Date.now(),
    }
    try {
      await serializeWrite(async () => {
        const all = await readLyricsCache()
        all[track.id] = entry
        await persistLyricsCache(all)
      })
    } catch (error) {
      console.warn(`[dsh-music] cannot cache lyrics for ${track.rel}: ${messageOf(error)}`)
    }
    return entry
  })()
  lyricsInFlight.set(track.id, promise)
  void promise.finally(() => {
    if (lyricsInFlight.get(track.id) === promise) lyricsInFlight.delete(track.id)
  })
  return promise
}

/** Store a user-selected lyric version; it wins over all automatic matching. */
async function selectLyricsCandidate(track, candidate) {
  if (candidate === null || typeof candidate !== 'object') throw fail('invalid_request', 'missing candidate', 400)
  let result
  try {
    result = await fetchLyricsForCandidate(track, candidate)
  } catch (error) {
    throw isApiError(error) ? error : fail('no_lyrics', messageOf(error), 404)
  }
  if (!result.synced && !result.plain && !result.instrumental) throw fail('no_lyrics', 'this version has no lyrics', 404)
  const entry = {
    resolverVersion: LYRICS_RESOLVER_VERSION,
    manual: true,
    title: track.title,
    artist: track.artist,
    source: result.source,
    providerId: result.providerId,
    synced: result.synced === true,
    lines: Array.isArray(result.lines) ? result.lines : [],
    plain: typeof result.plain === 'string' ? result.plain : '',
    instrumental: result.instrumental === true,
    matchedTitle: result.matchedTitle ?? null,
    matchedArtist: result.matchedArtist ?? null,
    matchedAlbum: result.matchedAlbum ?? null,
    matchedDuration: Number.isFinite(result.matchedDuration) ? result.matchedDuration : null,
    error: null,
    fetchedAt: Date.now(),
  }
  await saveLyricsOverride(track, entry)
  return entry
}

/** Forget a manual choice and make the next resolve run automatic matching. */
async function resetLyricsSelection(track) {
  await removeLyricsOverride(track.id)
  await serializeWrite(async () => {
    const all = await readLyricsCache()
    if (Object.prototype.hasOwnProperty.call(all, track.id)) {
      delete all[track.id]
      await persistLyricsCache(all)
    }
  })
}

/** Warm the cache after an import/download without delaying the response. */
function prefetchLyrics(track) {
  void resolveLyrics(track, false).catch(() => {})
}

function normalizeMetadataField(value, maxLength) {
  const text = String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return [...text].slice(0, maxLength).join('')
}

/** Apply a user edit to one indexed track and return its refreshed record. */
async function updateTrackMetadata(id, patch) {
  if (typeof id !== 'string' || id === '') throw fail('invalid_request', 'missing track id', 400)
  const { track } = await resolveTrack(id)
  const oldRel = track.rel
  let newRel = oldRel
  if (patch?.reset === true) {
    await serializeWrite(async () => {
      const all = await readMetadataAsync()
      const previous = all[oldRel] ?? {}
      const sourceTitle = typeof previous.originalTitle === 'string' && previous.originalTitle !== ''
        ? previous.originalTitle
        : track.name
      const automatic = deriveTrackMeta({
        title: sourceTitle,
        ownerName: typeof previous.owner === 'string' ? previous.owner : '',
      })
      newRel = await renameTrackFile(track, automatic.title || track.name)
      const entry = {
        ...previous,
        uid: track.id,
        title: automatic.title || track.name,
        artist: automatic.artist,
        manual: false,
        originalTitle: sourceTitle,
        updatedAt: Date.now(),
      }
      delete all[oldRel]
      all[newRel] = entry
      await persistMetadata(all)
    })
  } else {
    const title = normalizeMetadataField(patch?.title, 200)
    const artist = normalizeMetadataField(patch?.artist, 100)
    if (title === '') throw fail('invalid_request', 'title is required', 400)
    await serializeWrite(async () => {
      const all = await readMetadataAsync()
      const previous = all[oldRel] ?? {}
      newRel = await renameTrackFile(track, title)
      const entry = {
        ...previous,
        uid: track.id,
        title,
        artist,
        manual: true,
        originalTitle: typeof previous.originalTitle === 'string' && previous.originalTitle !== ''
          ? previous.originalTitle
          : track.name,
        updatedAt: Date.now(),
      }
      delete all[oldRel]
      all[newRel] = entry
      await persistMetadata(all)
    })
  }
  invalidateScan()
  const snapshot = scanLibrary(true)
  return snapshot.tracks.find(candidate => candidate.id === id) ?? track
}

/** Delete one indexed track's local file and clean its sidecar/cache entries. */
async function deleteTrackById(id) {
  if (typeof id !== 'string' || id === '') throw fail('invalid_request', 'missing track id', 400)
  const { track, absolute } = await resolveTrack(id)
  try {
    await rm(absolute, { force: true })
  } catch (error) {
    throw fail('delete_failed', messageOf(error), 500)
  }
  let warning = null
  try {
    await serializeWrite(async () => {
      const all = await readMetadataAsync()
      let changed = false
      if (Object.prototype.hasOwnProperty.call(all, track.rel)) {
        delete all[track.rel]
        changed = true
      }
      for (const [key, entry] of Object.entries(all)) {
        if (entry !== null && typeof entry === 'object' && entry.uid === track.id) {
          delete all[key]
          changed = true
        }
      }
      if (changed) await persistMetadata(all)
    })
  } catch (error) {
    warning = `metadata: ${messageOf(error)}`
    console.warn(`[dsh-music] cannot clean metadata after deleting ${track.rel}: ${messageOf(error)}`)
  }
  try {
    await serializeWrite(async () => {
      const all = await readLyricsCache()
      if (Object.prototype.hasOwnProperty.call(all, track.id)) {
        delete all[track.id]
        await persistLyricsCache(all)
      }
    })
  } catch (error) {
    warning = warning === null ? `lyrics: ${messageOf(error)}` : `${warning}; lyrics: ${messageOf(error)}`
    console.warn(`[dsh-music] cannot clean lyrics after deleting ${track.rel}: ${messageOf(error)}`)
  }
  try {
    await removeLyricsOverride(track.id)
  } catch (error) {
    warning = warning === null ? `lyrics override: ${messageOf(error)}` : `${warning}; lyrics override: ${messageOf(error)}`
  }
  lyricsInFlight.delete(track.id)
  invalidateScan()
  return {
    id: track.id,
    rel: track.rel,
    title: track.title,
    artist: track.artist,
    warning,
  }
}

/**
 * One-time upgrade: rename existing library files to their recognized song
 * title and record a stable id for each. Runs after the plugin version that
 * introduced title-based file names; later downloads and edits maintain names.
 */
async function migrateFileNames() {
  try {
    await ensureLibrary()
    if (await pathExists(FILENAME_MIGRATION_MARKER)) return
    invalidateScan()
    const snapshot = scanLibrary(true)
    const metadata = await readMetadataAsync()
    let renamed = 0
    let failed = 0
    for (const track of snapshot.tracks) {
      const stored = metadata[track.rel]
      const fallback = deriveTrackMeta({ title: track.name })
      const title = typeof stored?.title === 'string' && stored.title.trim() !== '' ? stored.title : fallback.title
      const artist = typeof stored?.artist === 'string' ? stored.artist : fallback.artist
      try {
        const newRel = await renameTrackFile(track, title || track.name)
        if (newRel !== track.rel) renamed += 1
        if (newRel === track.rel && stored === undefined) continue
        const entry = {
          ...(stored ?? {}),
          uid: track.id,
          title: title || track.name,
          artist,
          manual: stored?.manual === true,
          originalTitle: typeof stored?.originalTitle === 'string' && stored.originalTitle !== ''
            ? stored.originalTitle
            : track.name,
          updatedAt: Date.now(),
        }
        delete metadata[track.rel]
        metadata[newRel] = entry
      } catch (error) {
        failed += 1
        console.warn(`[dsh-music] cannot normalize file name for ${track.rel}: ${messageOf(error)}`)
      }
    }
    await mkdir(METADATA_DIR, { recursive: true })
    await persistMetadata(metadata)
    if (failed === 0) {
      await writeFile(FILENAME_MIGRATION_MARKER, JSON.stringify({ version: 1, at: Date.now() }), 'utf8')
    }
    invalidateScan()
    if (renamed > 0) console.log(`[dsh-music] normalized ${renamed} library file name(s)`)
  } catch (error) {
    console.warn(`[dsh-music] file-name migration skipped: ${messageOf(error)}`)
  }
}

function trackId(relativePath) {
  return createHash('sha1').update(relativePath.toLowerCase()).digest('hex').slice(0, 16)
}

/** Parse the boxes of one ISO-BMFF range into { type, payloadStart, end }. */
function readMp4Boxes(buffer, start, end) {
  const boxes = []
  let offset = start
  while (offset + 8 <= end && boxes.length < 64) {
    let size = buffer.readUInt32BE(offset)
    const type = buffer.toString('latin1', offset + 4, offset + 8)
    let header = 8
    if (size === 1) {
      if (offset + 16 > end) break
      size = Number(buffer.readBigUInt64BE(offset + 8))
      header = 16
    } else if (size === 0) {
      size = end - offset
    }
    if (size < header || offset + size > end) break
    boxes.push({ type, payloadStart: offset + header, end: offset + size })
    offset += size
  }
  return boxes
}

/**
 * Read an MP4/M4A duration from mvhd, then the fragmented mehd, then sidx.
 * Bilibili DASH files carry `mvhd.duration = 0`; mehd/sidx hold the real length.
 */
function mp4Duration(buffer) {
  const top = readMp4Boxes(buffer, 0, buffer.length)
  const moov = top.find(box => box.type === 'moov')
  if (!moov) return 0
  const movie = readMp4Boxes(buffer, moov.payloadStart, moov.end)
  const mvhd = movie.find(box => box.type === 'mvhd')
  let timescale = 0
  let duration = 0
  if (mvhd) {
    const p = mvhd.payloadStart
    if (buffer[p] === 1) {
      timescale = buffer.readUInt32BE(p + 20)
      duration = Number(buffer.readBigUInt64BE(p + 24))
    } else {
      timescale = buffer.readUInt32BE(p + 12)
      duration = buffer.readUInt32BE(p + 16)
    }
  }
  if (duration > 0 && timescale > 0) return duration / timescale

  const mvex = movie.find(box => box.type === 'mvex')
  if (mvex && timescale > 0) {
    const mehd = readMp4Boxes(buffer, mvex.payloadStart, mvex.end).find(box => box.type === 'mehd')
    if (mehd) {
      const p = mehd.payloadStart
      const fragments = buffer[p] === 1 ? Number(buffer.readBigUInt64BE(p + 4)) : buffer.readUInt32BE(p + 4)
      if (fragments > 0) return fragments / timescale
    }
  }

  const sidx = top.find(box => box.type === 'sidx')
  if (sidx) {
    const p = sidx.payloadStart
    const version = buffer[p]
    const sidxTimescale = buffer.readUInt32BE(p + 8)
    const count = buffer.readUInt16BE(p + (version === 0 ? 22 : 30))
    const entries = p + (version === 0 ? 24 : 32)
    let total = 0
    for (let index = 0; index < count; index += 1) {
      const entry = entries + index * 12
      if (entry + 12 > sidx.end) break
      total += buffer.readUInt32BE(entry + 4)
    }
    if (total > 0 && sidxTimescale > 0) return total / sidxTimescale
  }
  return 0
}

const durationCache = new Map()

/** Locate mvhd and its duration field inside an MP4 header buffer. */
function findMvhd(buffer) {
  const top = readMp4Boxes(buffer, 0, buffer.length)
  const moov = top.find(box => box.type === 'moov')
  if (!moov) return null
  const mvhd = readMp4Boxes(buffer, moov.payloadStart, moov.end).find(box => box.type === 'mvhd')
  if (!mvhd) return null
  const p = mvhd.payloadStart
  const version = buffer[p]
  const timescale = version === 1 ? buffer.readUInt32BE(p + 20) : buffer.readUInt32BE(p + 12)
  const duration = version === 1 ? Number(buffer.readBigUInt64BE(p + 24)) : buffer.readUInt32BE(p + 16)
  return {
    version,
    timescale,
    duration,
    fieldOffset: p + (version === 1 ? 24 : 16),
    fieldLength: version === 1 ? 8 : 4,
  }
}

/**
 * Bilibili DASH M4A files carry mvhd.duration = 0. Chromium then treats the
 * stream as unseekable even though the bytes have sidx/mehd timing. Write the
 * real duration into the existing mvhd field; audio bytes are untouched.
 */
function repairMp4Duration(absolute) {
  let fd = null
  try {
    const info = statSync(absolute)
    if (info.size === 0) return false
    const buffer = Buffer.alloc(Math.min(info.size, 512 * 1024))
    fd = openSync(absolute, 'r+')
    const read = readSync(fd, buffer, 0, buffer.length, 0)
    const header = buffer.subarray(0, read)
    const mvhd = findMvhd(header)
    if (!mvhd || mvhd.duration !== 0 || mvhd.timescale <= 0) return false
    const seconds = mp4Duration(header)
    if (!(seconds > 0)) return false
    const units = Math.round(seconds * mvhd.timescale)
    if (!(units > 0)) return false
    if (mvhd.version === 1) {
      const field = Buffer.alloc(8)
      field.writeBigUInt64BE(BigInt(units))
      writeSync(fd, field, 0, 8, mvhd.fieldOffset)
    } else {
      if (units > 0xffffffff) return false
      const field = Buffer.alloc(4)
      field.writeUInt32BE(units)
      writeSync(fd, field, 0, 4, mvhd.fieldOffset)
    }
    return true
  } catch {
    return false
  } finally {
    if (fd !== null) {
      try { closeSync(fd) } catch { /* already closed */ }
    }
  }
}

/** Repair every existing MP4/M4A once per activation; already-fixed files skip. */
async function repairLibraryDurations() {
  try {
    const snapshot = scanLibrary(true)
    let repaired = 0
    for (const track of snapshot.tracks) {
      if (track.ext !== 'm4a' && track.ext !== 'mp4') continue
      const absolute = path.resolve(LIBRARY_DIR, track.rel)
      if (repairMp4Duration(absolute)) repaired += 1
    }
    if (repaired > 0) {
      durationCache.clear()
      invalidateScan()
      console.log(`[dsh-music] repaired seek metadata for ${repaired} file(s)`)
    }
  } catch (error) {
    console.warn(`[dsh-music] duration repair skipped: ${messageOf(error)}`)
  }
}

/** Cached duration for an MP4/M4A file; 0 means "let the browser decide". */
function durationOf(absolute, rel, size, mtimeMs, extension) {
  if (extension !== 'm4a' && extension !== 'mp4') return 0
  const key = `${rel}|${size}|${Math.round(mtimeMs)}`
  if (durationCache.has(key)) return durationCache.get(key)
  let seconds = 0
  let fd = null
  try {
    fd = openSync(absolute, 'r')
    const buffer = Buffer.alloc(Math.min(size, 512 * 1024))
    const read = readSync(fd, buffer, 0, buffer.length, 0)
    seconds = mp4Duration(buffer.subarray(0, read))
  } catch {
    seconds = 0
  } finally {
    if (fd !== null) {
      try { closeSync(fd) } catch { /* already closed */ }
    }
  }
  seconds = Math.round(seconds * 1000) / 1000
  durationCache.set(key, seconds)
  return seconds
}

/** Walk the library and index every supported file. */
function scanLibrary(force = false) {
  const now = Date.now()
  if (!force && scanCache && now - scanCache.at < SCAN_TTL_MS) return scanCache.snapshot
  const tracks = []
  const metadata = readMetadataSync()
  const walk = (dir, relative, depth) => {
    if (depth > 6) return
    let entries
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue
      if (entry.name.endsWith('.part')) continue
      const absolute = path.join(dir, entry.name)
      const relativePath = relative === '' ? entry.name : `${relative}/${entry.name}`
      if (entry.isDirectory()) {
        walk(absolute, relativePath, depth + 1)
        continue
      }
      if (!entry.isFile()) continue
      const extension = path.extname(entry.name).toLowerCase()
      if (!SUPPORTED.has(extension)) continue
      let info
      try {
        info = statSync(absolute)
      } catch {
        continue
      }
      const name = path.basename(entry.name, path.extname(entry.name))
      const stored = metadata[relativePath]
      const fallback = deriveTrackMeta({ title: name })
      const uid = typeof stored?.uid === 'string' && stored.uid.trim() !== '' ? stored.uid : trackId(relativePath)
      tracks.push({
        id: uid,
        name,
        title: typeof stored?.title === 'string' && stored.title.trim() !== '' ? stored.title : fallback.title,
        artist: typeof stored?.artist === 'string' ? stored.artist : fallback.artist,
        originalTitle: typeof stored?.originalTitle === 'string' ? stored.originalTitle : undefined,
        customized: stored?.manual === true,
        rel: relativePath,
        ext: extension.slice(1),
        size: info.size,
        mtimeMs: Math.round(info.mtimeMs),
        durationSec: durationOf(absolute, relativePath, info.size, info.mtimeMs, extension.slice(1)),
      })
    }
  }
  walk(LIBRARY_DIR, '', 0)
  tracks.sort((left, right) => left.rel.localeCompare(right.rel, 'zh-CN', { numeric: true, sensitivity: 'base' }))
  const snapshot = { dir: LIBRARY_DIR, tracks }
  scanCache = { at: now, snapshot }
  return snapshot
}

function invalidateScan() {
  scanCache = null
}

async function pathExists(target) {
  try {
    await stat(target)
    return true
  } catch {
    return false
  }
}

/** Resolve one indexed track id to its path, refusing paths outside the library. */
async function resolveTrack(id, retried = false) {
  const snapshot = scanLibrary(retried)
  const track = snapshot.tracks.find(candidate => candidate.id === id)
  if (!track) {
    if (!retried) return resolveTrack(id, true)
    throw fail('track_missing', id, 404)
  }
  const root = path.resolve(LIBRARY_DIR)
  const absolute = path.resolve(root, track.rel)
  const relative = path.relative(root, absolute)
  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw fail('track_missing', id, 404)
  }
  return { track, absolute }
}

function sanitizeStem(input) {
  const cleaned = String(input)
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  // Slice by code point so an emoji surrogate pair is never split.
  const stem = [...cleaned].slice(0, 80).join('').replace(/[.\s]+$/g, '').trim()
  // Windows device names are reserved even with an extension.
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(stem) ? `_${stem}` : stem
}

/** Find a free file name in one directory, appending ` (2)`, ` (3)`, ... */
async function uniqueNameIn(dir, fileName) {
  const extension = path.extname(fileName)
  const base = fileName.slice(0, fileName.length - extension.length)
  let candidate = fileName
  let index = 2
  while (await pathExists(path.join(dir, candidate))) {
    candidate = `${base} (${index})${extension}`
    index += 1
  }
  return candidate
}

async function uniqueName(fileName) {
  return uniqueNameIn(LIBRARY_DIR, fileName)
}

/**
 * Rename one indexed track inside its own directory, keeping its extension and
 * appending a counter when the target name already belongs to another file.
 * @returns the new library-relative path (`/` separators).
 */
async function renameTrackFile(track, desiredStem) {
  const absolute = path.resolve(LIBRARY_DIR, track.rel)
  const extension = path.extname(absolute)
  const stem = sanitizeStem(desiredStem) || track.name
  const desiredName = `${stem}${extension}`
  const directory = path.dirname(absolute)
  if (path.basename(absolute) === desiredName) return track.rel
  const targetName = await uniqueNameIn(directory, desiredName)
  const targetAbsolute = path.join(directory, targetName)
  await rename(absolute, targetAbsolute)
  return path.relative(LIBRARY_DIR, targetAbsolute).split(path.sep).join('/')
}

function sendJson(res, status, value) {
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(body)
}

function sendEmpty(res, status = 204) {
  res.writeHead(status, {
    allow: 'GET, POST, OPTIONS',
    'cache-control': 'no-store',
  })
  res.end()
}

async function readJson(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > JSON_LIMIT) throw fail('body_too_large', undefined, 413)
    chunks.push(chunk)
  }
  if (chunks.length === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw fail('invalid_body', undefined, 400)
  }
}

function openLibraryFolder() {
  const command = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open'
  try {
    const child = spawn(command, [LIBRARY_DIR], { detached: true, stdio: 'ignore' })
    child.on('error', (error) => { console.warn(`[dsh-music] cannot open folder: ${messageOf(error)}`) })
    child.unref()
  } catch (error) {
    throw fail('open_failed', messageOf(error), 500)
  }
}

/* ------------------------------------------------------------------ */
/* Bilibili audio extraction                                          */
/* ------------------------------------------------------------------ */

/** The mixin-key permutation published by the Bilibili WBI signing scheme. */
const MIXIN_KEY_TABLE = [
  46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35,
  27, 43, 5, 49, 33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13,
  37, 48, 7, 16, 24, 55, 40, 61, 26, 17, 0, 1, 60, 51, 30, 4,
  22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11, 36, 20, 34, 44, 52,
]

const cookieJar = new Map()
let sessionReady = false
let wbiKeys = null
let wbiFetchedAt = 0

function rememberCookies(response) {
  let lines = []
  if (typeof response.headers.getSetCookie === 'function') {
    lines = response.headers.getSetCookie()
  } else {
    const single = response.headers.get('set-cookie')
    if (single) lines = [single]
  }
  for (const line of lines) {
    const pair = line.split(';')[0]
    const index = pair.indexOf('=')
    if (index > 0) cookieJar.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim())
  }
}

function cookieHeader() {
  return [...cookieJar.entries()].map(([name, value]) => `${name}=${value}`).join('; ')
}

async function biliFetch(url, init = {}) {
  let target
  try {
    target = new URL(url)
  } catch {
    throw fail('invalid_url', url, 400)
  }
  const headers = new Headers(init.headers ?? undefined)
  headers.set('user-agent', USER_AGENT)
  headers.set('referer', 'https://www.bilibili.com/')
  headers.set('origin', 'https://www.bilibili.com')
  headers.set('accept-language', 'zh-CN,zh;q=0.9,en;q=0.8')
  if (!headers.has('accept')) headers.set('accept', 'application/json, text/plain, */*')
  // Cookies belong to Bilibili only; short links and media CDNs get none.
  const cookieHost = target.hostname === 'bilibili.com' || target.hostname.endsWith('.bilibili.com')
  if (cookieHost && cookieJar.size > 0) headers.set('cookie', cookieHeader())
  const signal = init.signal ?? AbortSignal.timeout(20_000)
  const response = await fetch(url, { ...init, headers, redirect: init.redirect ?? 'follow', signal })
  rememberCookies(response)
  return response
}

async function ensureBiliSession() {
  if (sessionReady) return
  try {
    await biliFetch('https://www.bilibili.com/')
    sessionReady = cookieJar.size > 0
  } catch (error) {
    throw fail('bili_network', messageOf(error), 502)
  }
}

async function biliJson(url, retried = false) {
  await ensureBiliSession()
  let response
  try {
    response = await biliFetch(url)
  } catch (error) {
    throw fail('bili_network', messageOf(error), 502)
  }
  if ((response.status === 412 || response.status === 403) && !retried) {
    await response.body?.cancel().catch(() => {})
    cookieJar.clear()
    sessionReady = false
    await ensureBiliSession()
    return biliJson(url, true)
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {})
    const code = response.status === 412 ? 'bili_blocked'
      : response.status === 403 ? 'no_permission'
        : 'bili_network'
    throw fail(code, `HTTP ${response.status}`, response.status === 403 ? 403 : 502)
  }
  try {
    return await response.json()
  } catch (error) {
    throw fail('bili_network', messageOf(error), 502)
  }
}

function baseNameOfUrl(url) {
  const name = url.slice(url.lastIndexOf('/') + 1)
  return name.replace(/\.\w+$/, '')
}

function wbiMixinKey(imageKey, subKey) {
  return MIXIN_KEY_TABLE.map(index => (imageKey + subKey)[index]).join('').slice(0, 32)
}

function wbiQuery(params, imageKey, subKey) {
  const key = wbiMixinKey(imageKey, subKey)
  const all = { ...params, wts: Math.round(Date.now() / 1000) }
  const query = Object.keys(all)
    .sort()
    .map(name => `${encodeURIComponent(name)}=${encodeURIComponent(String(all[name]).replace(/[!'()*]/g, ''))}`)
    .join('&')
  const signature = createHash('md5').update(query + key).digest('hex')
  return `${query}&w_rid=${signature}`
}

async function getWbiKeys(force = false) {
  if (!force && wbiKeys !== null && Date.now() - wbiFetchedAt < 3600_000) return wbiKeys
  const nav = await biliJson('https://api.bilibili.com/x/web-interface/nav')
  const image = nav?.data?.wbi_img?.img_url
  const sub = nav?.data?.wbi_img?.sub_url
  if (!image || !sub) throw fail('bili_blocked', 'WBI keys are missing from the nav response', 502)
  wbiKeys = { image: baseNameOfUrl(image), sub: baseNameOfUrl(sub) }
  wbiFetchedAt = Date.now()
  return wbiKeys
}

async function resolveShortLink(start) {
  let current = start
  for (let hop = 0; hop < 4; hop += 1) {
    let response
    try {
      response = await biliFetch(current.href, { redirect: 'manual', signal: AbortSignal.timeout(15_000) })
    } catch (error) {
      throw fail('bili_network', messageOf(error), 502)
    }
    const status = response.status
    if (status >= 300 && status < 400) {
      const location = response.headers.get('location')
      await response.body?.cancel().catch(() => {})
      if (!location) break
      let next
      try {
        next = new URL(location, current)
      } catch {
        throw fail('invalid_url')
      }
      if (!isBilibiliHost(next.hostname)) throw fail('invalid_url', next.hostname)
      current = next
      continue
    }
    await response.body?.cancel().catch(() => {})
    if (!response.ok) throw fail('bili_network', `HTTP ${status}`, 502)
    return current
  }
  throw fail('invalid_url')
}

/**
 * Parse a pasted Bilibili reference into a video id and optional part number.
 * Accepts full URLs, b23.tv short links, bare BV ids, av numbers, and share
 * text that wraps any of those.
 * @param {string} raw - pasted text.
 */
async function parseBilibiliInput(raw) {
  const text = String(raw ?? '').trim()
  if (text === '') throw fail('invalid_url')
  let url = null
  const urlMatch = text.match(/https?:\/\/[^\s<>"']+/i)
  if (urlMatch) {
    try {
      url = new URL(urlMatch[0].replace(/[)\]}>，。；！？、]+$/u, ''))
    } catch {
      throw fail('invalid_url')
    }
    if (!isBilibiliHost(url.hostname)) throw fail('invalid_url', url.hostname)
  } else {
    const shortMatch = text.match(/(?:^|[\s(（])(b23\.tv\/[0-9A-Za-z]+)/i)
    if (shortMatch) {
      url = new URL(`https://${shortMatch[1]}`)
    } else {
      const bvidMatch = text.match(/BV[0-9A-Za-z]{10}/)
      const avMatch = text.match(/\bav(\d+)\b/i)
      if (bvidMatch) url = new URL(`https://www.bilibili.com/video/${bvidMatch[0]}`)
      else if (avMatch) url = new URL(`https://www.bilibili.com/video/av${avMatch[1]}`)
      else throw fail('invalid_url')
    }
  }

  if (url.hostname === 'b23.tv' || url.hostname.endsWith('.b23.tv')) url = await resolveShortLink(url)
  if (!isBilibiliHost(url.hostname)) throw fail('invalid_url', url.hostname)

  const bvid = url.pathname.match(/BV[0-9A-Za-z]{10}/)?.[0]
  const aid = url.pathname.match(/\/av(\d+)/i)?.[1]
  if (!bvid && !aid) throw fail('invalid_url')
  const requestedPart = Number(url.searchParams.get('p') ?? '1')
  return {
    bvid,
    aid,
    part: Number.isFinite(requestedPart) && requestedPart > 0 ? Math.floor(requestedPart) : 1,
  }
}

async function fetchVideoInfo(target) {
  const query = target.bvid ? `bvid=${encodeURIComponent(target.bvid)}` : `aid=${encodeURIComponent(target.aid)}`
  const payload = await biliJson(`https://api.bilibili.com/x/web-interface/view?${query}`)
  if (payload?.code !== 0 || !payload.data) {
    const code = payload?.code
    if (code === -404 || code === 62002 || code === 62004) throw fail('not_found', payload?.message, 404)
    if (code === -403 || code === 87007 || code === 87008) throw fail('no_permission', payload?.message, 403)
    throw fail('bili_blocked', payload?.message ?? `code ${code}`, 502)
  }
  return payload.data
}

async function fetchAudioStream(info, partNumber) {
  const pages = Array.isArray(info.pages) ? info.pages : []
  const pageIndex = Math.min(Math.max(partNumber, 1), Math.max(pages.length, 1)) - 1
  const page = pages[pageIndex]
  const cid = page?.cid ?? info.cid
  if (!cid) throw fail('no_audio', 'missing cid', 404)

  const requestPlayUrl = async () => {
    const keys = await getWbiKeys()
    const query = wbiQuery({
      bvid: info.bvid,
      cid,
      fnval: 16,
      fnver: 0,
      fourk: 1,
    }, keys.image, keys.sub)
    return biliJson(`https://api.bilibili.com/x/player/wbi/playurl?${query}`)
  }

  let payload = await requestPlayUrl()
  if (payload?.code === -352) {
    wbiKeys = null
    payload = await requestPlayUrl()
  }
  if (payload?.code === -404) throw fail('not_found', payload?.message, 404)
  if (payload?.code === -403 || payload?.code === 87007 || payload?.code === 87008) {
    throw fail('no_permission', payload?.message, 403)
  }
  if (payload?.code !== 0) throw fail('bili_blocked', payload?.message ?? `code ${payload?.code}`, 502)

  const dash = payload.data?.dash
  const audios = Array.isArray(dash?.audio) ? [...dash.audio] : []
  if (audios.length === 0) throw fail('no_audio', payload.data?.durl ? 'merged stream only' : undefined, 404)
  audios.sort((left, right) => (Number(right.bandwidth) || 0) - (Number(left.bandwidth) || 0)
    || (Number(right.id) || 0) - (Number(left.id) || 0))
  const audio = audios.find(candidate => typeof candidate?.baseUrl === 'string' && isMediaUrl(candidate.baseUrl))
  if (!audio) throw fail('bili_download_failed', 'no allowed audio URL', 502)
  if (process.env.DSH_MUSIC_DEBUG_BILI === '1') {
    console.log('[dsh-music] bili audio url', audio.baseUrl)
    console.log('[dsh-music] bili audio backup', JSON.stringify(audio.backupUrl ?? null))
    console.log('[dsh-music] bili audio keys', JSON.stringify(Object.keys(audio)))
  }

  const title = info.title
  return {
    audio,
    cid,
    videoTitle: title,
    partName: page?.part ?? '',
    ownerName: info.owner?.name ?? '',
    isMultiPart: pages.length > 1,
    bvid: info.bvid,
  }
}

/**
 * Download an allowed Bilibili CDN URL, validating every redirect hop and
 * counting bytes so neither a forged Content-Length nor a redirect can bypass
 * the size limit or the media allowlist.
 */
async function downloadOneMedia(url, destination, signal) {
  let current = url
  for (let hop = 0; hop < 5; hop += 1) {
    let response
    try {
      response = await biliFetch(current, {
        // Some Bilibili CDN edges reject non-range media requests with a 567
        // HTML anti-leech page; requesting the first byte range selects media.
        headers: { referer: 'https://www.bilibili.com/', accept: '*/*', range: 'bytes=0-' },
        redirect: 'manual',
        signal,
      })
    } catch (error) {
      throw fail('bili_network', messageOf(error), 502)
    }
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      await response.body?.cancel().catch(() => {})
      if (!location) throw fail('bili_download_failed', 'redirect without location', 502)
      let next
      try {
        next = new URL(location, current)
      } catch {
        throw fail('bili_download_failed', 'invalid redirect', 502)
      }
      if (!isMediaUrl(next.href)) throw fail('bili_download_failed', 'redirected off the CDN', 502)
      current = next.href
      continue
    }
    if (!response.ok || response.body === null) {
      if (process.env.DSH_MUSIC_DEBUG_BILI === '1') {
        console.log('[dsh-music] bili media response', response.status, current)
        console.log('[dsh-music] bili media headers', JSON.stringify(Object.fromEntries(response.headers.entries())))
      }
      await response.body?.cancel().catch(() => {})
      throw fail('bili_download_failed', `HTTP ${response.status}`, 502)
    }
    const contentType = (response.headers.get('content-type') ?? '').toLowerCase()
    if (contentType.includes('text/html')) {
      await response.body?.cancel().catch(() => {})
      throw fail('bili_download_failed', 'CDN returned an HTML error page', 502)
    }
    const declared = Number(response.headers.get('content-length') ?? '0')
    if (Number.isFinite(declared) && declared > MAX_UPLOAD_BYTES) throw fail('file_too_large', undefined, 413)
    let received = 0
    const limiter = new Transform({
      transform(chunk, _encoding, callback) {
        received += chunk.length
        if (received > MAX_UPLOAD_BYTES) {
          callback(fail('file_too_large', undefined, 413))
          return
        }
        callback(null, chunk)
      },
    })
    await pipeline(Readable.fromWeb(response.body), limiter, createWriteStream(destination, { flags: 'wx' }))
    if (received === 0) throw fail('bili_download_failed', 'empty audio stream', 502)
    return received
  }
  throw fail('bili_download_failed', 'too many redirects', 502)
}

/** Try the primary CDN URL and every backup URL before giving up. */
async function downloadMedia(urls, destination, signal) {
  const candidates = (Array.isArray(urls) ? urls : [urls]).filter(url => typeof url === 'string')
  let lastError = null
  for (const candidate of candidates) {
    if (signal?.aborted) throw fail('bili_network', 'aborted', 502)
    await rm(destination, { force: true }).catch(() => {})
    try {
      return await downloadOneMedia(candidate, destination, signal)
    } catch (error) {
      lastError = error
      if (signal?.aborted) throw error
      if (isApiError(error) && error.code === 'file_too_large') throw error
    }
  }
  throw lastError ?? fail('bili_download_failed', 'no audio URL', 502)
}

async function downloadBilibili(rawInput) {
  const target = await parseBilibiliInput(rawInput)
  const info = await fetchVideoInfo(target)
  const { audio, videoTitle, partName, ownerName, isMultiPart } = await fetchAudioStream(info, target.part)
  const meta = deriveTrackMeta({ title: videoTitle, ownerName, partName, isMultiPart })
  await ensureLibrary()

  const stem = sanitizeStem(meta.title || '') || sanitizeStem(videoTitle || '') || 'bilibili-audio'
  const temporary = path.join(LIBRARY_DIR, `.download-${randomUUID()}.part`)
  let fileName = null
  const controller = new AbortController()
  const timer = setTimeout(() => { controller.abort() }, 300_000)

  try {
    const audioUrls = [...new Set([
      audio.baseUrl,
      audio.base_url,
      ...(Array.isArray(audio.backupUrl) ? audio.backupUrl : []),
      ...(Array.isArray(audio.backup_url) ? audio.backup_url : []),
    ].filter(url => typeof url === 'string' && isMediaUrl(url)))]
    if (audioUrls.length === 0) throw fail('bili_download_failed', 'no allowed audio URL', 502)
    await downloadMedia(audioUrls, temporary, controller.signal)
    fileName = await serializeWrite(async () => {
      const targetName = await uniqueName(`${stem}.m4a`)
      await rename(temporary, path.join(LIBRARY_DIR, targetName))
      repairMp4Duration(path.join(LIBRARY_DIR, targetName))
      await saveMetadataEntry(targetName, {
        uid: randomUUID().replace(/-/g, '').slice(0, 16),
        title: meta.title || stem,
        artist: meta.artist,
        manual: false,
        originalTitle: videoTitle,
        owner: ownerName,
        bvid: info.bvid,
        updatedAt: Date.now(),
      })
      return targetName
    })
  } catch (error) {
    await rm(temporary, { force: true }).catch(() => {})
    throw isApiError(error) ? error : fail('bili_download_failed', messageOf(error), 502)
  } finally {
    clearTimeout(timer)
  }

  invalidateScan()
  const snapshot = scanLibrary(true)
  const track = snapshot.tracks.find(candidate => candidate.rel === fileName)
  if (!track) throw fail('bili_download_failed', 'downloaded file was not indexed', 500)
  prefetchLyrics(track)
  return { track, title: videoTitle, meta }
}

/* ------------------------------------------------------------------ */
/* HTTP routes                                                        */
/* ------------------------------------------------------------------ */

async function handleUpload(req, res, url) {
  const rawName = url.searchParams.get('name') ?? (typeof req.headers['x-file-name'] === 'string' ? req.headers['x-file-name'] : '')
  if (rawName === '') throw fail('unsupported_format', 'missing file name', 415)
  let decoded = rawName
  const extension = path.extname(decoded).toLowerCase()
  if (!SUPPORTED.has(extension)) throw fail('unsupported_format', decoded, 415)
  const declared = Number(req.headers['content-length'] ?? '0')
  if (Number.isFinite(declared) && declared > MAX_UPLOAD_BYTES) throw fail('file_too_large', undefined, 413)

  await ensureLibrary()
  const stem = sanitizeStem(path.basename(decoded, path.extname(decoded))) || 'track'
  const temporary = path.join(LIBRARY_DIR, `.upload-${randomUUID()}.part`)
  let fileName = null
  try {
    let received = 0
    const limiter = new Transform({
      transform(chunk, _encoding, callback) {
        received += chunk.length
        if (received > MAX_UPLOAD_BYTES) {
          callback(fail('file_too_large', undefined, 413))
          return
        }
        callback(null, chunk)
      },
    })
    await pipeline(req, limiter, createWriteStream(temporary, { flags: 'wx' }))
    const info = await stat(temporary)
    if (info.size === 0) throw fail('empty_file', undefined, 400)
    fileName = await serializeWrite(async () => {
      const targetName = await uniqueName(`${stem}${extension}`)
      await rename(temporary, path.join(LIBRARY_DIR, targetName))
      if (extension === '.m4a' || extension === '.mp4') {
        repairMp4Duration(path.join(LIBRARY_DIR, targetName))
      }
      return targetName
    })
  } catch (error) {
    await rm(temporary, { force: true }).catch(() => {})
    throw isApiError(error) ? error : fail('write_failed', messageOf(error), 500)
  }

  invalidateScan()
  const snapshot = scanLibrary(true)
  const track = snapshot.tracks.find(candidate => candidate.rel === fileName)
  if (!track) throw fail('write_failed', 'uploaded file was not indexed', 500)
  prefetchLyrics(track)
  return sendJson(res, 200, { track })
}

async function handleStream(req, res, trackIdOrPath) {
  const { track, absolute } = await resolveTrack(trackIdOrPath)
  let info
  try {
    info = await stat(absolute)
  } catch {
    throw fail('track_missing', trackIdOrPath, 404)
  }
  const total = info.size
  const contentType = SUPPORTED.get(`.${track.ext}`) ?? 'application/octet-stream'
  const etag = `"${total.toString(16)}-${Math.round(info.mtimeMs).toString(16)}"`
  const headers = {
    'content-type': contentType,
    'accept-ranges': 'bytes',
    'cache-control': 'private, max-age=86400',
    etag,
    'last-modified': new Date(info.mtimeMs).toUTCString(),
    'x-content-type-options': 'nosniff',
  }
  const sendFile = (stream) => {
    stream.on('error', () => { res.destroy() })
    res.on('close', () => { stream.destroy() })
    stream.pipe(res)
    return stream
  }
  const range = typeof req.headers.range === 'string' ? req.headers.range : ''
  if (range === '') {
    res.writeHead(200, { ...headers, 'content-length': total })
    if (req.method === 'HEAD') return res.end()
    return sendFile(createReadStream(absolute))
  }
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (match === null) {
    res.writeHead(416, { ...headers, 'content-range': `bytes */${total}` })
    return res.end()
  }
  let start
  let end
  if (match[1] === '') {
    const suffix = Number(match[2])
    if (!Number.isFinite(suffix) || suffix <= 0) {
      res.writeHead(416, { ...headers, 'content-range': `bytes */${total}` })
      return res.end()
    }
    start = Math.max(0, total - suffix)
    end = total - 1
  } else {
    start = Number(match[1])
    end = match[2] === '' ? total - 1 : Number(match[2])
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) {
    res.writeHead(416, { ...headers, 'content-range': `bytes */${total}` })
    return res.end()
  }
  end = Math.min(end, total - 1)
  res.writeHead(206, {
    ...headers,
    'content-range': `bytes ${start}-${end}/${total}`,
    'content-length': end - start + 1,
  })
  if (req.method === 'HEAD') return res.end()
  return sendFile(createReadStream(absolute, { start, end }))
}

async function route(req, res) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const pathname = url.pathname
  if (req.method === 'OPTIONS') {
    sendEmpty(res, 204)
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/library` && req.method === 'GET') {
    await ensureLibrary()
    const force = url.searchParams.get('force') === '1'
    sendJson(res, 200, scanLibrary(force))
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/upload` && req.method === 'POST') {
    await handleUpload(req, res, url)
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/bilibili` && req.method === 'POST') {
    const body = await readJson(req)
    const result = await downloadBilibili(body?.url)
    sendJson(res, 200, result)
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/metadata` && req.method === 'POST') {
    const body = await readJson(req)
    const track = await updateTrackMetadata(body?.id, body)
    sendJson(res, 200, { track })
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/track` && req.method === 'DELETE') {
    req.resume()
    const id = url.searchParams.get('id')
    const result = await deleteTrackById(id)
    sendJson(res, 200, result)
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/lyrics/candidates` && req.method === 'GET') {
    const id = url.searchParams.get('id')
    if (id === null || id === '') throw fail('invalid_request', 'missing track id', 400)
    const { track } = await resolveTrack(id)
    const candidates = await searchLyricCandidates(track, url.searchParams.get('q') ?? '')
    const override = (await readLyricsOverrides())[track.id]
    const automatic = (await readLyricsCache())[track.id]
    sendJson(res, 200, {
      id: track.id,
      audioDuration: track.durationSec,
      current: override !== null && typeof override === 'object'
        ? {
          source: override.source,
          providerId: override.providerId,
          manual: true,
          matchedTitle: override.matchedTitle,
          matchedArtist: override.matchedArtist,
        }
        : automatic !== null && typeof automatic === 'object'
          ? {
            source: automatic.source,
            providerId: automatic.providerId,
            manual: false,
            matchedTitle: automatic.matchedTitle,
            matchedArtist: automatic.matchedArtist,
          }
          : null,
      candidates,
    })
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/lyrics/select` && req.method === 'POST') {
    const body = await readJson(req)
    const id = typeof body?.id === 'string' ? body.id : ''
    if (id === '') throw fail('invalid_request', 'missing track id', 400)
    const { track } = await resolveTrack(id)
    const entry = await selectLyricsCandidate(track, {
      source: body?.source,
      providerId: body?.providerId,
      title: body?.title,
      artist: body?.artist,
      album: body?.album,
      duration: body?.duration,
    })
    sendJson(res, 200, { id: track.id, ...entry })
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/lyrics/reset` && req.method === 'POST') {
    const body = await readJson(req)
    const id = typeof body?.id === 'string' ? body.id : ''
    if (id === '') throw fail('invalid_request', 'missing track id', 400)
    const { track } = await resolveTrack(id)
    await resetLyricsSelection(track)
    sendJson(res, 200, { ok: true, id: track.id })
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/lyrics` && req.method === 'GET') {
    const id = url.searchParams.get('id')
    if (id === null || id === '') throw fail('invalid_request', 'missing track id', 400)
    const { track } = await resolveTrack(id)
    const entry = await resolveLyrics(track, url.searchParams.get('force') === '1')
    sendJson(res, 200, {
      id: track.id,
      title: track.title,
      artist: track.artist,
      durationSec: track.durationSec,
      ...entry,
    })
    return
  }
  if (pathname === `${ROUTE_PREFIX}/api/open-folder` && req.method === 'POST') {
    req.resume()
    openLibraryFolder()
    sendJson(res, 200, { ok: true, dir: LIBRARY_DIR })
    return
  }
  if (pathname.startsWith(`${ROUTE_PREFIX}/stream/`) && (req.method === 'GET' || req.method === 'HEAD')) {
    let id
    try {
      id = decodeURIComponent(pathname.slice(`${ROUTE_PREFIX}/stream/`.length))
    } catch {
      throw fail('invalid_request', 'malformed track id', 400)
    }
    await handleStream(req, res, id)
    return
  }
  sendJson(res, 404, { error: 'not_found' })
}

/**
 * Activate the host half: create the library, then serve its routes.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host context.
 */
export async function apply(ctx) {
  ensureLibrarySync()
  await migrateFileNames()
  await repairLibraryDurations()
  /** The exact authority this listener answers on, or null before it binds. */
  const allowedHost = (() => {
    try {
      return new URL(ctx.webServer.getOrigin()).host
    } catch {
      return null
    }
  })()
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE_PREFIX,
    handler: (req, res) => {
      if (!admitRequest(req, allowedHost)) {
        sendJson(res, 403, { error: 'forbidden' })
        return
      }
      route(req, res).catch((error) => {
        try {
          if (res.headersSent) {
            res.destroy()
            return
          }
          const status = isApiError(error) ? error.status : 500
          const code = isApiError(error) ? error.code : 'internal_error'
          if (!isApiError(error)) console.warn(`[dsh-music] ${messageOf(error)}`)
          sendJson(res, status, { error: code, detail: isApiError(error) ? error.detail : messageOf(error) })
        } catch {
          res.destroy()
        }
      })
    },
  }), 'dsh-music: http routes')
}
