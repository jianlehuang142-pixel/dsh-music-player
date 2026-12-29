/**
 * Best-effort title/artist derivation for music tracks.
 *
 * Bilibili uploads rarely carry audio tags, and their video titles mix the
 * song, artist, quality badges, lyric snippets, and uploader tags. This module
 * turns such a title into a display title and an artist without pretending to
 * be authoritative: callers keep the original title for reference.
 */

/** Common Chinese surnames, used to recognize a person-shaped name in a title. */
const SURNAMES = new Set(
  ('赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏水窦章云苏潘葛奚范彭郎鲁韦昌马苗凤花方俞任袁柳鲍史唐费廉岑薛雷贺倪汤滕殷罗毕郝邬安常乐于时傅皮卞齐康伍余元卜顾孟平黄和穆萧尹姚邵湛汪祁毛禹狄米贝明臧计伏成戴谈宋茅庞熊纪舒屈项祝董梁杜阮蓝闵席季麻强贾路娄危江童颜郭梅盛林刁钟徐邱骆高夏蔡田樊胡凌霍虞万支柯昝管卢莫经房裘缪干解应宗丁宣邓郁单杭洪包诸左石崔吉钮龚程嵇邢滑裴陆荣翁荀羊於惠甄曲家封芮羿储靳汲邴糜松井段富巫乌焦巴弓牧隗山谷车侯宓蓬全郗班仰秋仲伊宫宁仇栾暴甘钭厉戎祖武符刘景詹束龙叶幸司韶郜黎蓟薄印宿白怀蒲邰从鄂索咸籍赖卓蔺屠蒙池乔阴胥能苍双闻莘党翟谭贡劳逄姬申扶堵冉宰郦雍却璩桑桂濮牛寿通边扈燕冀郏浦尚农温别庄晏柴瞿阎充慕连茹习宦艾鱼容向古易慎戈廖庾终暨居衡步都耿满弘匡国文寇广禄阙东欧殳沃利蔚越夔隆师巩厍聂晁勾敖融冷訾辛阚那简饶空曾毋沙乜养鞠须丰巢关蒯相查后荆红游竺权逯盖益桓公')
    .split(''),
)

const DECORATION_TOKENS = new Set([
  '4k', '4k60', '8k', '1080p', '720p', '60fps', '60帧', 'hdr', 'hi-res', 'hires', '无损', '无损音质',
  '高音质', '高画质', '超清', '超高清', '蓝光', '官方', 'official', 'mv', 'pv', 'live', '现场', '现场版',
  '完整版', '中字', '字幕', '翻唱', '纯音乐', '动态歌词', '歌词', '合集', '搬运', '重置', '修复', '杜比',
  '全景声', '音乐', '新歌', '首发', '收藏', '推荐', '热门', '高清', '试听', '伴奏',
])

const DECORATION_TEXT = /(?:无损|高音质|高画质|hi-?res|4k|8k|1080p|720p|60fps|60帧|hdr|官方|mv|动态歌词|完整版|中字|字幕|现场|live|杜比|全景声)/i

/** Normalize surfaces that Bilibili shares from browsers and apps. */
function normalize(text) {
  return String(text ?? '')
    .replace(/[\u00a0\u3000]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function charLength(text) {
  return [...text].length
}

function looksLikeDecoration(text) {
  const value = normalize(text).toLowerCase()
  if (value === '') return true
  if (/^\d{3,4}p$/.test(value)) return true
  if (/^\d{2,3}(?:fps|帧)$/.test(value)) return true
  if (DECORATION_TOKENS.has(value)) return true
  return charLength(value) <= 24 && DECORATION_TEXT.test(value)
}

function stripQuotes(text) {
  return text.replace(/[「『][^」』]{1,80}[」』]/g, ' ')
}

function stripLeadingDecorations(text) {
  let value = text
  for (let index = 0; index < 6; index += 1) {
    const match = value.match(/^[【\[（(]\s*([^】\]）)]{1,30}?)\s*[】\]）)]\s*/)
    if (!match || !looksLikeDecoration(match[1])) break
    value = value.slice(match[0].length)
  }
  return value
}

function stripTrailingDecorations(text) {
  let value = text
  for (let index = 0; index < 6; index += 1) {
    const match = value.match(/\s*[【\[（(]\s*([^】\]）)]{1,30}?)\s*[】\]）)]\s*$/)
    if (!match || !looksLikeDecoration(match[1])) break
    value = value.slice(0, match.index)
  }
  return value
}

function stripDecorationWords(text) {
  let value = text
  for (let index = 0; index < 4; index += 1) {
    const next = value
      .replace(/(?:\s*[-–—|｜·]\s*)?(?:动态歌词|歌词|高清|完整版|官方MV|官方|MV|PV|无损音质|无损|Hi-?Res|音质|4K|8K|1080P|720P|60帧|HDR|中字|字幕|现场版|LIVE版|纯音乐|伴奏|翻唱|试听|超清|蓝光)+$/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (next === value) break
    value = next
  }
  return value
}

/** Strip quality badges, lyric snippets, and trailing tags from a raw title. */
export function cleanText(text) {
  let value = normalize(stripQuotes(normalize(text)))
  value = stripLeadingDecorations(value)
  value = stripTrailingDecorations(value)
  value = stripDecorationWords(value)
  return value
    .replace(/^[\s\-–—|｜:：/·]+|[\s\-–—|｜:：/·]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function looksLikePerson(text) {
  const value = normalize(text)
  if (value === '') return false
  const compact = value.replace(/[\s·.。]/g, '')
  if (/^[\u4e00-\u9fff]{2,4}$/.test(compact) && SURNAMES.has(compact[0])) return true
  if (/^[A-Z][A-Za-z'’.-]+(?:\s+[A-Z][A-Za-z'’.-]+){1,3}$/.test(value) && !DECORATION_TEXT.test(value)) return true
  return false
}

function sameName(left, right) {
  const a = normalize(left).toLowerCase().replace(/\s+/g, '')
  const b = normalize(right).toLowerCase().replace(/\s+/g, '')
  if (a === '' || b === '') return false
  return a === b || a.includes(b) || b.includes(a)
}

function cleanArtist(text) {
  let value = cleanText(text)
  value = value
    .replace(/^(?:歌手|演唱者|演唱|artist|by)\s*[:：]?\s*/i, '')
    .replace(/^[\s"'“”‘’《》]+|[\s"'“”‘’《》]+$/g, '')
    .trim()
  if (value === '' || looksLikeDecoration(value) || /^https?:/i.test(value)) return ''
  return charLength(value) > 40 ? [...value].slice(0, 40).join('') : value
}

function cleanSong(text) {
  let value = cleanText(text)
  value = value
    .replace(/^[\s"'“”‘’《》]+|[\s"'“”‘’《》]+$/g, '')
    .replace(/\s*[（(]\s*(?:live|现场|伴奏|纯音乐|官方|mv|高清|完整版|中字|字幕|版)\s*[)）]\s*$/gi, '')
    .replace(/[\s\-–—|｜:：]+$/g, '')
    .trim()
  return value
}

/** Score one side of a separator as the artist, or undefined when unsure. */
function artistSide(left, right, ownerName) {
  if (ownerName && sameName(left, ownerName)) return left
  if (ownerName && sameName(right, ownerName)) return right
  const leftPerson = looksLikePerson(left)
  const rightPerson = looksLikePerson(right)
  if (leftPerson && !rightPerson) return left
  if (rightPerson && !leftPerson) return right
  const leftLength = charLength(left)
  const rightLength = charLength(right)
  if (leftLength <= 3 && rightLength >= 4) return left
  if (rightLength <= 3 && leftLength >= 4) return right
  return left
}

function splitArtistTitle(text, ownerName) {
  const patterns = [
    /^(.*?)\s+[-–—|｜]\s+(.*)$/,
    /^(.*?)\s*[|｜]\s*(.*)$/,
    /^(.*?)\s+by\s+(.*)$/i,
  ]
  let left = ''
  let right = ''
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (!match) continue
    left = match[1]
    right = match[2]
    break
  }
  if (left === '' || right === '') {
    const dash = text.indexOf('-')
    if (dash > 0 && text.indexOf('-', dash + 1) < 0) {
      const candidateLeft = cleanText(text.slice(0, dash))
      const candidateRight = cleanText(text.slice(dash + 1))
      // An unspaced hyphen only separates when exactly one side looks like a person.
      if (candidateLeft !== '' && candidateRight !== ''
        && looksLikePerson(candidateLeft) !== looksLikePerson(candidateRight)) {
        left = candidateLeft
        right = candidateRight
      }
    }
  }
  left = cleanText(left)
  right = cleanText(right)
  if (left === '' || right === '') return null
  const artist = artistSide(left, right, ownerName)
  if (artist === left) return { artist: left, title: right }
  return { artist: right, title: left }
}

function parseOne(rawTitle, ownerName) {
  const source = normalize(rawTitle)
  let cleaned = cleanText(source)
  if (cleaned === '') return { title: source, artist: cleanArtist(ownerName) }

  // 《Song》 is the strongest signal; text before it is usually the artist.
  const book = cleaned.match(/《([^》]{1,60})》/)
  if (book) {
    const before = cleanText(cleaned.slice(0, book.index))
    const after = cleanText(cleaned.slice(book.index + book[0].length))
    const artist = [before, after].find(candidate => candidate !== '' && looksLikePerson(candidate))
      ?? (before !== '' ? before : after)
    return { title: cleanSong(book[1]), artist: cleanArtist(artist) || cleanArtist(ownerName) }
  }

  // 【Artist】Song, only when the bracket really looks like a person.
  const leading = cleaned.match(/^[【\[（(]\s*([^】\]）)]{1,24}?)\s*[】\]）)]\s*(.+)$/)
  if (leading && looksLikePerson(leading[1])) {
    const title = cleanSong(leading[2])
    if (title !== '') return { title, artist: cleanArtist(leading[1]) }
  }

  // Song【Artist】
  const trailing = cleaned.match(/^(.*?)\s*[【\[（(]\s*([^】\]）)]{1,24}?)\s*[】\]）)]\s*$/)
  if (trailing && looksLikePerson(trailing[2])) {
    const title = cleanSong(trailing[1])
    if (title !== '') return { title, artist: cleanArtist(trailing[2]) }
  }

  const split = splitArtistTitle(cleaned, ownerName)
  if (split) return { title: cleanSong(split.title), artist: cleanArtist(split.artist) || cleanArtist(ownerName) }

  // A collection title often leads with the artist: 周杰伦精选100首.
  const collection = cleaned.match(/^([\u4e00-\u9fff]{2,4})(精选|合集|经典|金曲|歌曲|专辑|作品|演唱会|音乐|热歌|歌单|串烧|全集|现场|无损|推荐)(.*)$/)
  if (collection && looksLikePerson(collection[1])) {
    const rest = cleanText(`${collection[2]}${collection[3]}`)
    if (rest !== '') return { title: cleanSong(rest), artist: cleanArtist(collection[1]) }
  }

  // A suffix tag that is not a person is noise, not part of the song name.
  cleaned = cleanText(cleaned.replace(/\s*[【\[（(][^】\]）)]{1,24}[】\]）)]\s*$/g, ' '))
  return { title: cleanSong(cleaned) || cleanSong(source), artist: cleanArtist(ownerName) }
}

/**
 * Derive a display title and artist from a video title or file name.
 * @param {{ title: string, ownerName?: string, partName?: string, isMultiPart?: boolean }} input
 * @returns {{ title: string, artist: string }}
 */
export function deriveTrackMeta(input) {
  const title = normalize(input?.title)
  const ownerName = normalize(input?.ownerName)
  const partName = normalize(input?.partName)
  const isMultiPart = Boolean(input?.isMultiPart) && partName !== ''
  const primary = parseOne(isMultiPart ? partName : title, ownerName)
  if (isMultiPart) {
    const video = parseOne(title, ownerName)
    if ((!primary.artist || sameName(primary.artist, ownerName)) && video.artist && !sameName(video.artist, ownerName)) {
      primary.artist = video.artist
    }
  }
  if (primary.title === '') primary.title = title
  if (primary.artist === '') primary.artist = cleanArtist(ownerName)
  return primary
}
