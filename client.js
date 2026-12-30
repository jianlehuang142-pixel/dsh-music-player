window.__ModuleLoader__.load({
  id: '@local/dsh-music-player',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dshMusic'
    const PANEL_ID = 'music'
    const API = '/dsh-music'
    const STORAGE_KEY = 'dsh-music-player:v1'
    const ALLOWED_FILE = /\.(mp3|mp4|m4a|flac)$/i
    const MAX_UPLOAD_BYTES = 512 * 1024 * 1024
    const THEME_OPTIONS = [
      { id: 'default', label: 'themeDefault', swatch: ['#ffffff', '#111827', '#4f83f1'] },
      { id: 'aurora', label: 'themeAurora', swatch: ['#0b1026', '#67e8f9', '#8b5cf6'] },
      { id: 'sunset', label: 'themeSunset', swatch: ['#fff3e8', '#e05d3c', '#ffb38a'] },
      { id: 'forest', label: 'themeForest', swatch: ['#07130f', '#34d399', '#a7f3d0'] },
      { id: 'midnight', label: 'themeMidnight', swatch: ['#050914', '#3b82f6', '#93c5fd'] },
      { id: 'vinyl', label: 'themeVinyl', swatch: ['#0b0a09', '#f5c55e', '#8b5e2a'] },
      { id: 'sakura', label: 'themeSakura', swatch: ['#fff5f8', '#e11d48', '#f9a8d4'] },
      { id: 'starlight', label: 'themeStarlight', swatch: ['#08071a', '#fbbf24', '#a78bfa'] },
      { id: 'mecha', label: 'themeMecha', swatch: ['#060a0f', '#22d3ee', '#f97316'] },
      { id: 'ninja', label: 'themeNinja', swatch: ['#08110d', '#f97316', '#4ade80'] },
    ]
    const THEME_IDS = new Set(THEME_OPTIONS.map(theme => theme.id))

    const ZH = {
      panel: '音乐',
      title: '音乐播放器',
      subtitle: '{n} 首音乐 · {dir}',
      back: '返回对话',
      importFiles: '导入音乐',
      openFolder: '打开文件夹',
      refresh: '刷新曲库',
      nowPlaying: '正在播放',
      theme: '主题',
      themeTitle: '选择主题',
      themeHint: '只改变音乐播放器的配色，不影响 DSH 其他界面。',
      themeDefault: '跟随 DSH',
      themeAurora: '极光',
      themeSunset: '日落',
      themeForest: '森林',
      themeMidnight: '午夜',
      themeVinyl: '黑胶',
      themeSakura: '樱花物语',
      themeStarlight: '星之约定',
      themeMecha: '机甲纪元',
      themeNinja: '忍者之影',
      themeRemove: '移除主题',
      themeRemoveHint: '移除后可在下方恢复，不会删除主题代码。',
      themeRestore: '恢复已移除主题',
      deleteTrack: '删除歌曲',
      deleteTrackTitle: '删除歌曲',
      deleteTrackWarning: '将同时删除本地音乐文件，删除后无法恢复。',
      deleteTrackFile: '本地文件：{file}',
      deleteTrackConfirm: '删除',
      deleteTrackCancel: '取消',
      deleting: '正在删除…',
      deletedInfo: '已删除《{title}》及其本地文件',
      deleteFailed: '删除失败，文件可能正被其他程序占用。',
      lyricsView: '歌词',
      lyricsOpen: '打开歌词',
      lyricsLoading: '歌词加载中…',
      lyricsEmpty: '暂无歌词',
      lyricsError: '歌词加载失败',
      lyricsRetry: '重试',
      lyricsSource: '歌词来源：{source}',
      lyricsUnsynced: '未获取到时间轴，仅显示文本歌词',
      lyricsInstrumental: '纯音乐，请欣赏',
      lyricsClose: '关闭歌词',
      lyricsNoSource: '未知来源',
      lyricsNotFound: '未找到同步歌词',
      lyricsOffset: '歌词偏移：{value}',
      lyricsEarlier: '提前 0.5s',
      lyricsLater: '延后 0.5s',
      lyricsOffsetReset: '复位',
      lyricsOffsetHint: '歌词偏慢时点“提前”，偏快时点“延后”。',
      lyricsPick: '歌词不对？换一个',
      lyricsPickerTitle: '选择歌词版本',
      lyricsPickerHint: '当前音频时长：{duration}',
      lyricsSearchPlaceholder: '输入歌名和歌手搜索，例如：我的麦克风 潘玮柏',
      lyricsSearch: '搜索',
      lyricsCandidateAudio: '本机音频：{duration}',
      lyricsCandidateDuration: '候选时长：{duration}',
      lyricsCandidateDiff: '相差 {diff} 秒',
      lyricsCandidateNear: '时长接近',
      lyricsCandidateCurrent: '当前使用',
      lyricsCandidateSynced: '有时间轴',
      lyricsCandidateUnsynced: '无时间轴',
      lyricsCandidateUnknown: '时间轴待确认',
      lyricsCandidateEmpty: '没有找到匹配的歌词版本，请换个关键词试试。',
      lyricsCandidateError: '搜索歌词失败',
      lyricsCandidateLoading: '正在搜索歌词…',
      lyricsPickerNote: '优先选择时长接近的版本；如果滚动整体差一点，可在歌词页底部用“提前/延后”微调。',
      lyricsSwitched: '已切换歌词版本，可播放确认滚动是否对齐',
      lyricsResetAuto: '恢复自动匹配',
      lyricsResetAutoDone: '已恢复自动匹配歌词',
      lyricsResetError: '恢复自动匹配失败',
      lyricsMatched: '匹配：{artist} - {title}',
      lyricsManual: '手动选择',
      lyricsSelectedUnsynced: '这个版本没有时间轴，只能显示文本歌词。',
      crashTitle: '播放器界面出错了',
      crashText: '界面遇到了一个错误。可以先重新加载播放器；如果仍然出错，请关闭面板后重新打开。',
      crashRetry: '重新加载播放器',
      crashClose: '关闭面板',
      noTrack: '选一首歌开始播放',
      noTrackHint: '音乐库里的歌曲会显示在这里',
      play: '播放',
      pause: '暂停',
      previous: '上一首',
      next: '下一首',
      seek: '播放进度',
      volume: '音量',
      mute: '静音',
      unmute: '取消静音',
      modeSequence: '顺序播放',
      modeShuffle: '随机播放',
      modeRepeatOne: '单曲循环',
      playMode: '播放模式',
      library: '曲库',
      libraryEmpty: '曲库还是空的',
      libraryEmptyHint: '点击「导入音乐」选择本地文件，或在上面粘贴 B 站链接。支持 MP3、M4A、MP4、FLAC。',
      loadingLibrary: '正在读取曲库…',
      loadErrorTitle: '曲库加载失败',
      retry: '重试',
      issuesTitle: '需要处理',
      dismiss: '关闭',
      biliTitle: '从 B 站导入音频',
      biliPlaceholder: '粘贴 B 站视频链接，例如 https://www.bilibili.com/video/BV...',
      biliDownload: '解析并下载',
      biliDownloading: '正在解析并下载…',
      paste: '粘贴',
      biliHint: '支持 BV、av、b23.tv 短链接，自动提取最高码率 AAC 音频并保存为 .m4a。仅支持公开可播放的视频。',
      importing: '正在导入 {done}/{total}：{name}',
      imported: '已导入 {n} 首音乐',
      downloaded: '已下载：{name}',
      importAllFailed: '{n} 个文件导入失败',
      rightClickHint: '右键歌曲可编辑歌名和歌手',
      editInfo: '编辑歌曲信息',
      editDialogNote: '保存后会同步把音频文件重命名为歌名；只修改歌手不会改名。',
      editTitleLabel: '歌名',
      editArtistLabel: '歌手',
      editArtistPlaceholder: '可留空',
      save: '保存',
      saving: '保存中…',
      cancel: '取消',
      resetAuto: '恢复自动识别',
      savedInfo: '已更新歌曲信息',
      editTitleRequired: '歌名不能为空。',
      saveFailed: '保存失败，请重试。',
      trackMeta: '{ext} · {size}',
      errUnsupportedFormat: '不支持的文件格式，请选择 MP3、M4A、MP4 或 FLAC。',
      errInvalidUrl: '这不是有效的 B 站视频链接。',
      errNotFound: '视频不存在或已被删除。',
      errNoPermission: '无法获取该视频的音频（可能是付费、地区限制或需要登录）。',
      errNoAudio: '没有找到可用的音频流。',
      errBiliNetwork: '无法连接 B 站，请检查网络后重试。',
      errNetwork: '无法连接后台服务，请稍后重试。',
      errForbidden: '本地请求被拒绝，请通过 Harness 页面地址打开后重试。',
      errBiliBlocked: 'B 站拒绝了这次请求，请稍后再试。',
      errBiliDownloadFailed: '音频下载失败，请稍后重试。',
      errTrackMissing: '这首歌已不在曲库中。',
      errLibraryUnavailable: '无法访问音乐文件夹。',
      errOpenFailed: '无法打开文件夹。',
      errWriteFailed: '保存文件失败。',
      errEmptyFile: '文件内容为空。',
      errFileTooLarge: '文件太大，无法导入。',
      errPlayback: '这首歌无法播放，文件可能已损坏或格式不受支持。',
      errAutoplay: '浏览器阻止了自动播放，请再点一次播放。',
      errInvalidRequest: '歌曲信息无效，请检查后重试。',
      errUnknown: '操作失败：{detail}',
    }

    const EN = {
      panel: 'Music',
      title: 'Music player',
      subtitle: '{n} tracks · {dir}',
      back: 'Back to conversation',
      importFiles: 'Import music',
      openFolder: 'Open folder',
      refresh: 'Refresh library',
      nowPlaying: 'Now playing',
      theme: 'Theme',
      themeTitle: 'Choose a theme',
      themeHint: 'Changes the music player colors only; the rest of DSH is unchanged.',
      themeDefault: 'Match DSH',
      themeAurora: 'Aurora',
      themeSunset: 'Sunset',
      themeForest: 'Forest',
      themeMidnight: 'Midnight',
      themeVinyl: 'Vinyl',
      themeSakura: 'Sakura Story',
      themeStarlight: 'Starlight Promise',
      themeMecha: 'Mecha Age',
      themeNinja: 'Shadow Ninja',
      themeRemove: 'Remove theme',
      themeRemoveHint: 'Removed themes can be restored below; the theme code is not deleted.',
      themeRestore: 'Restore removed themes',
      deleteTrack: 'Delete track',
      deleteTrackTitle: 'Delete track',
      deleteTrackWarning: 'This also deletes the local audio file and cannot be undone.',
      deleteTrackFile: 'Local file: {file}',
      deleteTrackConfirm: 'Delete',
      deleteTrackCancel: 'Cancel',
      deleting: 'Deleting…',
      deletedInfo: 'Deleted “{title}” and its local file',
      deleteFailed: 'Delete failed. Another program may be using the file.',
      lyricsView: 'Lyrics',
      lyricsOpen: 'Open lyrics',
      lyricsLoading: 'Loading lyrics…',
      lyricsEmpty: 'No lyrics',
      lyricsError: 'Could not load lyrics',
      lyricsRetry: 'Retry',
      lyricsSource: 'Lyrics source: {source}',
      lyricsUnsynced: 'No timeline found; showing text lyrics only',
      lyricsInstrumental: 'Instrumental',
      lyricsClose: 'Close lyrics',
      lyricsNoSource: 'Unknown source',
      lyricsNotFound: 'No synced lyrics found',
      lyricsOffset: 'Lyrics offset: {value}',
      lyricsEarlier: 'Earlier 0.5s',
      lyricsLater: 'Later 0.5s',
      lyricsOffsetReset: 'Reset',
      lyricsOffsetHint: 'Use “Earlier” when lyrics lag; “Later” when they run ahead.',
      lyricsPick: 'Wrong lyrics? Pick another',
      lyricsPickerTitle: 'Choose lyric version',
      lyricsPickerHint: 'Local audio duration: {duration}',
      lyricsSearchPlaceholder: 'Search by song and artist, e.g. My Microphone Pan Will',
      lyricsSearch: 'Search',
      lyricsCandidateAudio: 'Local audio: {duration}',
      lyricsCandidateDuration: 'Candidate duration: {duration}',
      lyricsCandidateDiff: '{diff}s difference',
      lyricsCandidateNear: 'Close duration',
      lyricsCandidateCurrent: 'In use',
      lyricsCandidateSynced: 'Timed',
      lyricsCandidateUnsynced: 'No timeline',
      lyricsCandidateUnknown: 'Timeline unknown',
      lyricsCandidateEmpty: 'No matching lyric versions found. Try another search.',
      lyricsCandidateError: 'Could not search lyrics',
      lyricsCandidateLoading: 'Searching lyrics…',
      lyricsPickerNote: 'Prefer a version with a close duration. If scrolling is slightly off, use Earlier/Later at the bottom of the lyric view.',
      lyricsSwitched: 'Lyric version switched. Play to confirm the timing.',
      lyricsResetAuto: 'Restore automatic match',
      lyricsResetAutoDone: 'Automatic lyric matching restored',
      lyricsResetError: 'Could not restore automatic matching',
      lyricsMatched: 'Matched: {artist} - {title}',
      lyricsManual: 'Manual choice',
      lyricsSelectedUnsynced: 'This version has no timeline; text lyrics are shown.',
      crashTitle: 'The player UI hit an error',
      crashText: 'Try reloading the player. If the problem persists, close this panel and open it again.',
      crashRetry: 'Reload player',
      crashClose: 'Close panel',
      noTrack: 'Pick a track to start',
      noTrackHint: 'Tracks in your music folder appear here',
      play: 'Play',
      pause: 'Pause',
      previous: 'Previous',
      next: 'Next',
      seek: 'Playback position',
      volume: 'Volume',
      mute: 'Mute',
      unmute: 'Unmute',
      modeSequence: 'Sequential',
      modeShuffle: 'Shuffle',
      modeRepeatOne: 'Repeat one',
      playMode: 'Play mode',
      library: 'Library',
      libraryEmpty: 'Your library is empty',
      libraryEmptyHint: 'Choose Import music for local files, or paste a Bilibili link above. MP3, M4A, MP4, and FLAC are supported.',
      loadingLibrary: 'Loading the library…',
      loadErrorTitle: 'Could not load the library',
      retry: 'Retry',
      issuesTitle: 'Needs attention',
      dismiss: 'Dismiss',
      biliTitle: 'Import audio from Bilibili',
      biliPlaceholder: 'Paste a Bilibili video link, for example https://www.bilibili.com/video/BV...',
      biliDownload: 'Extract and download',
      biliDownloading: 'Extracting and downloading…',
      paste: 'Paste',
      biliHint: 'Accepts BV, av, and b23.tv short links. Saves the best AAC audio stream as .m4a. Public, playable videos only.',
      importing: 'Importing {done}/{total}: {name}',
      imported: 'Imported {n} track(s)',
      downloaded: 'Downloaded: {name}',
      importAllFailed: '{n} file(s) could not be imported',
      rightClickHint: 'Right-click a track to edit its song and artist',
      editInfo: 'Edit song info',
      editDialogNote: 'Saving also renames the audio file to the new song title; editing only the artist does not rename it.',
      editTitleLabel: 'Song',
      editArtistLabel: 'Artist',
      editArtistPlaceholder: 'Optional',
      save: 'Save',
      saving: 'Saving…',
      cancel: 'Cancel',
      resetAuto: 'Restore automatic',
      savedInfo: 'Song info updated',
      editTitleRequired: 'The song name cannot be empty.',
      saveFailed: 'Could not save. Try again.',
      trackMeta: '{ext} · {size}',
      errUnsupportedFormat: 'Unsupported file type. Choose MP3, M4A, MP4, or FLAC.',
      errInvalidUrl: 'That is not a valid Bilibili video link.',
      errNotFound: 'The video does not exist or was removed.',
      errNoPermission: 'This video’s audio is not available (paid, region-locked, or sign-in required).',
      errNoAudio: 'No usable audio stream was found.',
      errBiliNetwork: 'Could not reach Bilibili. Check your network and try again.',
      errNetwork: 'Could not reach the background service. Try again later.',
      errForbidden: 'The local request was refused. Open Harness through its page URL and try again.',
      errBiliBlocked: 'Bilibili refused the request. Try again later.',
      errBiliDownloadFailed: 'The audio download failed. Try again later.',
      errTrackMissing: 'That track is no longer in the library.',
      errLibraryUnavailable: 'The music folder is not accessible.',
      errOpenFailed: 'Could not open the folder.',
      errWriteFailed: 'Could not save the file.',
      errEmptyFile: 'The file is empty.',
      errFileTooLarge: 'The file is too large to import.',
      errPlayback: 'This track cannot play. The file may be damaged or unsupported.',
      errAutoplay: 'The browser blocked autoplay. Press play again.',
      errInvalidRequest: 'That song information is invalid. Check it and try again.',
      errUnknown: 'Something went wrong: {detail}',
    }

    const CSS = `
.dsh-music-page {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--music-bg, var(--dsw-alias-bg-base));
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 1.55;
}
.dsh-music-crash {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 240px;
  padding: 24px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
}
.dsh-music-crash-card {
  width: min(480px, 100%);
  padding: 22px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-settings-card-fill);
  box-shadow: var(--dsw-elevation-prominent);
}
.dsh-music-crash-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.dsh-music-crash-text {
  margin: 8px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
}
.dsh-music-crash-detail {
  max-height: 140px;
  margin: 12px 0 0;
  padding: 8px 10px;
  overflow: auto;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dsh-music-crash-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}
.dsh-music-scroll {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
}
.dsh-music-backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}
.dsh-music-backdrop-svg {
  display: block;
  width: 100%;
  height: 100%;
}
.dsh-music-content {
  max-width: 960px;
  margin: 0 auto;
  padding: 28px clamp(24px, 4vw, 48px) 56px;
}
html[data-platform='darwin'] .dsh-music-content {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.dsh-music-head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 24px;
}
.dsh-music-head-text {
  flex: 1;
  min-width: 0;
}
.dsh-music-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-music-title {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
}
.dsh-music-sub {
  margin: 2px 0 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
.dsh-music-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-music-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
  .dsh-music-icon-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
  .dsh-music-track:hover { background: var(--dsw-alias-interactive-bg-hover); }
  .dsh-music-play:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
  .dsh-music-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
  .dsh-music-mode:hover { color: var(--dsw-alias-label-primary); }
}
.dsh-music-btn:focus-visible,
.dsh-music-icon-btn:focus-visible,
.dsh-music-mode:focus-visible,
.dsh-music-track:focus-visible,
.dsh-music-play:focus-visible,
.dsh-music-range:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsh-music-btn:disabled { cursor: not-allowed; opacity: 0.55; }
.dsh-music-btn-primary {
  border-color: transparent;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}
.dsh-music-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dsh-music-icon-btn:disabled { cursor: not-allowed; opacity: 0.4; }
.dsh-music-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  padding: 10px 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-settings-card-fill);
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
}
.dsh-music-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  flex: none;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-state-business-primary);
  border-radius: 50%;
  animation: dsh-music-spin 0.8s linear infinite;
}
@keyframes dsh-music-spin { to { transform: rotate(360deg); } }
.dsh-music-now {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 20px;
  padding: 20px;
  margin-bottom: 18px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-settings-card-fill);
}
.dsh-music-art {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88px;
  height: 88px;
  border-radius: 16px;
  background: var(--music-art, linear-gradient(145deg, #4f83f1 0%, #2b5fd0 100%));
  color: #ffffff;
}
.dsh-music-art-idle { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.dsh-music-now-body { min-width: 0; }
.dsh-music-now-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.dsh-music-now-text { min-width: 0; flex: 1; }
.dsh-music-now-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.dsh-music-now-title {
  margin-top: 2px;
  overflow: hidden;
  font-size: 17px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-now-meta {
  margin-top: 2px;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-modes {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsh-music-mode {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: var(--dsw-radius-xs);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-music-mode-active {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.dsh-music-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}
.dsh-music-time {
  flex: none;
  width: 38px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  text-align: center;
}
.dsh-music-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 16px;
  margin: 0;
  background: transparent;
  cursor: pointer;
}
.dsh-music-range:disabled { cursor: not-allowed; opacity: 0.5; }
.dsh-music-range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 2px;
  background: linear-gradient(to right,
    var(--dsw-alias-state-business-primary) 0 var(--dsh-music-progress, 0%),
    var(--dsw-alias-border-l2) var(--dsh-music-progress, 0%) 100%);
}
.dsh-music-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  margin-top: -4px;
  border: 0;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary);
}
.dsh-music-range::-moz-range-track { height: 4px; border-radius: 2px; background: var(--dsw-alias-border-l2); }
.dsh-music-range::-moz-range-progress { height: 4px; border-radius: 2px; background: var(--dsw-alias-state-business-primary); }
.dsh-music-range::-moz-range-thumb { width: 12px; height: 12px; border: 0; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }
.dsh-music-range:focus-visible { border-radius: 4px; }
.dsh-music-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
}
.dsh-music-transport {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-music-play {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
  cursor: pointer;
}
.dsh-music-play:disabled { cursor: not-allowed; opacity: 0.5; }
.dsh-music-volume {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 138px;
  max-width: 100%;
}
.dsh-music-error {
  margin: 10px 0 0;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
}
.dsh-music-section {
  padding: 18px 20px;
  margin-bottom: 18px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-settings-card-fill);
}
.dsh-music-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.dsh-music-section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}
.dsh-music-section-note {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-bili-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.dsh-music-input {
  flex: 1 1 260px;
  min-width: 0;
  height: 34px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.dsh-music-input::placeholder { color: var(--dsw-alias-label-secondary); }
.dsh-music-input:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 1px;
}
.dsh-music-input:disabled { opacity: 0.6; }
.dsh-music-hint {
  margin: 10px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0 -8px;
  padding: 0;
  list-style: none;
}
.dsh-music-track-item {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-music-track {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-music-track-active {
  background: var(--dsw-alias-interactive-bg-active);
  box-shadow: inset 2px 0 0 var(--dsw-alias-state-business-primary);
}
.dsh-music-track-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.dsh-music-track-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}
.dsh-music-track-name {
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-track-active .dsh-music-track-name { color: var(--dsw-alias-state-business-primary); font-weight: 500; }
.dsh-music-track-file {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-track-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.dsh-music-badge {
  padding: 1px 5px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 4px;
  font-size: 10px;
  letter-spacing: 0.03em;
}
.dsh-music-eq {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  width: 14px;
  height: 12px;
}
.dsh-music-eq-bar {
  width: 3px;
  height: 4px;
  border-radius: 1px;
  background: var(--dsw-alias-state-business-primary);
}
.dsh-music-track-playing .dsh-music-eq-bar { animation: dsh-music-eq 0.9s ease-in-out infinite; }
.dsh-music-track-playing .dsh-music-eq-bar:nth-child(2) { animation-delay: 0.15s; }
.dsh-music-track-playing .dsh-music-eq-bar:nth-child(3) { animation-delay: 0.3s; }
@keyframes dsh-music-eq {
  0%, 100% { height: 4px; }
  50% { height: 12px; }
}
.dsh-music-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 34px 20px;
  border: 1px dashed var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  text-align: center;
}
.dsh-music-empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-bottom: 4px;
  border-radius: 50%;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
}
.dsh-music-empty-title { font-size: 14px; font-weight: 600; }
.dsh-music-empty-hint {
  max-width: 420px;
  margin: 0 0 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-notice {
  position: absolute;
  right: 24px;
  bottom: 24px;
  z-index: 5;
  max-width: min(460px, calc(100% - 48px));
  padding: 10px 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-overlay);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
}
.dsh-music-notice-error { border-color: var(--dsw-alias-state-error-primary); }
.dsh-music-notice-ok { border-color: var(--dsw-alias-state-success-primary); }
.dsh-music-issues {
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 0.5px solid var(--dsw-alias-state-error-primary);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-settings-card-fill);
}
.dsh-music-issues-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.dsh-music-issues-title { font-size: 13px; font-weight: 600; }
.dsh-music-issues-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
  font-size: 12px;
}
.dsh-music-issues-list li {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.dsh-music-issue-title {
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
  overflow-wrap: anywhere;
}
.dsh-music-issue-text {
  min-width: 0;
  overflow-wrap: anywhere;
}
.dsh-music-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
}
.dsh-music-load-error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 16px;
  border: 0.5px solid var(--dsw-alias-state-error-primary);
  border-radius: var(--dsw-radius-md);
  margin-bottom: 12px;
}
.dsh-music-load-title { font-size: 13px; font-weight: 600; }
.dsh-music-load-text {
  margin: 0 0 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  overflow-wrap: anywhere;
}
.dsh-music-menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: 20;
}
.dsh-music-menu {
  position: fixed;
  z-index: 21;
  min-width: 190px;
  padding: 4px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-overlay);
  box-shadow: var(--dsw-elevation-prominent);
}
.dsh-music-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--dsw-radius-xs);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-music-menu-item:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsh-music-menu-item:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsh-music-menu-item-danger { color: var(--dsw-alias-state-error-primary); }
@media (hover: hover) {
  .dsh-music-menu-item-danger:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-state-error-primary);
  }
}
.dsh-music-btn-danger {
  border-color: transparent;
  background: var(--dsw-alias-state-error-primary);
  color: #ffffff;
}
.dsh-music-btn-danger:hover {
  border-color: transparent;
  background: var(--dsw-alias-state-error-primary);
  filter: brightness(1.08);
}
.dsh-music-delete-info {
  margin: 2px 0 4px;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-music-delete-name {
  font-size: 13px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.dsh-music-delete-file {
  margin-top: 3px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  overflow-wrap: anywhere;
}
.dsh-music-dialog-note-danger { color: var(--dsw-alias-state-error-primary); }
.dsh-music-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: var(--dsw-alias-bg-mask-1);
}
.dsh-music-dialog {
  width: min(420px, 100%);
  padding: 20px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
}
.dsh-music-dialog-title {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
}
.dsh-music-dialog-note {
  margin: 0 0 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}
.dsh-music-field > span {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-field .dsh-music-input {
  flex: none;
  width: 100%;
}
.dsh-music-dialog-error {
  margin: 0 0 10px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
}
.dsh-music-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
}
.dsh-music-dialog-buttons {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.dsh-music-now-lyric {
  display: block;
  width: 100%;
  margin: 8px 0 2px;
  padding: 2px 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-state-business-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
}
.dsh-music-now-lyric-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (hover: hover) {
  .dsh-music-now-lyric:hover .dsh-music-now-lyric-text { text-decoration: underline; }
}
.dsh-music-now-lyric:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
  border-radius: var(--dsw-radius-xs);
}
.dsh-music-lyrics-overlay {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow: hidden;
  background: var(--dsw-alias-bg-mask-1);
}
.dsh-music-lyrics-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.72;
}
.dsh-music-lyrics-panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  height: min(78vh, 720px);
  max-height: calc(100dvh - 48px);
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
}
.dsh-music-lyrics-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 22px 14px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-music-lyrics-heading { min-width: 0; }
.dsh-music-lyrics-title {
  overflow: hidden;
  font-size: 16px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-lyrics-sub {
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-lyrics-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 12px 12px 40px;
  scrollbar-gutter: stable;
}
.dsh-music-lyric-line {
  display: block;
  width: 100%;
  padding: 8px 24px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 16px;
  line-height: 1.6;
  text-align: center;
  cursor: pointer;
  opacity: 0.72;
  transition: color 0.15s ease, opacity 0.15s ease;
}
@media (hover: hover) {
  .dsh-music-lyric-line:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
    opacity: 1;
  }
}
.dsh-music-lyric-line:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsh-music-lyric-active {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-state-business-primary);
  font-weight: 600;
  opacity: 1;
}
.dsh-music-lyric-static { cursor: default; }
.dsh-music-lyrics-state {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  text-align: center;
}
.dsh-music-lyrics-state-text {
  max-width: 480px;
  margin: 0;
}
.dsh-music-lyrics-note {
  margin: 16px 24px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: center;
}
.dsh-music-lyrics-tools {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-lyrics-tools-label { margin-right: 2px; }
.dsh-music-lyrics-tool-btn {
  padding: 4px 9px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-music-lyrics-tool-btn:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    border-color: var(--dsw-alias-border-l2);
  }
}
.dsh-music-lyrics-tool-btn:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsh-music-lyrics-head-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}
.dsh-music-lyrics-pick-btn {
  padding: 5px 10px;
  font-size: 12px;
}
.dsh-music-lyrics-picker-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--dsw-alias-bg-mask-1);
}
.dsh-music-lyrics-picker {
  display: flex;
  flex-direction: column;
  width: min(680px, 100%);
  max-height: min(84vh, 760px);
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
}
.dsh-music-lyrics-picker-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dsh-music-lyrics-picker-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.dsh-music-lyrics-picker-sub {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-lyrics-picker-track {
  margin: 3px 0 0;
  font-size: 13px;
  overflow-wrap: anywhere;
}
.dsh-music-lyrics-picker-search {
  display: flex;
  flex: none;
  gap: 8px;
  padding: 12px 20px 6px;
}
.dsh-music-lyrics-picker-search .dsh-music-input {
  flex: 1;
  min-width: 0;
}
.dsh-music-lyrics-picker-note {
  flex: none;
  margin: 0 20px 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-lyrics-picker-error {
  flex: none;
  margin: 0 20px 8px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
}
.dsh-music-lyrics-picker-state {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 180px;
  padding: 28px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  text-align: center;
}
.dsh-music-lyric-candidate-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  padding: 4px 12px 12px;
  overflow: auto;
}
.dsh-music-lyric-candidate {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-music-lyric-candidate:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsh-music-lyric-candidate:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
.dsh-music-lyric-candidate:disabled { cursor: wait; opacity: 0.65; }
.dsh-music-lyric-candidate-active {
  border-color: var(--dsw-alias-state-business-primary);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-state-business-primary);
}
.dsh-music-lyric-candidate-main { min-width: 0; }
.dsh-music-lyric-candidate-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.dsh-music-lyric-candidate-badge {
  flex: none;
  padding: 1px 6px;
  border: 0.5px solid var(--dsw-alias-state-business-primary);
  border-radius: 999px;
  color: var(--dsw-alias-state-business-primary);
  font-size: 10px;
  font-weight: 400;
}
.dsh-music-lyric-candidate-artist {
  margin-top: 3px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  overflow-wrap: anywhere;
}
.dsh-music-lyric-candidate-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}
.dsh-music-lyric-candidate-source { color: var(--dsw-alias-state-business-primary); }
.dsh-music-lyric-candidate-near { color: var(--dsw-alias-state-success-primary); }
.dsh-music-lyric-candidate-far { color: var(--dsw-alias-label-secondary); }
.dsh-music-lyric-candidate-sync.is-missing { color: var(--dsw-alias-state-error-primary); }
.dsh-music-lyrics-picker-foot {
  display: flex;
  flex: none;
  justify-content: flex-end;
  padding: 10px 20px 14px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
}
@media (prefers-reduced-motion: reduce) {
  .dsh-music-spinner { animation: none; }
  .dsh-music-track-playing .dsh-music-eq-bar { animation: none; }
  .dsh-music-lyric-line { transition: none; }
}
@media (pointer: coarse) {
  .dsh-music-input { font-size: 16px; }
}
.dsh-music-theme-overlay {
  position: fixed;
  inset: 0;
  z-index: 45;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--dsw-alias-bg-mask-1);
}
.dsh-music-theme-panel {
  display: flex;
  flex-direction: column;
  width: min(560px, 100%);
  max-height: calc(100dvh - 40px);
  padding: 22px;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
}
.dsh-music-theme-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}
.dsh-music-theme-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.dsh-music-theme-hint {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-theme-grid {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  overflow: auto;
  padding-right: 2px;
}
.dsh-music-theme-card {
  display: flex;
  align-items: stretch;
  min-width: 0;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}
.dsh-music-theme-pick {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 11px 8px 11px 12px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-music-theme-pick:hover { background: var(--dsw-alias-interactive-bg-hover); }
}
.dsh-music-theme-pick:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsh-music-theme-remove {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  padding: 0;
  border: 0;
  border-left: 0.5px solid var(--dsw-alias-border-l1);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  opacity: 0.7;
}
@media (hover: hover) {
  .dsh-music-theme-remove:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-state-error-primary);
    opacity: 1;
  }
}
.dsh-music-theme-remove:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dsh-music-theme-card-active {
  border-color: var(--dsw-alias-state-business-primary);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-state-business-primary);
}
.dsh-music-theme-swatches {
  display: inline-flex;
  flex: none;
}
.dsh-music-theme-swatch {
  width: 14px;
  height: 14px;
  margin-left: -4px;
  border: 1.5px solid var(--dsw-alias-bg-layer-1);
  border-radius: 50%;
  box-shadow: 0 0 0 0.5px var(--dsw-alias-border-l2);
}
.dsh-music-theme-swatch:first-child { margin-left: 0; }
.dsh-music-theme-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-music-theme-pick > svg {
  flex: none;
  margin-left: auto;
  color: var(--dsw-alias-state-business-primary);
}
.dsh-music-theme-foot {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-music-theme-foot-text { min-width: 0; }
.dsh-music-theme-foot .dsh-music-btn { flex: none; }

.dsh-music-page[data-music-theme='aurora'] {
  --music-bg:
    radial-gradient(900px 520px at 12% -8%, rgba(103, 232, 249, 0.20), transparent 62%),
    radial-gradient(760px 480px at 100% 0%, rgba(139, 92, 246, 0.22), transparent 58%),
    linear-gradient(155deg, #070b1c 0%, #0b1230 46%, #111b3d 100%);
  --music-art: linear-gradient(145deg, #67e8f9 0%, #6366f1 100%);
  --dsw-alias-bg-base: #0a1026;
  --dsw-alias-bg-layer-1: #111a38;
  --dsw-alias-bg-layer-2: #182348;
  --dsw-alias-settings-card-fill: rgba(17, 26, 56, 0.86);
  --dsw-alias-settings-card-stroke: rgba(125, 211, 252, 0.22);
  --dsw-alias-border-l1: rgba(148, 183, 230, 0.14);
  --dsw-alias-border-l2: rgba(148, 183, 230, 0.26);
  --dsw-alias-border-l3: rgba(148, 183, 230, 0.34);
  --dsw-alias-border-l4: rgba(148, 183, 230, 0.22);
  --dsw-alias-label-primary: #edf5ff;
  --dsw-alias-label-secondary: #a8bbdf;
  --dsw-alias-interactive-bg-hover: rgba(103, 232, 249, 0.08);
  --dsw-alias-interactive-bg-active: rgba(103, 232, 249, 0.14);
  --dsw-alias-state-business-primary: #67e8f9;
  --dsw-alias-button-primary-fill: #67e8f9;
  --dsw-alias-button-primary-hover: #a5f3fc;
  --dsw-alias-label-primary-foreground: #04121a;
  --dsw-alias-bg-overlay: #111a38;
  --dsw-alias-bg-mask-1: rgba(2, 6, 18, 0.7);
  --dsw-alias-state-error-primary: #fb7185;
  --dsw-alias-state-success-primary: #34d399;
  --dsw-elevation-prominent: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.dsh-music-page[data-music-theme='sunset'] {
  --music-bg:
    radial-gradient(900px 520px at 8% -10%, rgba(255, 176, 128, 0.45), transparent 62%),
    radial-gradient(760px 480px at 100% 0%, rgba(255, 214, 170, 0.55), transparent 55%),
    linear-gradient(160deg, #fff8f1 0%, #ffefe2 52%, #ffe4d2 100%);
  --music-art: linear-gradient(145deg, #ffb07a 0%, #e05d3c 100%);
  --dsw-alias-bg-base: #fff8f1;
  --dsw-alias-bg-layer-1: #fffdfa;
  --dsw-alias-bg-layer-2: #fff3e8;
  --dsw-alias-settings-card-fill: rgba(255, 250, 244, 0.9);
  --dsw-alias-settings-card-stroke: rgba(180, 90, 60, 0.18);
  --dsw-alias-border-l1: rgba(120, 70, 50, 0.10);
  --dsw-alias-border-l2: rgba(120, 70, 50, 0.20);
  --dsw-alias-border-l3: rgba(120, 70, 50, 0.28);
  --dsw-alias-border-l4: rgba(120, 70, 50, 0.20);
  --dsw-alias-label-primary: #3b241c;
  --dsw-alias-label-secondary: #8a6254;
  --dsw-alias-interactive-bg-hover: rgba(224, 93, 60, 0.08);
  --dsw-alias-interactive-bg-active: rgba(224, 93, 60, 0.14);
  --dsw-alias-state-business-primary: #c2410c;
  --dsw-alias-button-primary-fill: #c2410c;
  --dsw-alias-button-primary-hover: #9a3412;
  --dsw-alias-label-primary-foreground: #ffffff;
  --dsw-alias-bg-overlay: #fffaf6;
  --dsw-alias-bg-mask-1: rgba(70, 30, 20, 0.32);
  --dsw-alias-state-error-primary: #b91c1c;
  --dsw-alias-state-success-primary: #15803d;
  --dsw-elevation-prominent: 0 24px 60px rgba(120, 60, 30, 0.18);
}
.dsh-music-page[data-music-theme='forest'] {
  --music-bg:
    radial-gradient(900px 520px at 10% -8%, rgba(52, 211, 153, 0.20), transparent 62%),
    radial-gradient(720px 460px at 100% 0%, rgba(45, 212, 191, 0.14), transparent 58%),
    linear-gradient(155deg, #06120e 0%, #0a1d16 48%, #0f2a20 100%);
  --music-art: linear-gradient(145deg, #6ee7b7 0%, #0f766e 100%);
  --dsw-alias-bg-base: #081712;
  --dsw-alias-bg-layer-1: #0f251d;
  --dsw-alias-bg-layer-2: #153327;
  --dsw-alias-settings-card-fill: rgba(15, 37, 29, 0.86);
  --dsw-alias-settings-card-stroke: rgba(110, 231, 183, 0.20);
  --dsw-alias-border-l1: rgba(167, 243, 208, 0.13);
  --dsw-alias-border-l2: rgba(167, 243, 208, 0.24);
  --dsw-alias-border-l3: rgba(167, 243, 208, 0.32);
  --dsw-alias-border-l4: rgba(167, 243, 208, 0.20);
  --dsw-alias-label-primary: #e9fff6;
  --dsw-alias-label-secondary: #9bcdb9;
  --dsw-alias-interactive-bg-hover: rgba(110, 231, 183, 0.08);
  --dsw-alias-interactive-bg-active: rgba(110, 231, 183, 0.14);
  --dsw-alias-state-business-primary: #6ee7b7;
  --dsw-alias-button-primary-fill: #34d399;
  --dsw-alias-button-primary-hover: #6ee7b7;
  --dsw-alias-label-primary-foreground: #04140d;
  --dsw-alias-bg-overlay: #0f251d;
  --dsw-alias-bg-mask-1: rgba(1, 10, 7, 0.70);
  --dsw-alias-state-error-primary: #fb7185;
  --dsw-alias-state-success-primary: #4ade80;
  --dsw-elevation-prominent: 0 24px 60px rgba(0, 0, 0, 0.5);
}
.dsh-music-page[data-music-theme='midnight'] {
  --music-bg:
    radial-gradient(900px 520px at 12% -8%, rgba(96, 165, 250, 0.20), transparent 62%),
    radial-gradient(720px 460px at 100% 0%, rgba(45, 212, 191, 0.10), transparent 58%),
    linear-gradient(155deg, #040814 0%, #071226 48%, #0b1b36 100%);
  --music-art: linear-gradient(145deg, #93c5fd 0%, #2563eb 100%);
  --dsw-alias-bg-base: #050b18;
  --dsw-alias-bg-layer-1: #0a1428;
  --dsw-alias-bg-layer-2: #111f3a;
  --dsw-alias-settings-card-fill: rgba(10, 20, 40, 0.88);
  --dsw-alias-settings-card-stroke: rgba(96, 165, 250, 0.22);
  --dsw-alias-border-l1: rgba(147, 197, 253, 0.13);
  --dsw-alias-border-l2: rgba(147, 197, 253, 0.24);
  --dsw-alias-border-l3: rgba(147, 197, 253, 0.32);
  --dsw-alias-border-l4: rgba(147, 197, 253, 0.20);
  --dsw-alias-label-primary: #e8f1ff;
  --dsw-alias-label-secondary: #93a7c9;
  --dsw-alias-interactive-bg-hover: rgba(96, 165, 250, 0.08);
  --dsw-alias-interactive-bg-active: rgba(96, 165, 250, 0.14);
  --dsw-alias-state-business-primary: #60a5fa;
  --dsw-alias-button-primary-fill: #2563eb;
  --dsw-alias-button-primary-hover: #3b82f6;
  --dsw-alias-label-primary-foreground: #ffffff;
  --dsw-alias-bg-overlay: #0a1428;
  --dsw-alias-bg-mask-1: rgba(1, 5, 14, 0.72);
  --dsw-alias-state-error-primary: #fb7185;
  --dsw-alias-state-success-primary: #34d399;
  --dsw-elevation-prominent: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.dsh-music-page[data-music-theme='vinyl'] {
  --music-bg:
    radial-gradient(900px 520px at 15% -10%, rgba(245, 197, 94, 0.16), transparent 62%),
    radial-gradient(720px 460px at 100% 100%, rgba(120, 74, 30, 0.18), transparent 58%),
    linear-gradient(155deg, #0b0a09 0%, #12100d 55%, #19150f 100%);
  --music-art: linear-gradient(145deg, #f5c55e 0%, #8b5e2a 100%);
  --dsw-alias-bg-base: #0d0b09;
  --dsw-alias-bg-layer-1: #171310;
  --dsw-alias-bg-layer-2: #221b14;
  --dsw-alias-settings-card-fill: rgba(23, 19, 16, 0.9);
  --dsw-alias-settings-card-stroke: rgba(245, 197, 94, 0.22);
  --dsw-alias-border-l1: rgba(245, 197, 94, 0.12);
  --dsw-alias-border-l2: rgba(245, 197, 94, 0.22);
  --dsw-alias-border-l3: rgba(245, 197, 94, 0.30);
  --dsw-alias-border-l4: rgba(245, 197, 94, 0.20);
  --dsw-alias-label-primary: #f8efe0;
  --dsw-alias-label-secondary: #c9b79a;
  --dsw-alias-interactive-bg-hover: rgba(245, 197, 94, 0.08);
  --dsw-alias-interactive-bg-active: rgba(245, 197, 94, 0.14);
  --dsw-alias-state-business-primary: #f5c55e;
  --dsw-alias-button-primary-fill: #f5c55e;
  --dsw-alias-button-primary-hover: #ffd98a;
  --dsw-alias-label-primary-foreground: #1a1206;
  --dsw-alias-bg-overlay: #171310;
  --dsw-alias-bg-mask-1: rgba(0, 0, 0, 0.72);
  --dsw-alias-state-error-primary: #fb7185;
  --dsw-alias-state-success-primary: #86efac;
  --dsw-elevation-prominent: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.dsh-music-page[data-music-theme='sakura'] {
  --music-bg:
    radial-gradient(900px 520px at 8% -8%, rgba(251, 207, 232, 0.58), transparent 62%),
    radial-gradient(760px 480px at 100% 0%, rgba(254, 205, 211, 0.50), transparent 58%),
    linear-gradient(160deg, #fff8fa 0%, #fff0f5 52%, #ffe6ef 100%);
  --music-art: linear-gradient(145deg, #fb7185 0%, #e11d48 100%);
  --dsw-alias-bg-base: #fff8fa;
  --dsw-alias-bg-layer-1: #fffdfd;
  --dsw-alias-bg-layer-2: #fff0f5;
  --dsw-alias-settings-card-fill: rgba(255, 253, 253, 0.9);
  --dsw-alias-settings-card-stroke: rgba(190, 24, 93, 0.16);
  --dsw-alias-border-l1: rgba(136, 19, 55, 0.10);
  --dsw-alias-border-l2: rgba(136, 19, 55, 0.20);
  --dsw-alias-border-l3: rgba(136, 19, 55, 0.28);
  --dsw-alias-border-l4: rgba(136, 19, 55, 0.20);
  --dsw-alias-label-primary: #3f1d2b;
  --dsw-alias-label-secondary: #8b5a6b;
  --dsw-alias-interactive-bg-hover: rgba(225, 29, 72, 0.08);
  --dsw-alias-interactive-bg-active: rgba(225, 29, 72, 0.14);
  --dsw-alias-state-business-primary: #be123c;
  --dsw-alias-button-primary-fill: #be123c;
  --dsw-alias-button-primary-hover: #9f1239;
  --dsw-alias-label-primary-foreground: #ffffff;
  --dsw-alias-bg-overlay: #fffafc;
  --dsw-alias-bg-mask-1: rgba(80, 20, 40, 0.30);
  --dsw-alias-state-error-primary: #b91c1c;
  --dsw-alias-state-success-primary: #15803d;
  --dsw-elevation-prominent: 0 24px 60px rgba(120, 30, 60, 0.18);
}
.dsh-music-page[data-music-theme='starlight'] {
  --music-bg:
    radial-gradient(900px 520px at 12% -10%, rgba(167, 139, 250, 0.24), transparent 62%),
    radial-gradient(760px 480px at 100% 0%, rgba(251, 191, 36, 0.12), transparent 58%),
    linear-gradient(155deg, #08071a 0%, #0f0c2b 48%, #17113a 100%);
  --music-art: linear-gradient(145deg, #fbbf24 0%, #a78bfa 100%);
  --dsw-alias-bg-base: #0a0820;
  --dsw-alias-bg-layer-1: #14112e;
  --dsw-alias-bg-layer-2: #1d1940;
  --dsw-alias-settings-card-fill: rgba(20, 17, 46, 0.88);
  --dsw-alias-settings-card-stroke: rgba(196, 181, 253, 0.22);
  --dsw-alias-border-l1: rgba(196, 181, 253, 0.13);
  --dsw-alias-border-l2: rgba(196, 181, 253, 0.24);
  --dsw-alias-border-l3: rgba(196, 181, 253, 0.32);
  --dsw-alias-border-l4: rgba(196, 181, 253, 0.20);
  --dsw-alias-label-primary: #f5f0ff;
  --dsw-alias-label-secondary: #b4a8d9;
  --dsw-alias-interactive-bg-hover: rgba(196, 181, 253, 0.09);
  --dsw-alias-interactive-bg-active: rgba(196, 181, 253, 0.15);
  --dsw-alias-state-business-primary: #fbbf24;
  --dsw-alias-button-primary-fill: #fbbf24;
  --dsw-alias-button-primary-hover: #fcd34d;
  --dsw-alias-label-primary-foreground: #1a122e;
  --dsw-alias-bg-overlay: #14112e;
  --dsw-alias-bg-mask-1: rgba(3, 2, 12, 0.72);
  --dsw-alias-state-error-primary: #fb7185;
  --dsw-alias-state-success-primary: #34d399;
  --dsw-elevation-prominent: 0 24px 60px rgba(0, 0, 0, 0.55);
}
.dsh-music-page[data-music-theme='mecha'] {
  --music-bg:
    radial-gradient(900px 520px at 8% -8%, rgba(34, 211, 238, 0.16), transparent 62%),
    radial-gradient(760px 480px at 100% 0%, rgba(249, 115, 22, 0.13), transparent 58%),
    linear-gradient(155deg, #05090e 0%, #08121a 48%, #0c1c27 100%);
  --music-art: linear-gradient(145deg, #22d3ee 0%, #f97316 100%);
  --dsw-alias-bg-base: #070d13;
  --dsw-alias-bg-layer-1: #0c141c;
  --dsw-alias-bg-layer-2: #12202c;
  --dsw-alias-settings-card-fill: rgba(12, 20, 28, 0.9);
  --dsw-alias-settings-card-stroke: rgba(34, 211, 238, 0.22);
  --dsw-alias-border-l1: rgba(34, 211, 238, 0.12);
  --dsw-alias-border-l2: rgba(34, 211, 238, 0.22);
  --dsw-alias-border-l3: rgba(34, 211, 238, 0.30);
  --dsw-alias-border-l4: rgba(34, 211, 238, 0.20);
  --dsw-alias-label-primary: #e6fbff;
  --dsw-alias-label-secondary: #8fb8c4;
  --dsw-alias-interactive-bg-hover: rgba(34, 211, 238, 0.08);
  --dsw-alias-interactive-bg-active: rgba(34, 211, 238, 0.14);
  --dsw-alias-state-business-primary: #22d3ee;
  --dsw-alias-button-primary-fill: #06b6d4;
  --dsw-alias-button-primary-hover: #22d3ee;
  --dsw-alias-label-primary-foreground: #041015;
  --dsw-alias-bg-overlay: #0c141c;
  --dsw-alias-bg-mask-1: rgba(0, 5, 10, 0.75);
  --dsw-alias-state-error-primary: #fb7185;
  --dsw-alias-state-success-primary: #34d399;
  --dsw-elevation-prominent: 0 24px 60px rgba(0, 0, 0, 0.58);
}
.dsh-music-page[data-music-theme='ninja'] {
  --music-bg:
    radial-gradient(900px 520px at 10% -8%, rgba(249, 115, 22, 0.15), transparent 62%),
    radial-gradient(720px 460px at 100% 100%, rgba(239, 68, 68, 0.12), transparent 58%),
    linear-gradient(155deg, #070f0b 0%, #0b1711 52%, #102019 100%);
  --music-art: linear-gradient(145deg, #f97316 0%, #dc2626 100%);
  --dsw-alias-bg-base: #08120d;
  --dsw-alias-bg-layer-1: #0f1b15;
  --dsw-alias-bg-layer-2: #16271e;
  --dsw-alias-settings-card-fill: rgba(15, 27, 21, 0.9);
  --dsw-alias-settings-card-stroke: rgba(249, 115, 22, 0.22);
  --dsw-alias-border-l1: rgba(249, 115, 22, 0.12);
  --dsw-alias-border-l2: rgba(249, 115, 22, 0.22);
  --dsw-alias-border-l3: rgba(249, 115, 22, 0.30);
  --dsw-alias-border-l4: rgba(249, 115, 22, 0.20);
  --dsw-alias-label-primary: #f4ffe9;
  --dsw-alias-label-secondary: #a8c4b3;
  --dsw-alias-interactive-bg-hover: rgba(249, 115, 22, 0.08);
  --dsw-alias-interactive-bg-active: rgba(249, 115, 22, 0.14);
  --dsw-alias-state-business-primary: #f97316;
  --dsw-alias-button-primary-fill: #f97316;
  --dsw-alias-button-primary-hover: #fb923c;
  --dsw-alias-label-primary-foreground: #1a0d05;
  --dsw-alias-bg-overlay: #0f1b15;
  --dsw-alias-bg-mask-1: rgba(1, 7, 4, 0.74);
  --dsw-alias-state-error-primary: #fb7185;
  --dsw-alias-state-success-primary: #4ade80;
  --dsw-elevation-prominent: 0 24px 60px rgba(0, 0, 0, 0.56);
}
@media (max-width: 720px) {
  .dsh-music-now { grid-template-columns: 1fr; }
  .dsh-music-art { width: 64px; height: 64px; border-radius: 12px; }
  .dsh-music-now-top { flex-direction: column; }
  .dsh-music-volume { width: 120px; }
  .dsh-music-actions { justify-content: flex-start; }
  .dsh-music-head { flex-wrap: wrap; }
  .dsh-music-lyrics-overlay { padding: 12px; }
  .dsh-music-lyrics-panel { height: min(85vh, 720px); max-height: calc(100dvh - 24px); }
  .dsh-music-lyrics-head { padding: 16px 16px 12px; }
  .dsh-music-lyric-line { padding: 7px 16px; font-size: 15px; }
  .dsh-music-lyrics-tools { padding: 8px 10px; }
  .dsh-music-lyrics-picker-overlay { padding: 12px; }
  .dsh-music-lyrics-picker { max-height: calc(100dvh - 24px); }
  .dsh-music-lyrics-picker-head { padding: 14px 14px 8px; }
  .dsh-music-lyrics-picker-search { padding: 10px 14px 6px; }
  .dsh-music-lyrics-picker-note,
  .dsh-music-lyrics-picker-error { margin-left: 14px; margin-right: 14px; }
  .dsh-music-theme-overlay { padding: 12px; }
  .dsh-music-theme-panel { padding: 16px; }
  .dsh-music-theme-grid { grid-template-columns: 1fr; }
  .dsh-music-theme-foot { flex-direction: column; align-items: flex-start; }
}
`

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value))
    }

    function formatTime(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
      const total = Math.floor(seconds)
      const minutes = Math.floor(total / 60)
      const rest = total % 60
      return `${minutes}:${rest < 10 ? '0' : ''}${rest}`
    }

    function formatSize(bytes) {
      if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB'
      if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    /** Display label: song title plus artist when the host derived one. */
    function trackTitle(track) {
      if (!track) return ''
      const base = typeof track.title === 'string' && track.title.trim() !== '' ? track.title : (track.name || '')
      const artist = typeof track.artist === 'string' ? track.artist.trim() : ''
      return artist === '' ? base : `${base} · ${artist}`
    }

    /** Index of the last timed line at or before `time`, or -1. */
    function activeLyricIndex(lines, time) {
      if (!Array.isArray(lines) || lines.length === 0) return -1
      let low = 0
      let high = lines.length - 1
      let answer = -1
      while (low <= high) {
        const middle = (low + high) >> 1
        if (lines[middle].time <= time + 0.05) {
          answer = middle
          low = middle + 1
        } else {
          high = middle - 1
        }
      }
      return answer
    }

    /* ------------------------------------------------------------------ */
    /* Icons                                                              */
    /* ------------------------------------------------------------------ */

    const SVG_BASE = {
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      focusable: 'false',
      'aria-hidden': 'true',
    }

    function svg(size, props, ...children) {
      return h('svg', { ...SVG_BASE, width: size, height: size, ...props }, ...children)
    }

    function IconPlay({ size = 16 }) {
      return svg(size, { fill: 'currentColor', stroke: 'none' }, h('path', { d: 'M8 5.4v13.2L18.4 12z' }))
    }

    function IconPause({ size = 16 }) {
      return svg(size, { fill: 'currentColor', stroke: 'none' },
        h('rect', { x: 7, y: 5.5, width: 3.6, height: 13, rx: 1 }),
        h('rect', { x: 13.4, y: 5.5, width: 3.6, height: 13, rx: 1 }))
    }

    function IconPrevious({ size = 16 }) {
      return svg(size, { fill: 'currentColor', stroke: 'none' },
        h('path', { d: 'M7 5.6h2.4v12.8H7z' }),
        h('path', { d: 'M18.4 6.2v11.6L10 12z' }))
    }

    function IconNext({ size = 16 }) {
      return svg(size, { fill: 'currentColor', stroke: 'none' },
        h('path', { d: 'M14.6 5.6H17v12.8h-2.4z' }),
        h('path', { d: 'M5.6 6.2v11.6L14 12z' }))
    }

    function IconList({ size = 14 }) {
      return svg(size, {},
        h('path', { d: 'M4 6.5h12M4 11.5h12M4 16.5h8' }),
        h('path', { d: 'M16.6 13.6v6.4l5.2-3.2z', fill: 'currentColor', stroke: 'none' }))
    }

    function IconShuffle({ size = 14 }) {
      return svg(size, {},
        h('path', { d: 'M4 7h3.2c1.4 0 2.6.7 3.4 1.9l2.8 4.2c.8 1.2 2 1.9 3.4 1.9H20' }),
        h('path', { d: 'M4 17h3.2c1.4 0 2.6-.7 3.4-1.9M13.4 8.9c.8-1.2 2-1.9 3.4-1.9H20' }),
        h('path', { d: 'M17.6 4.6 20 7l-2.4 2.4M17.6 12.6 20 15l-2.4 2.4' }))
    }

    function IconRepeatOne({ size = 14 }) {
      return svg(size, {},
        h('path', { d: 'M6 8.5h11a2 2 0 0 1 2 2v1.2M18 15.5H7a2 2 0 0 1-2-2v-1.2' }),
        h('path', { d: 'M15.8 6.3 18.2 8.5l-2.4 2.2M8.2 17.7 5.8 15.5l2.4-2.2' }),
        h('path', { d: 'M11.6 10.6l1.4-.8v4.4', strokeWidth: 1.5 }))
    }

    function IconVolume({ size = 16, muted = false }) {
      return svg(size, {},
        h('path', { d: 'M4.5 9.5h3L11.5 6v12L7.5 14.5h-3z' }),
        muted
          ? h('path', { d: 'M15 9.5l5 5M20 9.5l-5 5' })
          : h('path', { d: 'M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.2 7.2 0 0 1 0 10.4' }))
    }

    function IconFolder({ size = 15 }) {
      return svg(size, {},
        h('path', { d: 'M3.5 7.2a1.7 1.7 0 0 1 1.7-1.7h4l1.8 2h7.8a1.7 1.7 0 0 1 1.7 1.7v7.6a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7z' }))
    }

    function IconUpload({ size = 15 }) {
      return svg(size, {},
        h('path', { d: 'M12 15.5V4.5M8.4 8.1 12 4.5l3.6 3.6' }),
        h('path', { d: 'M4.5 15v3.2a1.3 1.3 0 0 0 1.3 1.3h12.4a1.3 1.3 0 0 0 1.3-1.3V15' }))
    }

    function IconDownload({ size = 15 }) {
      return svg(size, {},
        h('path', { d: 'M12 4.5v11M8.4 11.9 12 15.5l3.6-3.6' }),
        h('path', { d: 'M4.5 15v3.2a1.3 1.3 0 0 0 1.3 1.3h12.4a1.3 1.3 0 0 0 1.3-1.3V15' }))
    }

    function IconRefresh({ size = 15 }) {
      return svg(size, {},
        h('path', { d: 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3' }),
        h('path', { d: 'M19.8 4.6v4.2h-4.2' }))
    }

    function IconBack({ size = 16 }) {
      return svg(size, {}, h('path', { d: 'M14.5 5.5 8 12l6.5 6.5' }))
    }

    function IconClipboard({ size = 15 }) {
      return svg(size, {},
        h('rect', { x: 7.5, y: 5, width: 9, height: 3, rx: 1 }),
        h('path', { d: 'M9 6.5H6.8A1.8 1.8 0 0 0 5 8.3v10.4a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8V8.3a1.8 1.8 0 0 0-1.8-1.8H15' }))
    }

    function IconClose({ size = 14 }) {
      return svg(size, {}, h('path', { d: 'M6 6l12 12M18 6 6 18' }))
    }

    function IconPencil({ size = 15 }) {
      return svg(size, {},
        h('path', { d: 'M4.5 19.5l4.2-.9 9.4-9.4a1.8 1.8 0 0 0 0-2.5l-1.3-1.3a1.8 1.8 0 0 0-2.5 0l-9.4 9.4z' }),
        h('path', { d: 'M14.8 6.6l2.6 2.6' }))
    }

    function IconPalette({ size = 15 }) {
      return svg(size, {},
        h('path', { d: 'M12 3.2a8.8 8.8 0 1 0 0 17.6h1.2a1.9 1.9 0 0 0 1.5-3.1 1.9 1.9 0 0 1 1.5-3.1h2.2a2.4 2.4 0 0 0 2.4-2.4A8.8 8.8 0 0 0 12 3.2z' }),
        h('circle', { cx: 7.7, cy: 11.2, r: 1.1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 9.8, cy: 7.4, r: 1.1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 14.2, cy: 7.4, r: 1.1, fill: 'currentColor', stroke: 'none' }))
    }

    function IconCheck({ size = 16 }) {
      return svg(size, {}, h('path', { d: 'M5 12.5l4.3 4.2L19 7' }))
    }

    function IconTrash({ size = 15 }) {
      return svg(size, {},
        h('path', { d: 'M4 7h16' }),
        h('path', { d: 'M9 7V4.5h6V7' }),
        h('path', { d: 'M6.5 7l1 12.5h9l1-12.5' }),
        h('path', { d: 'M10 10.5v5.5M14 10.5v5.5' }))
    }

    function IconMusic({ size = 20 }) {
      return svg(size, {},
        h('path', { d: 'M9.5 17.2V6.4l8-1.6v10.4' }),
        h('ellipse', { cx: 7, cy: 17.4, rx: 2.6, ry: 2.1 }),
        h('ellipse', { cx: 15, cy: 15.6, rx: 2.6, ry: 2.1 }))
    }

    /**
     * Whether a translation key exists in the active dictionary.
     * @param {string} key - dictionary key.
     * @returns {boolean} true when the bound translator returned something other than the key.
     */
    function hasText(tr, key) {
      return tr(key) !== key
    }

    function errorText(tr, error) {
      const code = error && typeof error.code === 'string' ? error.code : null
      const byCode = {
        unsupported_format: 'errUnsupportedFormat',
        invalid_url: 'errInvalidUrl',
        not_found: 'errNotFound',
        no_permission: 'errNoPermission',
        no_audio: 'errNoAudio',
        bili_network: 'errBiliNetwork',
        network: 'errNetwork',
        forbidden: 'errForbidden',
        invalid_request: 'errInvalidRequest',
        bili_blocked: 'errBiliBlocked',
        bili_download_failed: 'errBiliDownloadFailed',
        body_too_large: 'errFileTooLarge',
        file_too_large: 'errFileTooLarge',
        track_missing: 'errTrackMissing',
        delete_failed: 'deleteFailed',
        no_lyrics: 'lyricsNotFound',
        library_unavailable: 'errLibraryUnavailable',
        open_failed: 'errOpenFailed',
        write_failed: 'errWriteFailed',
        empty_file: 'errEmptyFile',
        playback: 'errPlayback',
        autoplay: 'errAutoplay',
      }
      if (code && byCode[code] && hasText(tr, byCode[code])) return tr(byCode[code])
      const detail = (error && (error.detail || error.message)) || (code ?? '')
      return tr('errUnknown', { detail: String(detail) })
    }

    const STREAM_PREFIX = `${API}/stream/`

    /**
     * Playback singleton: owns the audio element and library state so music
     * keeps playing while the panel is closed or the conversation is shown.
     * @param {(key: string, params?: object) => string} tr - bound translator.
     */
    function createPlayer(tr) {
      const audio = new Audio()
      const listeners = new Set()
      const lifecycle = new AbortController()
      let noticeTimer = null
      let disposed = false
      let lastVolume = 0.8
      let refreshSeq = 0
      let sourceSeq = 0
      let sourceAbort = null
      let pendingSource = null
      let objectUrl = null
      let loadedId = null
      const lyricsCache = new Map()
      let lyricsSeq = 0
      let lyricsLoadingId = null

      let saved = {}
      try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {}
      } catch {
        saved = {}
      }
      const savedVolume = typeof saved.volume === 'number' && Number.isFinite(saved.volume) ? clamp(saved.volume, 0, 1) : 0.8
      const savedHiddenThemes = Array.isArray(saved.hiddenThemes)
        ? [...new Set(saved.hiddenThemes.filter(id => typeof id === 'string' && THEME_IDS.has(id)))]
        : []
      const hiddenThemes = savedHiddenThemes.length >= THEME_OPTIONS.length ? [] : savedHiddenThemes
      const availableThemes = THEME_OPTIONS.filter(theme => !hiddenThemes.includes(theme.id))
      const initialTheme = typeof saved.theme === 'string' && availableThemes.some(theme => theme.id === saved.theme)
        ? saved.theme
        : (availableThemes[0]?.id ?? 'aurora')

      let state = {
        loadState: 'loading',
        loadError: null,
        tracks: [],
        libraryDir: '',
        currentId: typeof saved.currentId === 'string' ? saved.currentId : null,
        mode: saved.mode === 'shuffle' || saved.mode === 'repeat-one' ? saved.mode : 'sequence',
        theme: initialTheme,
        hiddenThemes,
        playing: false,
        currentTime: 0,
        duration: 0,
        volume: savedVolume,
        busy: null,
        notice: null,
        issues: [],
        status: 'idle',
        error: null,
        lyrics: null,
        lyricsStatus: 'idle',
        lyricsError: null,
      }
      if (savedVolume > 0) lastVolume = savedVolume

      audio.preload = 'metadata'
      audio.volume = savedVolume

      function getSnapshot() {
        return state
      }

      function subscribe(listener) {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      }

      function set(patch) {
        if (disposed) return
        state = { ...state, ...patch }
        for (const listener of [...listeners]) {
          try {
            listener()
          } catch (error) {
            console.error(error)
          }
        }
      }

      function save() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({
            currentId: state.currentId,
            mode: state.mode,
            theme: state.theme,
            hiddenThemes: state.hiddenThemes,
            volume: state.volume,
          }))
        } catch {
          /* Storage may be unavailable; playback still works. */
        }
      }

      function notify(kind, text) {
        if (disposed) return
        if (noticeTimer !== null) clearTimeout(noticeTimer)
        set({ notice: { kind, text } })
        noticeTimer = setTimeout(() => {
          noticeTimer = null
          if (!disposed) set({ notice: null })
        }, 5000)
      }

      function addIssues(entries) {
        if (entries.length === 0) return
        set({ issues: [...state.issues, ...entries].slice(-6) })
      }

      function clearIssues() {
        set({ issues: [] })
      }

      function streamUrl(id) {
        return `${STREAM_PREFIX}${encodeURIComponent(id)}`
      }

      /** Version the full-file fetch so a repaired/replaced file is not cached. */
      function sourceUrl(id) {
        const track = state.tracks.find(candidate => candidate.id === id)
        const version = track && Number.isFinite(track.mtimeMs) ? Math.round(track.mtimeMs) : 0
        return `${streamUrl(id)}?v=${version}`
      }

      function timeoutSignal(ms) {
        try {
          if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
            if (typeof AbortSignal.any === 'function') return AbortSignal.any([lifecycle.signal, AbortSignal.timeout(ms)])
            return AbortSignal.timeout(ms)
          }
        } catch {
          /* Older browsers fall back to the plugin lifetime signal. */
        }
        return lifecycle.signal
      }

      async function request(path, init = {}, timeoutMs = 15000) {
        let response
        try {
          response = await fetch(`${API}${path}`, { credentials: 'same-origin', ...init, signal: timeoutSignal(timeoutMs) })
        } catch (error) {
          throw { code: 'network', detail: error instanceof Error ? error.message : String(error) }
        }
        let data = null
        try {
          data = await response.json()
        } catch {
          data = null
        }
        if (!response.ok || (data && typeof data.error === 'string')) {
          throw {
            code: data && typeof data.error === 'string' ? data.error : 'unknown',
            detail: data && typeof data.detail === 'string' ? data.detail : `HTTP ${response.status}`,
          }
        }
        if (data === null || typeof data !== 'object') throw { code: 'network', detail: 'Unexpected response' }
        return data
      }

      /**
       * Load one track as a whole Blob instead of streaming HTTP ranges.
       * Local files are a few megabytes, and a Blob is always natively
       * seekable — this avoids fragmented-MP4/range/cache seek quirks.
       */
      function setSource(id) {
        if (disposed) return Promise.resolve()
        const track = state.tracks.find(candidate => candidate.id === id)
        const knownDuration = track && Number.isFinite(track.durationSec) && track.durationSec > 0 ? track.durationSec : 0
        const token = ++sourceSeq
        loadedId = null
        if (sourceAbort !== null) sourceAbort.abort()
        const controller = new AbortController()
        sourceAbort = controller
        try {
          audio.pause()
          audio.removeAttribute('src')
          audio.load()
        } catch {
          /* Element already detached. */
        }
        if (objectUrl !== null) {
          URL.revokeObjectURL(objectUrl)
          objectUrl = null
        }
        set({ playing: false, currentTime: 0, duration: knownDuration, status: 'loading', error: null })
        const promise = (async () => {
          try {
            const response = await fetch(sourceUrl(id), {
              credentials: 'same-origin',
              cache: 'no-store',
              signal: controller.signal,
            })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const blob = await response.blob()
            if (disposed || token !== sourceSeq) return
            const nextUrl = URL.createObjectURL(blob)
            objectUrl = nextUrl
            audio.src = nextUrl
            audio.load()
            loadedId = id
            set({ duration: knownDuration, status: 'loading' })
          } catch (error) {
            if (disposed || token !== sourceSeq || (error && error.name === 'AbortError')) return
            set({ playing: false, status: 'error', error: tr('errPlayback') })
          }
        })()
        pendingSource = promise
        void promise.finally(() => {
          if (pendingSource === promise) pendingSource = null
        })
        return promise
      }

      function clearSource() {
        sourceSeq += 1
        if (sourceAbort !== null) {
          sourceAbort.abort()
          sourceAbort = null
        }
        pendingSource = null
        loadedId = null
        if (objectUrl !== null) {
          URL.revokeObjectURL(objectUrl)
          objectUrl = null
        }
        try {
          audio.pause()
          audio.removeAttribute('src')
          audio.load()
        } catch {
          /* Nothing to release. */
        }
        set({ playing: false, currentTime: 0, duration: 0, status: 'idle', error: null })
      }

      async function playCurrent() {
        if (disposed || state.currentId === null) return
        if (audio.error || !audio.getAttribute('src')) {
          if (pendingSource !== null) await pendingSource
          else await setSource(state.currentId)
        }
        if (disposed || !audio.getAttribute('src')) return
        if (audio.ended) audio.currentTime = 0
        try {
          await audio.play()
        } catch (error) {
          if (error && error.name === 'NotAllowedError') {
            notify('error', tr('errAutoplay'))
          } else if (!error || error.name !== 'AbortError') {
            set({ playing: false, status: 'error', error: tr('errPlayback') })
          }
        }
      }

      function select(id, autoplay) {
        if (disposed) return
        if (!state.tracks.some(track => track.id === id)) return
        const same = state.currentId === id && audio.getAttribute('src') && !audio.error
        if (!same) void setSource(id)
        set({
          currentId: id,
          error: null,
          lyrics: null,
          lyricsStatus: 'loading',
          lyricsError: null,
        })
        save()
        void loadLyrics(id)
        if (autoplay) void playCurrent()
      }

      function toggle() {
        if (state.currentId === null) return
        if (audio.paused) void playCurrent()
        else audio.pause()
      }

      function pause() {
        if (!disposed) audio.pause()
      }

      async function resume() {
        if (!disposed) await playCurrent()
      }

      function randomOther() {
        const { tracks, currentId } = state
        if (tracks.length === 0) return null
        if (tracks.length === 1) return tracks[0].id
        let index = Math.floor(Math.random() * tracks.length)
        if (tracks[index].id === currentId) index = (index + 1) % tracks.length
        return tracks[index].id
      }

      function pickNext(auto) {
        const { tracks, currentId, mode } = state
        if (tracks.length === 0) return null
        if (mode === 'shuffle') return randomOther()
        const index = tracks.findIndex(track => track.id === currentId)
        if (mode === 'repeat-one') return auto ? currentId : (index < 0 ? tracks[0].id : tracks[(index + 1) % tracks.length].id)
        // Sequential playback wraps from the last track to the first and keeps going.
        return tracks[(index + 1) % tracks.length].id
      }

      function next() {
        if (state.tracks.length === 0) return
        const id = pickNext(false)
        if (id === null) return
        if (id === state.currentId) {
          seek(0)
          void playCurrent()
          return
        }
        select(id, true)
      }

      function previous() {
        if (state.tracks.length === 0) return
        if (state.currentTime > 3) {
          seek(0)
          return
        }
        const index = state.tracks.findIndex(track => track.id === state.currentId)
        let id
        if (state.mode === 'shuffle') id = randomOther()
        else id = state.tracks[(index - 1 + state.tracks.length) % state.tracks.length]?.id ?? null
        if (id === null) return
        select(id, true)
      }

      function mediaDuration() {
        const raw = audio.duration
        if (Number.isFinite(raw) && raw > 0) return raw
        try {
          if (audio.seekable.length > 0) {
            const end = audio.seekable.end(audio.seekable.length - 1)
            if (Number.isFinite(end) && end > 0) return end
          }
        } catch {
          /* Seekable ranges are unavailable before metadata. */
        }
        const track = state.tracks.find(candidate => candidate.id === state.currentId)
        if (track && Number.isFinite(track.durationSec) && track.durationSec > 0) return track.durationSec
        return 0
      }

      function getCurrentTime() {
        return Number.isFinite(audio.currentTime) ? audio.currentTime : 0
      }

      function seek(value) {
        const duration = mediaDuration() || (Number.isFinite(state.duration) ? state.duration : 0)
        const requested = Number(value) || 0
        const target = duration > 0 ? clamp(requested, 0, duration) : Math.max(0, requested)
        try {
          audio.currentTime = target
        } catch {
          /* Seeking before metadata is ignored by the element. */
        }
        set({ currentTime: target, duration })
      }

      function setVolume(value) {
        const volume = clamp(Number(value) || 0, 0, 1)
        audio.volume = volume
        audio.muted = volume === 0
        if (volume > 0) lastVolume = volume
        set({ volume })
        save()
      }

      function toggleMute() {
        if (audio.muted || audio.volume === 0) {
          const volume = lastVolume > 0 ? lastVolume : 0.8
          audio.muted = false
          audio.volume = volume
          set({ volume })
          save()
        } else {
          audio.muted = true
          set({ volume: 0 })
          save()
        }
      }

      function setMode(mode) {
        if (mode !== 'sequence' && mode !== 'shuffle' && mode !== 'repeat-one') return
        set({ mode })
        save()
      }

      function setTheme(theme) {
        if (!THEME_IDS.has(theme)) return
        set({ theme })
        save()
      }

      function hideTheme(theme) {
        if (!THEME_IDS.has(theme) || state.hiddenThemes.includes(theme)) return
        const nextHidden = [...state.hiddenThemes, theme]
        const remaining = THEME_OPTIONS.filter(candidate => !nextHidden.includes(candidate.id))
        if (remaining.length === 0) return
        const nextTheme = state.theme === theme ? remaining[0].id : state.theme
        set({ hiddenThemes: nextHidden, theme: nextTheme })
        save()
      }

      function restoreThemes() {
        set({ hiddenThemes: [] })
        save()
      }

      async function refreshLibrary(force = false) {
        if (disposed) return
        const seq = ++refreshSeq
        if (state.tracks.length === 0) set({ loadState: 'loading', loadError: null })
        try {
          const data = await request(`/api/library${force ? '?force=1' : ''}`, {}, 15000)
          if (disposed || seq !== refreshSeq) return
          const tracks = Array.isArray(data.tracks) ? data.tracks : []
          const previousCurrent = state.currentId
          const nextCurrent = tracks.some(track => track.id === previousCurrent)
            ? previousCurrent
            : (tracks[0]?.id ?? null)
          set({
            tracks,
            libraryDir: typeof data.dir === 'string' ? data.dir : '',
            loadState: 'ready',
            loadError: null,
            currentId: nextCurrent,
            error: null,
          })
          if (nextCurrent !== previousCurrent || (!audio.getAttribute('src') && nextCurrent !== null)) {
            if (nextCurrent === null) clearSource()
            else setSource(nextCurrent)
          }
          if (nextCurrent !== null) void loadLyrics(nextCurrent)
          else set({ lyrics: null, lyricsStatus: 'idle', lyricsError: null })
          save()
        } catch (error) {
          if (disposed || seq !== refreshSeq) return
          set({ loadState: 'error', loadError: errorText(tr, error) })
        }
      }

      async function uploadFile(file) {
        if (file.size > MAX_UPLOAD_BYTES) throw { code: 'file_too_large', detail: `${file.size}` }
        let response
        try {
          response = await fetch(`${API}/api/upload?name=${encodeURIComponent(file.name)}`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/octet-stream' },
            body: file,
            signal: timeoutSignal(600_000),
          })
        } catch (error) {
          throw { code: 'write_failed', detail: error instanceof Error ? error.message : String(error) }
        }
        let data = null
        try {
          data = await response.json()
        } catch {
          data = null
        }
        if (!response.ok || (data && typeof data.error === 'string')) {
          throw {
            code: data && typeof data.error === 'string' ? data.error : 'write_failed',
            detail: data && typeof data.detail === 'string' ? data.detail : `HTTP ${response.status}`,
          }
        }
      }

      async function importFiles(fileList) {
        if (disposed || state.busy) return
        const all = Array.from(fileList ?? [])
        if (all.length === 0) return
        const files = all.filter(file => ALLOWED_FILE.test(file.name))
        if (files.length === 0) {
          notify('error', tr('errUnsupportedFormat'))
          addIssues([{ title: tr('importFiles'), text: tr('errUnsupportedFormat') }])
          return
        }
        if (files.length < all.length) {
          addIssues([{ title: tr('importFiles'), text: tr('errUnsupportedFormat') }])
        }
        let imported = 0
        const failures = []
        for (let index = 0; index < files.length; index += 1) {
          const file = files[index]
          set({ busy: { kind: 'import', done: index + 1, total: files.length, name: file.name } })
          try {
            await uploadFile(file)
            imported += 1
          } catch (error) {
            failures.push({ title: file.name, text: errorText(tr, error) })
          }
        }
        addIssues(failures)
        await refreshLibrary(true)
        if (disposed) return
        set({ busy: null })
        if (imported > 0) notify('ok', tr('imported', { n: imported }))
        else if (failures.length > 0) notify('error', tr('importAllFailed', { n: failures.length }))
      }

      async function downloadBilibili(rawUrl) {
        if (disposed || state.busy) return false
        const url = String(rawUrl ?? '').trim()
        if (url === '') {
          notify('error', tr('errInvalidUrl'))
          return false
        }
        set({ busy: { kind: 'bili' } })
        try {
          const data = await request('/api/bilibili', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ url }),
          }, 320_000)
          await refreshLibrary(true)
          const name = data && data.track ? trackTitle(data.track) : (data && data.title) || ''
          notify('ok', tr('downloaded', { name }))
          return true
        } catch (error) {
          if (disposed) return false
          const reason = errorText(tr, error)
          notify('error', reason)
          addIssues([{ title: url.length > 60 ? `${url.slice(0, 60)}…` : url, text: reason }])
          return false
        } finally {
          set({ busy: null })
        }
      }

      async function openFolder() {
        if (disposed) return
        try {
          await request('/api/open-folder', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: '{}',
          })
        } catch (error) {
          notify('error', errorText(tr, error))
        }
      }

      async function updateMetadata(id, patch) {
        if (disposed) return { ok: false, error: tr('errNetwork') }
        try {
          await request('/api/metadata', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id, ...patch }),
          }, 15_000)
          lyricsCache.delete(id)
          await refreshLibrary(true)
          notify('ok', tr('savedInfo'))
          return { ok: true }
        } catch (error) {
          return { ok: false, error: errorText(tr, error) }
        }
      }

      async function deleteTrack(id) {
        if (disposed) return { ok: false, error: tr('errNetwork') }
        const target = state.tracks.find(track => track.id === id)
        if (!target) return { ok: false, error: tr('errTrackMissing') }
        const wasCurrent = state.currentId === id
        if (wasCurrent) clearSource()
        try {
          await request(`/api/track?id=${encodeURIComponent(id)}`, { method: 'DELETE' }, 30_000)
          lyricsCache.delete(id)
          await refreshLibrary(true)
          notify('ok', tr('deletedInfo', { title: target.title || target.name || '' }))
          return { ok: true }
        } catch (error) {
          if (wasCurrent) await refreshLibrary(true)
          const message = errorText(tr, error)
          notify('error', message)
          return { ok: false, error: message }
        }
      }

      async function fetchLyricCandidates(id, query = '') {
        if (disposed) throw { code: 'network' }
        return request(
          `/api/lyrics/candidates?id=${encodeURIComponent(id)}&q=${encodeURIComponent(query)}`,
          {},
          45_000,
        )
      }

      async function selectLyricVersion(id, candidate) {
        if (disposed) throw { code: 'network' }
        const data = await request('/api/lyrics/select', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            id,
            source: candidate.source,
            providerId: candidate.providerId,
            title: candidate.title,
            artist: candidate.artist,
            album: candidate.album,
            duration: candidate.duration,
          }),
        }, 45_000)
        lyricsCache.delete(id)
        return data
      }

      async function resetLyricVersion(id) {
        if (disposed) throw { code: 'network' }
        const data = await request('/api/lyrics/reset', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ id }),
        }, 45_000)
        lyricsCache.delete(id)
        return data
      }

      function lyricsViewState(entry) {
        const softMissing = entry?.error === 'not-found' || entry?.error === 'no-title'
        return {
          lyrics: entry,
          lyricsStatus: softMissing ? 'ready' : entry?.error ? 'error' : 'ready',
          lyricsError: softMissing ? null : entry?.error ? tr('lyricsError') : null,
        }
      }

      async function loadLyrics(id, force = false) {
        if (disposed || typeof id !== 'string' || id === '') return
        const cached = lyricsCache.get(id)
        if (!force && cached) {
          if (id === state.currentId) set(lyricsViewState(cached))
          return
        }
        if (!force && lyricsLoadingId === id) return
        const seq = ++lyricsSeq
        lyricsLoadingId = id
        if (id === state.currentId) {
          set({ lyrics: null, lyricsStatus: 'loading', lyricsError: null })
        }
        try {
          const data = await request(
            `/api/lyrics?id=${encodeURIComponent(id)}${force ? '&force=1' : ''}`,
            {},
            60_000,
          )
          const entry = data !== null && typeof data === 'object' ? data : { lines: [], synced: false, source: 'none' }
          lyricsCache.set(id, entry)
          if (disposed || seq !== lyricsSeq || id !== state.currentId) return
          set(lyricsViewState(entry))
        } catch (error) {
          if (disposed || seq !== lyricsSeq || id !== state.currentId) return
          set({ lyrics: null, lyricsStatus: 'error', lyricsError: errorText(tr, error) })
        } finally {
          if (lyricsLoadingId === id) lyricsLoadingId = null
        }
      }

      function onLoadedMetadata() {
        set({ duration: mediaDuration() })
      }

      function onDurationChange() {
        if (disposed) return
        const duration = mediaDuration()
        if (duration !== state.duration) set({ duration })
      }

      function onTimeUpdate() {
        if (disposed) return
        // Avoid re-rendering the whole panel while the window is hidden; the
        // next visible timeupdate catches the UI up.
        if (typeof document !== 'undefined' && document.hidden) return
        set({ currentTime: Number.isFinite(audio.currentTime) ? audio.currentTime : 0 })
      }

      function onEnded() {
        if (disposed || state.currentId === null) return
        // A late ended event from the previous source must not advance the new one.
        if (!audio.ended) return
        if (loadedId !== state.currentId) return
        const id = pickNext(true)
        if (id === null) {
          set({ playing: false, currentTime: state.duration })
          return
        }
        if (id === state.currentId) {
          try {
            audio.currentTime = 0
          } catch {
            /* Ignore a seek the element refuses. */
          }
          void playCurrent()
          return
        }
        select(id, true)
      }

      function onError() {
        if (disposed || state.currentId === null) return
        if (!audio.getAttribute('src')) return
        set({ playing: false, status: 'error', error: tr('errPlayback') })
      }

      function onPlay() {
        if (!disposed) set({ playing: true, status: 'ready', error: null })
      }

      function onPause() {
        if (!disposed) set({ playing: false })
      }

      function onWaiting() {
        if (!disposed) set({ status: 'loading' })
      }

      function onCanPlay() {
        if (!disposed) set({ status: 'ready', error: null })
      }

      audio.addEventListener('loadedmetadata', onLoadedMetadata)
      audio.addEventListener('durationchange', onDurationChange)
      audio.addEventListener('timeupdate', onTimeUpdate)
      audio.addEventListener('ended', onEnded)
      audio.addEventListener('error', onError)
      audio.addEventListener('play', onPlay)
      audio.addEventListener('pause', onPause)
      audio.addEventListener('waiting', onWaiting)
      audio.addEventListener('canplay', onCanPlay)

      function dispose() {
        disposed = true
        lifecycle.abort()
        if (sourceAbort !== null) {
          sourceAbort.abort()
          sourceAbort = null
        }
        if (objectUrl !== null) {
          URL.revokeObjectURL(objectUrl)
          objectUrl = null
        }
        pendingSource = null
        if (noticeTimer !== null) clearTimeout(noticeTimer)
        listeners.clear()
        audio.removeEventListener('loadedmetadata', onLoadedMetadata)
        audio.removeEventListener('durationchange', onDurationChange)
        audio.removeEventListener('timeupdate', onTimeUpdate)
        audio.removeEventListener('ended', onEnded)
        audio.removeEventListener('error', onError)
        audio.removeEventListener('play', onPlay)
        audio.removeEventListener('pause', onPause)
        audio.removeEventListener('waiting', onWaiting)
        audio.removeEventListener('canplay', onCanPlay)
        try {
          audio.pause()
          audio.removeAttribute('src')
          audio.load()
        } catch {
          /* Element already detached. */
        }
      }

      return {
        subscribe,
        getSnapshot,
        refreshLibrary,
        importFiles,
        downloadBilibili,
        openFolder,
        updateMetadata,
        deleteTrack,
        fetchLyricCandidates,
        selectLyricVersion,
        resetLyricVersion,
        loadLyrics,
        select,
        toggle,
        pause,
        resume,
        next,
        previous,
        seek,
        getCurrentTime,
        setVolume,
        toggleMute,
        setMode,
        setTheme,
        hideTheme,
        restoreThemes,
        clearIssues,
        notify,
        dispose,
      }
    }

    /* ------------------------------------------------------------------ */
    /* Components                                                         */
    /* ------------------------------------------------------------------ */

    function MusicPanelIcon({ size = 18 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'currentColor',
        focusable: 'false',
        'aria-hidden': 'true',
      },
        h('rect', { x: 11.4, y: 4.4, width: 1.9, height: 12.2, rx: 0.95 }),
        h('ellipse', { cx: 8.6, cy: 16.6, rx: 3.9, ry: 3.1, transform: 'rotate(-24 8.6 16.6)' }),
        h('path', {
          d: 'M13.1 4.2c3.3.4 5.4 2.5 5.6 6-1.2-2-3-3.1-5.6-3.3z',
          opacity: 0.65,
        }))
    }

    function Spinner() {
      return h('span', { className: 'dsh-music-spinner', 'aria-hidden': 'true' })
    }

    function IconButton({ label, children, onClick, disabled }) {
      return h('button', {
        type: 'button',
        className: 'dsh-music-icon-btn',
        title: label,
        'aria-label': label,
        disabled: Boolean(disabled),
        onClick,
      }, children)
    }

    function ModeButton({ label, active, icon, onClick }) {
      return h('button', {
        type: 'button',
        className: `dsh-music-mode${active ? ' dsh-music-mode-active' : ''}`,
        'aria-pressed': active ? 'true' : 'false',
        title: label,
        onClick,
      }, icon, h('span', null, label))
    }

    const TrackRow = React.memo(function TrackRow({ track, index, active, playing, player, onOpenMenu }) {
      const className = [
        'dsh-music-track',
        active ? 'dsh-music-track-active' : '',
        active && playing ? 'dsh-music-track-playing' : '',
      ].filter(Boolean).join(' ')
      // Keep the path only for files in subfolders; never repeat the raw Bilibili title.
      const subtitle = track.rel.includes('/') ? track.rel : ''
      return h('button', {
        type: 'button',
        className,
        'aria-current': active ? 'true' : undefined,
        onClick: () => { player.select(track.id, true) },
        onContextMenu: event => { event.preventDefault(); onOpenMenu(track, event) },
      },
        h('span', { className: 'dsh-music-track-index' },
          active
            ? h('span', { className: 'dsh-music-eq', 'aria-hidden': 'true' },
              h('span', { className: 'dsh-music-eq-bar' }),
              h('span', { className: 'dsh-music-eq-bar' }),
              h('span', { className: 'dsh-music-eq-bar' }))
            : String(index + 1).padStart(2, '0')),
        h('span', { className: 'dsh-music-track-main' },
          h('span', { className: 'dsh-music-track-name', title: track.originalTitle || track.rel }, trackTitle(track)),
          subtitle === '' ? null : h('span', { className: 'dsh-music-track-file' }, subtitle)),
        h('span', { className: 'dsh-music-track-meta' },
          h('span', { className: 'dsh-music-badge' }, String(track.ext).toUpperCase()),
          formatSize(track.size)))
    })

    const LyricLine = React.memo(function LyricLine({ line, active, synced, onSeek, activeRef }) {
      return h('button', {
        type: 'button',
        ref: active ? activeRef : null,
        className: `dsh-music-lyric-line${active ? ' dsh-music-lyric-active' : ''}${synced ? '' : ' dsh-music-lyric-static'}`,
        onClick: () => {
          if (synced && Number.isFinite(line.time)) onSeek(line.time)
        },
      }, line.text)
    })

    const LyricsLines = React.memo(function LyricsLines({ lines, active, synced, onSeek, activeRef }) {
      return h(React.Fragment, null, lines.map((line, index) => h(LyricLine, {
        key: line.time === null || line.time === undefined ? `line-${index}` : `${line.time}-${index}`,
        line,
        active: index === active,
        synced,
        onSeek,
        activeRef,
      })))
    })

    /** Decorative, theme-specific artwork behind the functional cards. */
    const ThemeBackdrop = React.memo(function ThemeBackdrop({ theme }) {
      const svg = (...children) => h('svg', {
        className: 'dsh-music-backdrop-svg',
        viewBox: '0 0 1200 800',
        preserveAspectRatio: 'xMidYMid slice',
        'aria-hidden': 'true',
      }, ...children)
      const defs = (...children) => h('defs', null, ...children)
      const dot = (key, cx, cy, r, fill, opacity = 1) => h('circle', {
        key,
        cx: String(cx),
        cy: String(cy),
        r: String(r),
        fill,
        opacity: String(opacity),
      })
      const sparkle = (key, x, y, size, fill, opacity = 1) => h('path', {
        key,
        d: `M${x} ${y - size}L${x + size * 0.22} ${y - size * 0.22}L${x + size} ${y}L${x + size * 0.22} ${y + size * 0.22}L${x} ${y + size}L${x - size * 0.22} ${y + size * 0.22}L${x - size} ${y}L${x - size * 0.22} ${y - size * 0.22}Z`,
        fill,
        opacity: String(opacity),
      })

      if (theme === 'aurora') {
        const stars = [
          [120, 300, 1.6, '#d8fbff', 0.55], [240, 90, 1.1, '#e9d5ff', 0.45],
          [430, 250, 1.4, '#d8fbff', 0.5], [620, 130, 0.9, '#c4b5fd', 0.4],
          [760, 360, 1.5, '#d8fbff', 0.5], [900, 210, 1.1, '#e9d5ff', 0.45],
          [1080, 300, 1.7, '#d8fbff', 0.55], [1140, 110, 1.2, '#c4b5fd', 0.4],
          [320, 650, 1.3, '#d8fbff', 0.45], [520, 720, 1.0, '#e9d5ff', 0.35],
          [1020, 650, 1.4, '#d8fbff', 0.45], [870, 720, 0.9, '#c4b5fd', 0.35],
        ]
        const twinkles = [[180, 430, 9], [740, 160, 7], [1040, 470, 6], [330, 540, 5], [600, 620, 8], [950, 620, 5]]
        return svg(
          defs(
            h('linearGradient', { id: 'music-aurora-a', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: '#67e8f9', stopOpacity: '0.24' }),
              h('stop', { offset: '100%', stopColor: '#6366f1', stopOpacity: '0' })),
            h('linearGradient', { id: 'music-aurora-b', x1: '1', y1: '0', x2: '0', y2: '1' },
              h('stop', { offset: '0%', stopColor: '#a78bfa', stopOpacity: '0.22' }),
              h('stop', { offset: '100%', stopColor: '#22d3ee', stopOpacity: '0' })),
            h('linearGradient', { id: 'music-aurora-c', x1: '0', y1: '1', x2: '1', y2: '0' },
              h('stop', { offset: '0%', stopColor: '#38bdf8', stopOpacity: '0.16' }),
              h('stop', { offset: '100%', stopColor: '#c084fc', stopOpacity: '0' })),
            h('radialGradient', { id: 'music-aurora-planet' },
              h('stop', { offset: '0%', stopColor: '#c4b5fd', stopOpacity: '0.32' }),
              h('stop', { offset: '65%', stopColor: '#7c3aed', stopOpacity: '0.18' }),
              h('stop', { offset: '100%', stopColor: '#312e81', stopOpacity: '0.05' })),
            h('pattern', { id: 'music-aurora-stars', width: '300', height: '240', patternUnits: 'userSpaceOnUse' },
              dot('s1', 30, 50, 1.3, '#d8fbff', 0.55),
              dot('s2', 160, 120, 0.9, '#c4b5fd', 0.4),
              dot('s3', 240, 32, 1.5, '#d8fbff', 0.5),
              dot('s4', 86, 190, 0.8, '#e9d5ff', 0.35),
              dot('s5', 270, 190, 1.0, '#d8fbff', 0.4)),
            h('pattern', { id: 'music-aurora-lines', width: '380', height: '280', patternUnits: 'userSpaceOnUse' },
              h('path', { d: 'M-20 260L160 40M80 300L260 80M180 320L360 100', fill: 'none', stroke: '#67e8f9', strokeOpacity: '0.07', strokeWidth: '1.5' }))),
          h('ellipse', { cx: '1010', cy: '90', rx: '520', ry: '340', fill: '#4338ca', opacity: '0.16' }),
          h('ellipse', { cx: '160', cy: '760', rx: '500', ry: '320', fill: '#0891b2', opacity: '0.10' }),
          h('g', null,
            h('circle', { cx: '158', cy: '158', r: '74', fill: 'url(#music-aurora-planet)' }),
            h('ellipse', { cx: '158', cy: '158', rx: '116', ry: '30', fill: 'none', stroke: '#c4b5fd', strokeOpacity: '0.28', strokeWidth: '1.5', transform: 'rotate(-20 158 158)' }),
            h('circle', { cx: '158', cy: '158', r: '132', fill: 'none', stroke: '#a78bfa', strokeOpacity: '0.16', strokeWidth: '1', strokeDasharray: '3 8' }),
            h('circle', { cx: '158', cy: '158', r: '160', fill: 'none', stroke: '#67e8f9', strokeOpacity: '0.10', strokeWidth: '1', strokeDasharray: '2 11' })),
          h('g', null,
            h('path', { d: 'M-160 650 C 100 390 360 710 660 440 S 1080 250 1360 220 L1360 430 C 1100 480 900 650 680 690 S 300 580 -160 810 Z', fill: 'url(#music-aurora-a)' }),
            h('path', { d: 'M-180 480 C 160 270 420 530 720 310 S 1120 130 1360 100 L1360 290 C 1120 340 900 460 700 510 S 280 400 -180 630 Z', fill: 'url(#music-aurora-b)' }),
            h('path', { d: 'M-170 560 C 140 380 430 620 740 400 S 1110 240 1370 240 L1370 360 C 1120 390 900 540 710 570 S 300 500 -170 700 Z', fill: 'url(#music-aurora-c)' }),
            h('path', { d: 'M-180 760 C 200 580 500 760 820 570 S 1160 430 1380 430 L1380 650 C 1120 650 900 730 740 760 S 360 700 -180 880 Z', fill: 'url(#music-aurora-b)', opacity: '0.55' })),
          h('g', { fill: 'none', stroke: '#67e8f9', strokeOpacity: '0.09', strokeWidth: '1.5' },
            Array.from({ length: 8 }, (_, index) => h('line', {
              key: index,
              x1: String(-160 + index * 190),
              y1: '220',
              x2: String(-60 + index * 190),
              y2: '20',
            }))),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-aurora-lines)', opacity: '0.8' }),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-aurora-stars)', opacity: '0.9' }),
          h('g', { fill: 'none', stroke: '#a78bfa', strokeOpacity: '0.22', strokeWidth: '1' },
            h('path', { d: 'M820 250L900 210L980 260L1060 220L1120 290' }),
            h('path', { d: 'M260 480L330 440L410 490' })),
          h('g', null,
            stars.map(([x, y, r, fill, opacity], index) => dot(`star-${index}`, x, y, r, fill, opacity)),
            twinkles.map(([x, y, size], index) => sparkle(`twinkle-${index}`, x, y, size, '#d8fbff', 0.55))),
          h('g', { fill: 'none', stroke: '#6366f1', strokeOpacity: '0.14', strokeWidth: '1' },
            h('circle', { cx: '-40', cy: '840', r: '260' }),
            h('circle', { cx: '-40', cy: '840', r: '340' }),
            h('circle', { cx: '-40', cy: '840', r: '420' })))
      }

      if (theme === 'sunset') {
        const rays = Array.from({ length: 18 }, (_, index) => {
          const angle = (index / 18) * Math.PI * 2
          return h('line', {
            key: index,
            x1: '1000',
            y1: '145',
            x2: String(1000 + Math.cos(angle) * 460),
            y2: String(145 + Math.sin(angle) * 460),
          })
        })
        const clouds = [
          [180, 160, 150, 34], [300, 190, 100, 26], [820, 300, 120, 28],
          [960, 270, 90, 22], [160, 470, 110, 24], [1070, 520, 140, 30],
        ]
        const birds = [
          'M260 300q14-12 28 0q14-12 28 0', 'M360 260q10-9 20 0q10-9 20 0',
          'M900 420q12-10 24 0q12-10 24 0',
        ]
        const palmLeaves = [
          'M-20 560C70 500 130 540 190 620C120 610 40 610 -20 640Z',
          'M-10 620C80 570 160 590 230 660C150 660 60 670 -10 700Z',
          'M1210 540C1110 490 1050 530 990 610C1070 600 1150 600 1210 630Z',
          'M1220 610C1120 560 1040 590 970 660C1060 650 1150 660 1220 690Z',
        ]
        return svg(
          defs(
            h('radialGradient', { id: 'music-sunset-sun' },
              h('stop', { offset: '0%', stopColor: '#ffd7a8', stopOpacity: '0.65' }),
              h('stop', { offset: '52%', stopColor: '#ff9a6b', stopOpacity: '0.30' }),
              h('stop', { offset: '100%', stopColor: '#ff9a6b', stopOpacity: '0' })),
            h('clipPath', { id: 'music-sunset-clip' },
              h('circle', { cx: '1000', cy: '145', r: '102' })),
            h('pattern', { id: 'music-sunset-dust', width: '260', height: '210', patternUnits: 'userSpaceOnUse' },
              dot('d1', 30, 40, 1.2, '#c2410c', 0.22),
              dot('d2', 160, 120, 0.8, '#c2410c', 0.16),
              dot('d3', 220, 50, 1.4, '#e05d3c', 0.18),
              dot('d4', 90, 180, 0.9, '#c2410c', 0.14))),
          h('ellipse', { cx: '1000', cy: '145', rx: '440', ry: '360', fill: 'url(#music-sunset-sun)' }),
          h('g', { stroke: '#e05d3c', strokeOpacity: '0.12', strokeWidth: '2' }, rays),
          h('circle', { cx: '1000', cy: '145', r: '102', fill: '#ffb07a', opacity: '0.22' }),
          h('g', { clipPath: 'url(#music-sunset-clip)', stroke: '#fff7ed', strokeOpacity: '0.34', strokeWidth: '4' },
            Array.from({ length: 9 }, (_, index) => h('line', {
              key: index,
              x1: '880',
              y1: String(70 + index * 22),
              x2: '1120',
              y2: String(70 + index * 22),
            }))),
          h('g', { fill: '#ffd7a8', opacity: '0.28' },
            clouds.map(([cx, cy, rx, ry], index) => h('g', { key: index },
              h('ellipse', { cx, cy, rx, ry }),
              h('ellipse', { cx: cx + rx * 0.5, cy: cy - ry * 0.6, rx: rx * 0.55, ry: ry * 0.8 }),
              h('ellipse', { cx: cx - rx * 0.5, cy: cy - ry * 0.3, rx: rx * 0.5, ry: ry * 0.7 })))),
          h('g', { fill: 'none', stroke: '#8a4b3a', strokeOpacity: '0.25', strokeWidth: '2', strokeLinecap: 'round' },
            birds.map((d, index) => h('path', { key: index, d }))),
          h('path', { d: 'M-40 760C160 660 300 720 480 670S850 700 1240 640L1240 820L-40 820Z', fill: '#c2410c', opacity: '0.08' }),
          h('path', { d: 'M-40 790C200 700 420 760 640 710S980 720 1240 690L1240 820L-40 820Z', fill: '#9a3412', opacity: '0.06' }),
          h('g', { fill: 'none', stroke: '#c2410c', strokeWidth: '2', opacity: '0.16' },
            h('path', { d: 'M-40 690C180 630 340 750 560 690S900 620 1240 700' }),
            h('path', { d: 'M-40 735C200 675 380 790 600 730S940 665 1240 745' }),
            h('path', { d: 'M-40 780C220 720 400 830 640 775S980 710 1240 790' })),
          h('g', { fill: '#c2410c', opacity: '0.12' },
            palmLeaves.map((d, index) => h('path', { key: index, d }))),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-sunset-dust)', opacity: '0.85' }))
      }

      if (theme === 'forest') {
        const canopy = [
          [40, 40, 130, 100], [180, 20, 160, 120], [340, 50, 120, 90],
          [920, 30, 150, 110], [1080, 10, 170, 130], [1180, 60, 120, 90],
        ]
        const mushrooms = [[130, 700, 1], [196, 724, 0.7], [1040, 710, 0.85], [1110, 740, 0.6]]
        const fireflies = [[180, 320], [300, 420], [920, 260], [1080, 470], [1020, 620], [120, 560], [760, 680]]
        const frond = (key, x, y, rotate, scale) => h('g', {
          key,
          transform: `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`,
          fill: '#34d399',
          opacity: '0.30',
        },
        h('path', { d: 'M0 260C30 170 55 70 80 -30', fill: 'none', stroke: '#6ee7b7', strokeWidth: '1.8', opacity: '0.9' }),
        Array.from({ length: 9 }, (_, index) => h('use', {
          key: index,
          href: '#music-forest-leaf',
          transform: `translate(${16 + index * 7} ${230 - index * 28}) rotate(${index % 2 ? -38 : 38}) scale(${1 - index * 0.06})`,
        })))
        return svg(
          defs(
            h('radialGradient', { id: 'music-forest-glow' },
              h('stop', { offset: '0%', stopColor: '#34d399', stopOpacity: '0.20' }),
              h('stop', { offset: '100%', stopColor: '#34d399', stopOpacity: '0' })),
            h('path', { id: 'music-forest-leaf', d: 'M0 0C18-12 40-14 60 0 40 14 18 12 0 0Z' }),
            h('pattern', { id: 'music-forest-leaves', width: '210', height: '180', patternUnits: 'userSpaceOnUse' },
              h('use', { href: '#music-forest-leaf', transform: 'translate(20 30) rotate(25) scale(0.55)', fill: '#34d399', opacity: '0.16' }),
              h('use', { href: '#music-forest-leaf', transform: 'translate(120 100) rotate(-40) scale(0.45)', fill: '#6ee7b7', opacity: '0.12' }),
              h('use', { href: '#music-forest-leaf', transform: 'translate(60 150) rotate(80) scale(0.35)', fill: '#a7f3d0', opacity: '0.12' }))),
          h('ellipse', { cx: '120', cy: '690', rx: '470', ry: '350', fill: 'url(#music-forest-glow)' }),
          h('ellipse', { cx: '1100', cy: '120', rx: '420', ry: '330', fill: 'url(#music-forest-glow)' }),
          h('circle', { cx: '180', cy: '130', r: '112', fill: '#d1fae5', opacity: '0.035' }),
          h('circle', { cx: '180', cy: '130', r: '64', fill: '#d1fae5', opacity: '0.16' }),
          h('g', { fill: 'none', stroke: '#064e3b', strokeWidth: '24', strokeLinecap: 'round', opacity: '0.65' },
            h('path', { d: 'M60 840C90 620 60 420 120 250' }),
            h('path', { d: 'M1140 850C1100 650 1140 440 1080 260' }),
            h('path', { d: 'M330 840C310 660 330 470 300 320' })),
          h('g', { fill: 'none', stroke: '#10b981', strokeWidth: '2', strokeLinecap: 'round', opacity: '0.20' },
            h('path', { d: 'M68 800C96 600 70 410 126 254' }),
            h('path', { d: 'M1132 810C1096 620 1132 430 1076 264' })),
          h('g', { fill: '#0f766e', opacity: '0.36' },
            canopy.map(([cx, cy, rx, ry], index) => h('ellipse', { key: index, cx, cy, rx, ry }))),
          h('g', { fill: '#34d399', opacity: '0.18' },
            [
              [70, 170, 18, 2.2], [150, 280, -28, 1.6], [45, 400, 14, 1.4],
              [1040, 130, 162, 2.0], [1130, 270, 192, 1.5], [960, 360, 148, 1.3],
              [240, 90, -8, 1.2], [1150, 65, 172, 1.4],
            ].map(([x, y, rotate, scale], index) => h('use', {
              key: index,
              href: '#music-forest-leaf',
              transform: `translate(${x} ${y}) rotate(${rotate}) scale(${scale})`,
            }))),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-forest-leaves)', opacity: '0.9' }),
          frond('f1', 60, 810, 8, 1.15),
          frond('f2', 180, 850, 70, 0.9),
          frond('f3', 1140, 840, -50, 1.2),
          frond('f4', 1040, 860, -8, 0.8),
          frond('f5', 20, 700, -16, 1.05),
          frond('f6', 1180, 710, 164, 1.0),
          h('g', { fill: 'none', stroke: '#6ee7b7', strokeOpacity: '0.14', strokeWidth: '1.5' },
            h('path', { d: 'M-20 830C150 640 120 430 260 250' }),
            h('path', { d: 'M1220 830C1050 650 1110 420 970 230' }),
            h('path', { d: 'M90 820C210 700 200 560 320 460' })),
          h('g', null,
            mushrooms.map(([x, y, scale], index) => h('g', {
              key: index,
              transform: `translate(${x} ${y}) scale(${scale})`,
              fill: '#a7f3d0',
              opacity: '0.7',
            },
            h('rect', { x: '-3', y: '-18', width: '6', height: '22', rx: '3', fill: '#6ee7b7', opacity: '0.4' }),
            h('path', { d: 'M-18 -18C-18 -34 18 -34 18 -18Z', opacity: '0.8' }),
            h('circle', { cx: '-7', cy: '-24', r: '2', fill: '#ecfdf5', opacity: '0.8' }),
            h('circle', { cx: '6', cy: '-26', r: '1.5', fill: '#ecfdf5', opacity: '0.7' })))),
          h('g', null,
            fireflies.map(([x, y], index) => h('g', { key: index },
              h('circle', { cx: x, cy: y, r: index % 2 === 0 ? '2.2' : '1.5', fill: '#d1fae5', opacity: '0.55' }),
              h('circle', { cx: x, cy: y, r: '7', fill: '#6ee7b7', opacity: '0.06' })))),
          h('g', null,
            sparkle('sp1', 420, 170, 8, '#a7f3d0', 0.5),
            sparkle('sp2', 840, 350, 6, '#d1fae5', 0.4),
            sparkle('sp3', 700, 620, 9, '#6ee7b7', 0.45)))
      }

      if (theme === 'midnight') {
        const buildings = [
          [-20, 650, 100, 150], [90, 680, 70, 120], [170, 620, 110, 180],
          [290, 690, 60, 110], [360, 640, 90, 160], [460, 670, 80, 130],
          [760, 640, 100, 160], [870, 690, 70, 110], [950, 620, 120, 180],
          [1080, 670, 80, 130], [1170, 640, 90, 160],
        ]
        const windows = []
        buildings.forEach(([x, y, width, height], buildingIndex) => {
          const columns = Math.max(2, Math.floor(width / 22))
          const rows = Math.max(2, Math.floor(height / 26))
          for (let column = 0; column < columns; column += 1) {
            for (let row = 0; row < rows; row += 1) {
              if ((column + row + buildingIndex) % 3 === 0) continue
              windows.push([x + 10 + column * 20, y + 14 + row * 24])
            }
          }
        })
        const shooting = [
          ['M220 130L360 70', 'M360 70L400 58'],
          ['M760 210L890 150', 'M890 150L930 136'],
        ]
        return svg(
          defs(
            h('radialGradient', { id: 'music-midnight-nebula' },
              h('stop', { offset: '0%', stopColor: '#7c3aed', stopOpacity: '0.20' }),
              h('stop', { offset: '100%', stopColor: '#7c3aed', stopOpacity: '0' })),
            h('radialGradient', { id: 'music-midnight-moon' },
              h('stop', { offset: '0%', stopColor: '#f8fafc', stopOpacity: '0.20' }),
              h('stop', { offset: '70%', stopColor: '#93c5fd', stopOpacity: '0.10' }),
              h('stop', { offset: '100%', stopColor: '#93c5fd', stopOpacity: '0' })),
            h('pattern', { id: 'music-midnight-grid', width: '80', height: '80', patternUnits: 'userSpaceOnUse' },
              h('path', { d: 'M80 0H0V80', fill: 'none', stroke: '#60a5fa', strokeOpacity: '0.07' })),
            h('pattern', { id: 'music-midnight-stars', width: '240', height: '200', patternUnits: 'userSpaceOnUse' },
              dot('s1', 26, 34, 1.2, '#dbeafe', 0.6),
              dot('s2', 150, 86, 0.8, '#bfdbfe', 0.35),
              dot('s3', 202, 24, 1.4, '#dbeafe', 0.55),
              dot('s4', 86, 164, 0.9, '#93c5fd', 0.4),
              dot('s5', 190, 150, 1.1, '#dbeafe', 0.45))),
          h('ellipse', { cx: '300', cy: '250', rx: '420', ry: '300', fill: 'url(#music-midnight-nebula)' }),
          h('ellipse', { cx: '900', cy: '520', rx: '380', ry: '280', fill: 'url(#music-midnight-nebula)', opacity: '0.7' }),
          h('circle', { cx: '1030', cy: '150', r: '180', fill: 'url(#music-midnight-moon)' }),
          h('circle', { cx: '1030', cy: '150', r: '78', fill: '#dbeafe', opacity: '0.16' }),
          h('g', { fill: '#93c5fd', opacity: '0.10' },
            dot('c1', 1004, 124, 14, '#93c5fd', 0.18),
            dot('c2', 1052, 170, 10, '#93c5fd', 0.14),
            dot('c3', 1018, 190, 7, '#93c5fd', 0.12)),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-midnight-stars)', opacity: '0.9' }),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-midnight-grid)', opacity: '0.7' }),
          h('g', { fill: 'none', stroke: '#60a5fa', strokeWidth: '1.2', opacity: '0.24' },
            h('path', { d: 'M180 180L260 140L330 200L410 170L470 230' }),
            h('path', { d: 'M720 360L800 320L870 380L950 340' })),
          h('g', { fill: '#bfdbfe', opacity: '0.65' },
            dot('n1', 260, 140, 2.2, '#dbeafe', 0.7),
            dot('n2', 330, 200, 1.6, '#bfdbfe', 0.6),
            dot('n3', 410, 170, 1.8, '#dbeafe', 0.6),
            dot('n4', 800, 320, 2, '#dbeafe', 0.6),
            dot('n5', 870, 380, 1.5, '#bfdbfe', 0.55),
            dot('n6', 950, 340, 1.7, '#dbeafe', 0.55)),
          h('g', { stroke: '#bfdbfe', strokeLinecap: 'round', fill: 'none' },
            shooting.map(([tail, head], index) => h('g', { key: index, opacity: '0.38' },
              h('path', { d: tail, strokeWidth: '2' }),
              h('path', { d: head, strokeWidth: '1', strokeOpacity: '0.5' })))),
          h('g', { fill: '#020617', opacity: '0.48' },
            buildings.map(([x, y, width, height], index) => h('rect', { key: index, x, y, width, height }))),
          h('g', { fill: '#60a5fa', opacity: '0.22' },
            windows.map(([x, y], index) => h('rect', { key: index, x, y, width: '5', height: '7', rx: '1' }))),
          h('g', { fill: 'none', stroke: '#93c5fd', strokeOpacity: '0.10', strokeWidth: '1', strokeDasharray: '4 12' },
            h('circle', { cx: '1030', cy: '150', r: '220' }),
            h('circle', { cx: '1030', cy: '150', r: '270' })),
          h('g', null,
            sparkle('sp1', 470, 110, 9, '#dbeafe', 0.6),
            sparkle('sp2', 640, 520, 7, '#bfdbfe', 0.45),
            sparkle('sp3', 900, 610, 6, '#dbeafe', 0.4)))
      }

      if (theme === 'vinyl') {
        const bars = Array.from({ length: 26 }, (_, index) => {
          const height = 18 + ((index * 37) % 84)
          return h('rect', {
            key: index,
            x: String(70 + index * 13),
            y: String(780 - height),
            width: '6',
            height: String(height),
            rx: '2',
            fill: '#f5c55e',
            opacity: String(0.10 + (index % 4) * 0.025),
          })
        })
        const notes = [[180, 300, 0.8, -12], [330, 200, 0.6, 8], [480, 380, 0.5, -8], [760, 260, 0.65, 16]]
        return svg(
          defs(
            h('radialGradient', { id: 'music-vinyl-disc' },
              h('stop', { offset: '0%', stopColor: '#2a2118' }),
              h('stop', { offset: '70%', stopColor: '#15110d' }),
              h('stop', { offset: '100%', stopColor: '#0b0a09' })),
            h('radialGradient', { id: 'music-vinyl-glow' },
              h('stop', { offset: '0%', stopColor: '#f5c55e', stopOpacity: '0.18' }),
              h('stop', { offset: '100%', stopColor: '#f5c55e', stopOpacity: '0' })),
            h('g', { id: 'music-vinyl-note', fill: '#f5c55e' },
              h('ellipse', { cx: '0', cy: '0', rx: '10', ry: '7' }),
              h('rect', { x: '7', y: '-46', width: '4', height: '46' }),
              h('path', { d: 'M11 -46L38 -52L38 -6L34 -6L34 -46Z' }),
              h('ellipse', { cx: '32', cy: '-6', rx: '10', ry: '7' })),
            h('pattern', { id: 'music-vinyl-dust', width: '260', height: '220', patternUnits: 'userSpaceOnUse' },
              dot('d1', 30, 40, 1.1, '#f5c55e', 0.22),
              dot('d2', 160, 120, 0.7, '#f5c55e', 0.16),
              dot('d3', 220, 40, 1.3, '#f5c55e', 0.18),
              dot('d4', 80, 180, 0.8, '#f5c55e', 0.14))),
          h('g', { fill: '#f5c55e', opacity: '0.04' },
            h('path', { d: 'M120 -20L320 -20L20 820L-80 820Z' }),
            h('path', { d: 'M840 -20L980 -20L600 820L460 820Z' })),
          h('ellipse', { cx: '1040', cy: '640', rx: '560', ry: '450', fill: 'url(#music-vinyl-glow)' }),
          h('g', { opacity: '0.7' },
            h('circle', { cx: '230', cy: '260', r: '120', fill: 'url(#music-vinyl-disc)' }),
            [104, 86, 68, 50].map((radius, index) => h('circle', {
              key: radius,
              cx: '230',
              cy: '260',
              r: radius,
              fill: 'none',
              stroke: '#f5c55e',
              strokeOpacity: index % 2 === 0 ? '0.16' : '0.09',
              strokeWidth: '1',
            })),
            h('circle', { cx: '230', cy: '260', r: '30', fill: '#f5c55e', opacity: '0.18' }),
            h('circle', { cx: '230', cy: '260', r: '5', fill: '#0b0a09' })),
          h('g', null,
            h('circle', { cx: '1040', cy: '640', r: '300', fill: 'url(#music-vinyl-disc)' }),
            [280, 250, 220, 190, 160, 130, 100].map((radius, index) => h('circle', {
              key: radius,
              cx: '1040',
              cy: '640',
              r: radius,
              fill: 'none',
              stroke: '#f5c55e',
              strokeOpacity: index % 2 === 0 ? '0.18' : '0.09',
              strokeWidth: '1',
            })),
            h('circle', { cx: '1040', cy: '640', r: '64', fill: '#f5c55e', opacity: '0.20' }),
            h('circle', { cx: '1040', cy: '640', r: '8', fill: '#0b0a09' })),
          h('g', null, bars),
          h('path', {
            d: 'M-40 700C180 620 300 760 520 690S880 590 1240 680',
            fill: 'none',
            stroke: '#f5c55e',
            strokeOpacity: '0.12',
            strokeWidth: '2',
          }),
          h('g', null,
            notes.map(([x, y, scale, rotate], index) => h('use', {
              key: index,
              href: '#music-vinyl-note',
              transform: `translate(${x} ${y}) scale(${scale}) rotate(${rotate})`,
              opacity: '0.3',
            }))),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-vinyl-dust)', opacity: '0.9' }))
      }

      if (theme === 'sakura') {
        const petals = [
          [150, 180, 1.4, 20], [300, 90, 0.9, -25], [420, 260, 1.1, 45],
          [760, 120, 1.0, -15], [960, 300, 1.3, 30], [1100, 160, 0.8, -40],
          [190, 520, 1.2, 65], [1040, 560, 1.0, -10], [380, 650, 0.8, 25],
          [880, 680, 1.1, -30], [620, 470, 0.7, 50], [70, 340, 0.9, -55],
        ]
        const blossoms = [
          [120, 160, 1.1, 10], [280, 110, 0.8, -15], [430, 220, 1.0, 30],
          [900, 120, 0.9, 20], [1080, 230, 1.2, -25], [1000, 650, 0.8, 15],
          [150, 600, 0.9, -10], [780, 680, 0.7, 40],
        ]
        return svg(
          defs(
            h('radialGradient', { id: 'music-sakura-glow' },
              h('stop', { offset: '0%', stopColor: '#fda4af', stopOpacity: '0.28' }),
              h('stop', { offset: '100%', stopColor: '#fda4af', stopOpacity: '0' })),
            h('path', { id: 'music-sakura-petal', d: 'M0 0C10-16 28-18 32 0 28 18 10 16 0 0Z' }),
            h('g', { id: 'music-sakura-blossom' },
              [0, 72, 144, 216, 288].map((angle, index) => h('use', {
                key: index,
                href: '#music-sakura-petal',
                transform: `rotate(${angle}) translate(4 0) scale(0.72)`,
                fill: '#fb7185',
                opacity: '0.55',
              })),
              h('circle', { cx: '0', cy: '0', r: '4', fill: '#fde68a', opacity: '0.85' })),
            h('pattern', { id: 'music-sakura-pattern', width: '260', height: '220', patternUnits: 'userSpaceOnUse' },
              h('use', { href: '#music-sakura-petal', transform: 'translate(30 40) rotate(25) scale(0.45)', fill: '#f472b6', opacity: '0.20' }),
              h('use', { href: '#music-sakura-petal', transform: 'translate(170 110) rotate(-35) scale(0.35)', fill: '#fb7185', opacity: '0.16' }),
              h('use', { href: '#music-sakura-petal', transform: 'translate(70 170) rotate(80) scale(0.28)', fill: '#f9a8d4', opacity: '0.18' }))),
          h('ellipse', { cx: '980', cy: '120', rx: '460', ry: '360', fill: 'url(#music-sakura-glow)' }),
          h('circle', { cx: '990', cy: '155', r: '86', fill: '#fda4af', opacity: '0.20' }),
          h('circle', { cx: '990', cy: '155', r: '120', fill: 'none', stroke: '#fb7185', strokeOpacity: '0.12', strokeWidth: '1.5' }),
          h('g', { fill: '#be123c', opacity: '0.10' },
            h('path', { d: 'M760 540H1030V562H760Z' }),
            h('path', { d: 'M790 584H1000V604H790Z' }),
            h('rect', { x: '820', y: '562', width: '26', height: '148', rx: '4' }),
            h('rect', { x: '946', y: '562', width: '26', height: '148', rx: '4' }),
            h('rect', { x: '876', y: '562', width: '22', height: '56', rx: '3' })),
          h('g', { fill: 'none', stroke: '#7f1d1d', strokeOpacity: '0.22', strokeWidth: '5', strokeLinecap: 'round' },
            h('path', { d: 'M-40 170C130 190 210 240 360 290' }),
            h('path', { d: 'M1240 170C1080 200 980 250 860 300' }),
            h('path', { d: 'M90 150C150 230 220 270 300 310' })),
          h('g', { fill: 'none', stroke: '#9f1239', strokeOpacity: '0.18', strokeWidth: '2' },
            h('path', { d: 'M-30 300C120 250 220 300 300 380' }),
            h('path', { d: 'M1230 340C1100 310 1020 360 940 430' })),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-sakura-pattern)', opacity: '0.9' }),
          h('g', null,
            blossoms.map(([x, y, scale, rotate], index) => h('use', {
              key: index,
              href: '#music-sakura-blossom',
              transform: `translate(${x} ${y}) scale(${scale}) rotate(${rotate})`,
              opacity: '0.65',
            }))),
          h('g', null,
            petals.map(([x, y, scale, rotate], index) => h('use', {
              key: index,
              href: '#music-sakura-petal',
              transform: `translate(${x} ${y}) scale(${scale}) rotate(${rotate})`,
              fill: index % 3 === 0 ? '#f9a8d4' : '#fb7185',
              opacity: '0.34',
            }))),
          h('g', null,
            sparkle('sp1', 560, 180, 9, '#fb7185', 0.45),
            sparkle('sp2', 250, 420, 7, '#f9a8d4', 0.5),
            sparkle('sp3', 920, 480, 8, '#fda4af', 0.4),
            sparkle('sp4', 700, 620, 6, '#fb7185', 0.35)))
      }

      if (theme === 'starlight') {
        const starPoints = Array.from({ length: 16 }, (_, index) => {
          const angle = (index / 16) * Math.PI * 2 - Math.PI / 2
          const radius = index % 2 === 0 ? 190 : 82
          return `${980 + Math.cos(angle) * radius},${450 + Math.sin(angle) * radius}`
        }).join(' ')
        const starPointsSmall = Array.from({ length: 16 }, (_, index) => {
          const angle = (index / 16) * Math.PI * 2 - Math.PI / 2
          const radius = index % 2 === 0 ? 118 : 50
          return `${210 + Math.cos(angle) * radius},${650 + Math.sin(angle) * radius}`
        }).join(' ')
        const runes = Array.from({ length: 12 }, (_, index) => {
          const angle = (index / 12) * Math.PI * 2
          const x = 980 + Math.cos(angle) * 214
          const y = 450 + Math.sin(angle) * 214
          return h('rect', {
            key: index,
            x: String(x - 3),
            y: String(y - 3),
            width: '6',
            height: '6',
            fill: '#fbbf24',
            opacity: '0.34',
            transform: `rotate(${index * 30} ${x} ${y})`,
          })
        })
        const sparkles = [[180, 220, 9], [350, 120, 6], [520, 300, 8], [760, 180, 5], [1080, 640, 7], [260, 620, 6], [700, 650, 9]]
        return svg(
          defs(
            h('radialGradient', { id: 'music-starlight-nebula' },
              h('stop', { offset: '0%', stopColor: '#a78bfa', stopOpacity: '0.26' }),
              h('stop', { offset: '100%', stopColor: '#a78bfa', stopOpacity: '0' })),
            h('radialGradient', { id: 'music-starlight-gold' },
              h('stop', { offset: '0%', stopColor: '#fbbf24', stopOpacity: '0.20' }),
              h('stop', { offset: '100%', stopColor: '#fbbf24', stopOpacity: '0' })),
            h('pattern', { id: 'music-starlight-stars', width: '250', height: '210', patternUnits: 'userSpaceOnUse' },
              dot('s1', 28, 40, 1.3, '#fef3c7', 0.6),
              dot('s2', 150, 100, 0.8, '#e9d5ff', 0.4),
              dot('s3', 210, 30, 1.5, '#fef3c7', 0.55),
              dot('s4', 80, 170, 0.9, '#d8b4fe', 0.4)),
            h('linearGradient', { id: 'music-starlight-circle', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: '#fbbf24', stopOpacity: '0.30' }),
              h('stop', { offset: '100%', stopColor: '#a78bfa', stopOpacity: '0.20' }))),
          h('ellipse', { cx: '980', cy: '450', rx: '480', ry: '440', fill: 'url(#music-starlight-nebula)' }),
          h('ellipse', { cx: '200', cy: '180', rx: '360', ry: '280', fill: 'url(#music-starlight-gold)', opacity: '0.7' }),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-starlight-stars)', opacity: '0.9' }),
          h('path', { d: 'M1055 120a78 78 0 1 0 38 132 62 62 0 1 1-38-132z', fill: '#fef3c7', opacity: '0.24' }),
          h('g', { fill: 'none', stroke: '#a78bfa', strokeOpacity: '0.16', strokeWidth: '2' },
            h('path', { d: 'M-40 560C180 420 300 640 520 500S860 380 1080 470' }),
            h('path', { d: 'M-40 630C200 500 340 700 560 570S900 460 1120 540' })),
          h('g', { opacity: '0.8' },
            h('circle', { cx: '980', cy: '450', r: '214', fill: 'none', stroke: 'url(#music-starlight-circle)', strokeWidth: '2' }),
            h('circle', { cx: '980', cy: '450', r: '190', fill: 'none', stroke: '#c4b5fd', strokeOpacity: '0.42', strokeWidth: '1', strokeDasharray: '2 8' }),
            h('circle', { cx: '980', cy: '450', r: '150', fill: 'none', stroke: '#fbbf24', strokeOpacity: '0.34', strokeWidth: '1' }),
            h('circle', { cx: '980', cy: '450', r: '82', fill: 'none', stroke: '#e9d5ff', strokeOpacity: '0.38', strokeWidth: '1' }),
            h('polygon', { points: starPoints, fill: 'none', stroke: '#fbbf24', strokeOpacity: '0.48', strokeWidth: '1.6' }),
            h('circle', { cx: '980', cy: '450', r: '10', fill: '#fbbf24', opacity: '0.4' }),
            h('g', null, runes)),
          h('g', { opacity: '0.62', fill: 'none', stroke: '#fbbf24' },
            h('circle', { cx: '210', cy: '650', r: '138', strokeOpacity: '0.32', strokeWidth: '1.5' }),
            h('circle', { cx: '210', cy: '650', r: '118', strokeOpacity: '0.24', strokeWidth: '1', strokeDasharray: '3 9' }),
            h('circle', { cx: '210', cy: '650', r: '72', strokeOpacity: '0.28', strokeWidth: '1' }),
            h('polygon', { points: starPointsSmall, stroke: '#c4b5fd', strokeOpacity: '0.42', strokeWidth: '1.2' }),
            h('circle', { cx: '210', cy: '650', r: '7', fill: '#fbbf24', stroke: 'none', opacity: '0.4' })),
          h('g', { fill: 'none', stroke: '#c4b5fd', strokeOpacity: '0.26', strokeWidth: '1.2' },
            h('path', { d: 'M150 260L240 190L330 260L420 200L520 270' }),
            h('path', { d: 'M190 610L280 550L370 620L460 570' })),
          h('g', null,
            dot('n1', 240, 190, 2.4, '#fef3c7', 0.7),
            dot('n2', 330, 260, 1.8, '#e9d5ff', 0.65),
            dot('n3', 420, 200, 2.1, '#fef3c7', 0.65),
            dot('n4', 280, 550, 1.8, '#e9d5ff', 0.6),
            dot('n5', 370, 620, 2.2, '#fef3c7', 0.6)),
          h('g', { stroke: '#fbbf24', strokeLinecap: 'round', fill: 'none', opacity: '0.38' },
            h('path', { d: 'M620 160L760 110', strokeWidth: '2' }),
            h('path', { d: 'M760 110L810 96', strokeWidth: '1', strokeOpacity: '0.6' }),
            h('path', { d: 'M420 430L520 380', strokeWidth: '1.5' })),
          h('g', null,
            sparkles.map(([x, y, size], index) => sparkle(index, x, y, size, index % 3 === 0 ? '#fbbf24' : '#e9d5ff', 0.55))),
          h('g', { fill: 'none', stroke: '#a78bfa', strokeOpacity: '0.14', strokeWidth: '1' },
            h('circle', { cx: '80', cy: '760', r: '300' }),
            h('circle', { cx: '80', cy: '760', r: '380' })))
      }

      if (theme === 'mecha') {
        const circuits = [
          'M-40 220H140V320H360V260H560', 'M-40 540H100V480H300V560H520',
          'M1240 320H1080V240H860V300H660', 'M1240 640H1100V580H900V660H720',
        ]
        const bars = [34, 52, 28, 66, 44, 72, 38, 58, 30, 62, 48, 56]
        return svg(
          defs(
            h('pattern', { id: 'music-mecha-hex', width: '64', height: '110', patternUnits: 'userSpaceOnUse' },
              h('path', { d: 'M32 0L64 18V54L32 72L0 54V18Z', fill: 'none', stroke: '#22d3ee', strokeOpacity: '0.16' }),
              h('path', { d: 'M32 72L64 90V110M32 72L0 90V110', fill: 'none', stroke: '#22d3ee', strokeOpacity: '0.12' })),
            h('pattern', { id: 'music-mecha-lines', width: '8', height: '8', patternUnits: 'userSpaceOnUse' },
              h('path', { d: 'M0 0H8', stroke: '#22d3ee', strokeOpacity: '0.07' })),
            h('pattern', { id: 'music-mecha-hazard', width: '26', height: '26', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
              h('rect', { width: '13', height: '26', fill: '#f97316', opacity: '0.18' })),
            h('linearGradient', { id: 'music-mecha-glow', x1: '0', y1: '0', x2: '1', y2: '1' },
              h('stop', { offset: '0%', stopColor: '#22d3ee', stopOpacity: '0.24' }),
              h('stop', { offset: '100%', stopColor: '#f97316', stopOpacity: '0' }))),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-mecha-hex)', opacity: '0.9' }),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-mecha-lines)', opacity: '0.8' }),
          h('g', { stroke: '#22d3ee', strokeOpacity: '0.10', strokeWidth: '1' },
            h('path', { d: 'M300 0V800M600 0V800M900 0V800' }),
            h('path', { d: 'M0 260H1200M0 520H1200' })),
          h('g', { fill: '#22d3ee', opacity: '0.06', stroke: '#22d3ee', strokeOpacity: '0.30', strokeWidth: '1.5' },
            h('path', { d: 'M-20 -20L240 -20L180 120L-20 120Z' }),
            h('path', { d: 'M1220 820L960 820L1030 660L1220 660Z' }),
            h('path', { d: 'M1220 -20L1040 -20L1100 90L1220 60Z' })),
          h('g', { fill: 'none', stroke: '#22d3ee', strokeWidth: '2', strokeLinecap: 'square', strokeOpacity: '0.45' },
            h('path', { d: 'M42 110V42H110' }),
            h('path', { d: 'M1090 42H1158V110' }),
            h('path', { d: 'M42 690V758H110' }),
            h('path', { d: 'M1090 758H1158V690' })),
          h('g', { opacity: '0.8' },
            h('circle', { cx: '980', cy: '430', r: '208', fill: 'none', stroke: '#22d3ee', strokeOpacity: '0.38', strokeWidth: '1.5' }),
            h('circle', { cx: '980', cy: '430', r: '168', fill: 'none', stroke: '#22d3ee', strokeOpacity: '0.28', strokeWidth: '1', strokeDasharray: '26 10' }),
            h('circle', { cx: '980', cy: '430', r: '110', fill: 'none', stroke: '#f97316', strokeOpacity: '0.42', strokeWidth: '1.5' }),
            h('path', { d: 'M980 200V660M750 430H1210', stroke: '#22d3ee', strokeOpacity: '0.32', strokeWidth: '1' }),
            h('path', { d: 'M840 300L900 260M1120 560L1060 600', stroke: '#f97316', strokeOpacity: '0.42', strokeWidth: '2' })),
          h('g', { fill: 'none', stroke: '#22d3ee', strokeWidth: '2', strokeLinecap: 'round', opacity: '0.55' },
            circuits.map((d, index) => h('path', { key: index, d }))),
          h('g', { fill: 'none', stroke: '#f97316', strokeWidth: '1.5', strokeLinecap: 'round', opacity: '0.38' },
            h('path', { d: 'M-40 380H80V300H220V360H380' }),
            h('path', { d: 'M1240 470H1120V540H980V480H840' })),
          h('g', { fill: '#22d3ee', opacity: '0.35' },
            dot('c1', 140, 220, 3.5, '#22d3ee', 0.5),
            dot('c2', 360, 260, 3, '#22d3ee', 0.4),
            dot('c3', 1080, 240, 3.2, '#22d3ee', 0.45),
            dot('c4', 900, 580, 3, '#f97316', 0.4)),
          h('rect', { x: '-10', y: '30', width: '260', height: '32', fill: 'url(#music-mecha-hazard)', transform: 'rotate(-8 120 46)' }),
          h('rect', { x: '980', y: '742', width: '240', height: '28', fill: 'url(#music-mecha-hazard)', opacity: '0.7', transform: 'rotate(7 1100 756)' }),
          h('g', { fill: '#22d3ee', opacity: '0.35' },
            bars.map((height, index) => h('rect', {
              key: index,
              x: String(70 + index * 20),
              y: String(740 - height),
              width: '9',
              height: String(height),
              rx: '1',
            }))),
          h('g', { fill: '#0f172a', opacity: '0.68', stroke: '#22d3ee', strokeOpacity: '0.30', strokeWidth: '1' },
            h('path', { d: 'M-20 820L60 640L210 590L330 660L360 820Z' }),
            h('path', { d: 'M60 700L210 650L300 700L280 820L80 820Z', fill: '#f97316', fillOpacity: '0.10' }),
            h('path', { d: 'M94 716L266 684', stroke: '#22d3ee', strokeOpacity: '0.85', strokeWidth: '4' }),
            h('path', { d: 'M108 746L250 722', stroke: '#f97316', strokeOpacity: '0.55', strokeWidth: '2' })),
          h('g', { fill: 'none', stroke: '#f97316', strokeOpacity: '0.42', strokeWidth: '1.5', strokeDasharray: '6 8' },
            h('circle', { cx: '1080', cy: '690', r: '88' }),
            h('circle', { cx: '1080', cy: '690', r: '52' })),
          h('g', null,
            sparkle('sp1', 560, 120, 8, '#22d3ee', 0.5),
            sparkle('sp2', 760, 680, 6, '#f97316', 0.42)))
      }

      if (theme === 'ninja') {
        const bamboo = [
          [70, 40, 1.0], [130, -30, 0.8], [1120, 30, 1.1], [1170, -40, 0.9],
        ]
        const shurikens = [[160, 170, 38, 12], [1050, 600, 34, -18], [300, 650, 24, 40]]
        const sparks = [[260, 300], [900, 220], [1080, 420], [420, 560], [760, 680]]
        const leaves = [[170, 120, 20], [210, 240, -25], [1030, 140, 160], [980, 300, 145], [150, 430, 35]]
        return svg(
          defs(
            h('radialGradient', { id: 'music-ninja-sun' },
              h('stop', { offset: '0%', stopColor: '#ef4444', stopOpacity: '0.28' }),
              h('stop', { offset: '100%', stopColor: '#ef4444', stopOpacity: '0' })),
            h('path', { id: 'music-ninja-leaf', d: 'M0 0C16-11 38-13 54 0 38 13 16 11 0 0Z' }),
            h('path', { id: 'music-ninja-shuriken', d: 'M0 -34L9 -9 34 0 9 9 0 34 -9 9 -34 0 -9 -9Z' }),
            h('pattern', { id: 'music-ninja-leaves', width: '220', height: '190', patternUnits: 'userSpaceOnUse' },
              h('use', { href: '#music-ninja-leaf', transform: 'translate(24 40) rotate(30) scale(0.5)', fill: '#4ade80', opacity: '0.16' }),
              h('use', { href: '#music-ninja-leaf', transform: 'translate(140 110) rotate(-35) scale(0.4)', fill: '#86efac', opacity: '0.12' }),
              h('use', { href: '#music-ninja-leaf', transform: 'translate(70 160) rotate(80) scale(0.3)', fill: '#22c55e', opacity: '0.12' }))),
          h('circle', { cx: '980', cy: '155', r: '116', fill: 'url(#music-ninja-sun)' }),
          h('circle', { cx: '980', cy: '155', r: '88', fill: '#ef4444', opacity: '0.24' }),
          h('rect', { width: '1200', height: '800', fill: 'url(#music-ninja-leaves)', opacity: '0.9' }),
          h('g', { fill: 'none', stroke: '#4ade80', strokeOpacity: '0.30', strokeWidth: '6', strokeLinecap: 'round' },
            bamboo.map(([x, y, scale], index) => h('g', { key: index, transform: `translate(${x} ${y}) scale(${scale})` },
              h('path', { d: 'M0 820V-40' }),
              [120, 260, 400, 540, 680].map((node, nodeIndex) => h('path', { key: nodeIndex, d: `M-18 ${node}H18` })),
              [180, 330, 480, 630].map((branch, branchIndex) => h('path', {
                key: branchIndex,
                d: `M0 ${branch}C40 ${branch - 30} 70 ${branch - 20} 100 ${branch - 60}`,
                strokeWidth: '2',
              }))))),
          h('g', null,
            leaves.map(([x, y, rotate], index) => h('use', {
              key: index,
              href: '#music-ninja-leaf',
              transform: `translate(${x} ${y}) rotate(${rotate}) scale(1.4)`,
              fill: '#22c55e',
              opacity: '0.24',
            }))),
          h('g', null,
            shurikens.map(([x, y, size, rotate], index) => h('g', {
              key: index,
              transform: `translate(${x} ${y}) rotate(${rotate}) scale(${size / 34})`,
              fill: 'none',
              stroke: '#f97316',
              strokeOpacity: '0.45',
              strokeWidth: '2',
            },
            h('path', { d: 'M0 -34L9 -9 34 0 9 9 0 34 -9 9 -34 0 -9 -9Z' }),
            h('circle', { cx: '0', cy: '0', r: '5', stroke: '#f97316', strokeOpacity: '0.55' })))),
          h('g', { fill: 'none', stroke: '#f97316', strokeOpacity: '0.20', strokeWidth: '2', strokeLinecap: 'round' },
            h('path', { d: 'M-20 300C140 220 240 340 380 260S620 180 760 280' }),
            h('path', { d: 'M1220 420C1060 340 960 460 820 380S600 320 480 420' }),
            h('path', { d: 'M-30 620C160 540 260 660 420 580S680 500 840 600' }),
            h('path', { d: 'M1220 720C1080 660 1020 760 880 700' })),
          h('g', { fill: '#94a3b8', opacity: '0.09' },
            h('circle', { cx: '260', cy: '520', r: '90' }),
            h('circle', { cx: '340', cy: '480', r: '70' }),
            h('circle', { cx: '920', cy: '700', r: '120' }),
            h('circle', { cx: '1020', cy: '660', r: '80' })),
          h('g', { fill: '#cbd5e1', opacity: '0.18', transform: 'translate(1080 690) rotate(-28)' },
            h('path', { d: 'M0 0L84 -14L98 0L84 14Z' }),
            h('rect', { x: '-34', y: '-5', width: '38', height: '10', rx: '4' }),
            h('circle', { cx: '-40', cy: '0', r: '11', fill: 'none', stroke: '#fb923c', strokeWidth: '2' })),
          h('g', { fill: 'none', stroke: '#ef4444', strokeOpacity: '0.30', strokeWidth: '2' },
            h('rect', { x: '90', y: '540', width: '58', height: '58', rx: '3' }),
            h('path', { d: 'M119 552V586M103 569H135' })),
          h('g', null,
            sparks.map(([x, y], index) => h('g', { key: index },
              h('circle', { cx: x, cy: y, r: '2', fill: '#fb923c', opacity: '0.55' }),
              h('circle', { cx: x, cy: y, r: '9', fill: '#ef4444', opacity: '0.08' })))),
          h('g', null,
            sparkle('sp1', 520, 140, 8, '#fb923c', 0.45),
            sparkle('sp2', 700, 500, 6, '#f97316', 0.4)))
      }

      return null
    })

    class BackdropBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { failed: false }
      }

      static getDerivedStateFromError() {
        return { failed: true }
      }

      componentDidCatch(error, info) {
        console.error('[dsh-music] theme artwork failed', error, info?.componentStack ?? '')
      }

      render() {
        return this.state.failed ? null : this.props.children
      }
    }

    class MusicCrashBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null, retried: false }
        this.retryTimer = null
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      componentDidCatch(error, info) {
        console.error('[dsh-music] player UI crashed', error, info?.componentStack ?? '')
        // A transient render error (for example a race while switching tracks)
        // should recover without forcing the user to restart DSH.
        if (!this.state.retried) {
          this.setState({ retried: true })
          this.retryTimer = setTimeout(() => {
            this.retryTimer = null
            this.setState({ error: null })
          }, 700)
        }
      }

      componentWillUnmount() {
        if (this.retryTimer !== null) clearTimeout(this.retryTimer)
      }

      render() {
        if (this.state.error === null) return this.props.children
        const { tr, closePanel } = this.props
        return h('div', { className: 'dsh-music-crash', role: 'alert' },
          h('div', { className: 'dsh-music-crash-card' },
            h('h2', { className: 'dsh-music-crash-title' }, tr('crashTitle')),
            h('p', { className: 'dsh-music-crash-text' }, tr('crashText')),
            h('pre', { className: 'dsh-music-crash-detail' }, String(this.state.error?.message || this.state.error)),
            h('div', { className: 'dsh-music-crash-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-music-btn dsh-music-btn-primary',
                onClick: () => { this.setState({ error: null }) },
              }, tr('crashRetry')),
              h('button', {
                type: 'button',
                className: 'dsh-music-btn',
                onClick: () => { if (typeof closePanel === 'function') closePanel() },
              }, tr('crashClose')))))
      }
    }

    function MusicPage(props) {      const { player, tr, closePanel } = props
      const state = React.useSyncExternalStore(player.subscribe, player.getSnapshot, player.getSnapshot)
      const fileRef = React.useRef(null)
      const [url, setUrl] = React.useState('')
      const [menu, setMenu] = React.useState(null)
      const [editor, setEditor] = React.useState(null)
      const [editTitle, setEditTitle] = React.useState('')
      const [editArtist, setEditArtist] = React.useState('')
      const [saving, setSaving] = React.useState(false)
      const [editorError, setEditorError] = React.useState('')
      const [deleteTarget, setDeleteTarget] = React.useState(null)
      const [deleting, setDeleting] = React.useState(false)
      const [deleteError, setDeleteError] = React.useState('')
      const [scrub, setScrub] = React.useState(null)
      const scrubRef = React.useRef(null)
      const finishScrubRef = React.useRef(() => {})
      const [lyricsOpen, setLyricsOpen] = React.useState(false)
      const lyricsBodyRef = React.useRef(null)
      const activeLyricRef = React.useRef(null)
      const lyricScrollFrameRef = React.useRef(0)
      const [lyricIndex, setLyricIndex] = React.useState(-1)
      const [lyricOffset, setLyricOffset] = React.useState(0)
      const [themeOpen, setThemeOpen] = React.useState(false)
      const [lyricsPickerOpen, setLyricsPickerOpen] = React.useState(false)
      const [lyricsQuery, setLyricsQuery] = React.useState('')
      const [lyricsCandidates, setLyricsCandidates] = React.useState([])
      const [lyricsCandidatesStatus, setLyricsCandidatesStatus] = React.useState('idle')
      const [lyricsCandidatesError, setLyricsCandidatesError] = React.useState('')
      const [lyricsPickBusy, setLyricsPickBusy] = React.useState(null)
      const lyricsSearchSeq = React.useRef(0)
      const lyricVersionRef = React.useRef(new Map())

      const current = state.tracks.find(track => track.id === state.currentId) ?? null
      const lyrics = state.lyrics
      const lyricLines = React.useMemo(
        () => (lyrics && Array.isArray(lyrics.lines) ? lyrics.lines : []),
        [lyrics],
      )
      const lyricSynced = lyrics?.synced === true && lyricLines.length > 0
      const plainLines = React.useMemo(() => {
        if (lyricSynced || typeof lyrics?.plain !== 'string' || lyrics.plain.trim() === '') return []
        return lyrics.plain.split('\n').map(line => line.trim()).filter(Boolean)
      }, [lyrics, lyricSynced])
      const lyricsLines = React.useMemo(
        () => lyricSynced ? lyricLines : plainLines.map(text => ({ text, time: null })),
        [lyricSynced, lyricLines, plainLines],
      )
      const activeLyric = !lyricSynced
        ? -1
        : scrub !== null
          ? activeLyricIndex(lyricLines, scrub.value + lyricOffset)
          : state.playing
            ? lyricIndex
            : activeLyricIndex(lyricLines, state.currentTime + lyricOffset)
      const currentLyricText = current === null
        ? tr('lyricsEmpty')
        : state.lyricsStatus === 'idle' || state.lyricsStatus === 'loading'
          ? tr('lyricsLoading')
          : state.lyricsStatus === 'error'
            ? tr('lyricsError')
            : lyricSynced
              ? (activeLyric >= 0 ? lyricLines[activeLyric].text : '♪')
              : lyrics?.instrumental
                ? tr('lyricsInstrumental')
                : plainLines.length > 0
                  ? tr('lyricsUnsynced')
                  : tr('lyricsEmpty')

      const seekLyric = React.useCallback(time => {
        player.seek(Math.max(0, time - lyricOffset))
      }, [player, lyricOffset])
      const lyricOffsetKey = state.currentId === null ? null : `dsh-music:lyric-offset:${state.currentId}`
      const lyricOffsetLabel = `${lyricOffset > 0 ? '+' : ''}${lyricOffset.toFixed(1)}s`
      const adjustLyricOffset = delta => {
        setLyricOffset(previous => {
          const next = clamp(Math.round((previous + delta) * 10) / 10, -5, 5)
          if (lyricOffsetKey !== null) {
            try { localStorage.setItem(lyricOffsetKey, String(next)) } catch { /* Ignore storage failures. */ }
          }
          return next
        })
      }
      const resetLyricOffset = () => {
        if (lyricOffsetKey !== null) {
          try { localStorage.removeItem(lyricOffsetKey) } catch { /* Ignore storage failures. */ }
        }
        setLyricOffset(0)
      }
      const stopLyricScroll = React.useCallback(() => {
        cancelAnimationFrame(lyricScrollFrameRef.current)
      }, [])

      React.useEffect(() => {
        if (state.currentId === null) {
          setLyricOffset(0)
          return
        }
        let next = 0
        try {
          const raw = localStorage.getItem(`dsh-music:lyric-offset:${state.currentId}`)
          if (raw !== null) {
            const parsed = Number(raw)
            if (Number.isFinite(parsed)) next = clamp(parsed, -5, 5)
          }
        } catch {
          next = 0
        }
        setLyricOffset(next)
      }, [state.currentId])

      React.useEffect(() => {
        if (!current || !lyrics) return
        const versionKey = `${lyrics.source ?? ''}:${lyrics.providerId ?? ''}`
        if (versionKey === ':' || versionKey === '') return
        const previous = lyricVersionRef.current.get(current.id)
        lyricVersionRef.current.set(current.id, versionKey)
        if (previous === undefined || previous === versionKey) return
        // A different lyric version has its own timeline. Do not carry an old
        // offset into it and make a correct lyric look misaligned.
        try { localStorage.removeItem(`dsh-music:lyric-offset:${current.id}`) } catch { /* Ignore storage failures. */ }
        setLyricOffset(0)
      }, [lyrics, current])

      const closeLyricsPicker = () => {
        if (lyricsPickBusy !== null) return
        lyricsSearchSeq.current += 1
        setLyricsPickerOpen(false)
        setLyricsCandidatesError('')
      }

      const loadLyricCandidates = async (query, id) => {
        if (!id) return
        const seq = ++lyricsSearchSeq.current
        setLyricsCandidatesStatus('loading')
        setLyricsCandidatesError('')
        try {
          const data = await player.fetchLyricCandidates(id, query)
          if (seq !== lyricsSearchSeq.current) return
          setLyricsCandidates(Array.isArray(data.candidates) ? data.candidates : [])
          setLyricsCandidatesStatus('ready')
        } catch (error) {
          if (seq !== lyricsSearchSeq.current) return
          setLyricsCandidates([])
          setLyricsCandidatesStatus('error')
          setLyricsCandidatesError(errorText(tr, error) || tr('lyricsCandidateError'))
        }
      }

      const openLyricsPicker = () => {
        if (!current) return
        const query = [current.title, current.artist].filter(Boolean).join(' ').trim()
        setLyricsQuery(query)
        setLyricsCandidates([])
        setLyricsCandidatesError('')
        setLyricsPickerOpen(true)
        void loadLyricCandidates(query, current.id)
      }

      const selectLyricCandidate = async candidate => {
        if (!current || lyricsPickBusy !== null) return
        const id = current.id
        const key = `${candidate.source}:${candidate.providerId}`
        setLyricsPickBusy(key)
        setLyricsCandidatesError('')
        try {
          await player.selectLyricVersion(id, candidate)
          try { localStorage.removeItem(`dsh-music:lyric-offset:${id}`) } catch { /* Ignore storage failures. */ }
          setLyricOffset(0)
          setLyricsPickerOpen(false)
          await player.loadLyrics(id, true)
          player.notify('ok', tr('lyricsSwitched'))
        } catch (error) {
          setLyricsCandidatesError(errorText(tr, error) || tr('lyricsCandidateError'))
        } finally {
          setLyricsPickBusy(null)
        }
      }

      const resetLyricsAuto = async () => {
        if (!current || lyricsPickBusy !== null) return
        const id = current.id
        setLyricsPickBusy('reset')
        setLyricsCandidatesError('')
        try {
          await player.resetLyricVersion(id)
          try { localStorage.removeItem(`dsh-music:lyric-offset:${id}`) } catch { /* Ignore storage failures. */ }
          setLyricOffset(0)
          setLyricsPickerOpen(false)
          await player.loadLyrics(id, true)
          player.notify('ok', tr('lyricsResetAutoDone'))
        } catch (error) {
          setLyricsCandidatesError(errorText(tr, error) || tr('lyricsResetError'))
        } finally {
          setLyricsPickBusy(null)
        }
      }

      React.useEffect(() => {
        void player.refreshLibrary()
      }, [player])

      React.useEffect(() => {
        if (menu === null && editor === null && !lyricsOpen && !themeOpen && deleteTarget === null && !lyricsPickerOpen) return
        const onKey = event => {
          if (event.key !== 'Escape') return
          if (editor !== null) {
            if (!saving) setEditor(null)
          } else if (deleteTarget !== null) {
            if (!deleting) setDeleteTarget(null)
          } else if (menu !== null) {
            setMenu(null)
          } else if (lyricsPickerOpen) {
            if (lyricsPickBusy === null) setLyricsPickerOpen(false)
          } else if (themeOpen) {
            setThemeOpen(false)
          } else {
            setLyricsOpen(false)
          }
        }
        window.addEventListener('keydown', onKey)
        return () => { window.removeEventListener('keydown', onKey) }
      }, [menu, editor, saving, lyricsOpen, themeOpen, deleteTarget, deleting, lyricsPickerOpen, lyricsPickBusy])

      React.useEffect(() => {
        scrubRef.current = null
        setScrub(null)
      }, [state.currentId])

      React.useEffect(() => {
        lyricsSearchSeq.current += 1
        setLyricsPickerOpen(false)
        setLyricsCandidates([])
        setLyricsCandidatesStatus('idle')
        setLyricsCandidatesError('')
        setLyricsPickBusy(null)
      }, [state.currentId])

      React.useEffect(() => {
        if (scrub === null) return
        const stop = () => { finishScrubRef.current() }
        window.addEventListener('pointerup', stop, true)
        window.addEventListener('pointercancel', stop, true)
        window.addEventListener('blur', stop)
        return () => {
          window.removeEventListener('pointerup', stop, true)
          window.removeEventListener('pointercancel', stop, true)
          window.removeEventListener('blur', stop)
        }
      }, [scrub])

      React.useEffect(() => {
        if (!lyricsOpen || activeLyric < 0) return
        const body = lyricsBodyRef.current
        const line = activeLyricRef.current
        if (body === null || line === null) return
        const bodyRect = body.getBoundingClientRect()
        const lineRect = line.getBoundingClientRect()
        const target = body.scrollTop + (lineRect.top - bodyRect.top) - body.clientHeight / 2 + lineRect.height / 2
        const start = body.scrollTop
        const distance = target - start
        if (Math.abs(distance) < 2) return
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          body.scrollTop = target
          return
        }
        cancelAnimationFrame(lyricScrollFrameRef.current)
        const started = performance.now()
        const duration = Math.min(420, Math.max(160, Math.abs(distance) * 0.45))
        const step = now => {
          const progress = Math.min(1, (now - started) / duration)
          const eased = 1 - Math.pow(1 - progress, 3)
          body.scrollTop = start + distance * eased
          if (progress < 1) lyricScrollFrameRef.current = requestAnimationFrame(step)
        }
        lyricScrollFrameRef.current = requestAnimationFrame(step)
        return () => cancelAnimationFrame(lyricScrollFrameRef.current)
      }, [lyricsOpen, activeLyric, state.currentId])

      React.useEffect(() => {
        if (!lyricSynced || lyricLines.length === 0) {
          setLyricIndex(-1)
          return
        }
        // While paused, currentTime is authoritative and the UI re-renders on
        // seek. The frame loop is only needed during actual playback.
        if (!state.playing) return
        let frame = 0
        let last = Number.NaN
        const tick = () => {
          const index = activeLyricIndex(lyricLines, player.getCurrentTime() + lyricOffset)
          if (index !== last) {
            last = index
            setLyricIndex(index)
          }
          frame = window.requestAnimationFrame(tick)
        }
        frame = window.requestAnimationFrame(tick)
        return () => window.cancelAnimationFrame(frame)
      }, [lyricSynced, lyricLines, state.currentId, state.playing, player, lyricOffset])

      const openTrackMenu = React.useCallback((track, event) => {
        setMenu({ id: track.id, x: event.clientX, y: event.clientY })
      }, [])

      const openEditor = React.useCallback(track => {
        setMenu(null)
        setEditor({ id: track.id, customized: Boolean(track.customized) })
        setEditTitle(track.title || track.name || '')
        setEditArtist(track.artist || '')
        setEditorError('')
      }, [])

      const closeEditor = () => {
        if (saving) return
        setEditor(null)
        setEditorError('')
      }

      const openDelete = React.useCallback(track => {
        setMenu(null)
        setDeleteError('')
        setDeleteTarget(track)
      }, [])

      const closeDelete = () => {
        if (deleting) return
        setDeleteTarget(null)
        setDeleteError('')
      }

      const confirmDelete = async () => {
        if (deleteTarget === null || deleting) return
        setDeleting(true)
        setDeleteError('')
        const result = await player.deleteTrack(deleteTarget.id)
        setDeleting(false)
        if (result.ok) setDeleteTarget(null)
        else setDeleteError(result.error || tr('deleteFailed'))
      }

      const saveEditor = async event => {
        event.preventDefault()
        if (editor === null || saving) return
        const title = editTitle.trim()
        if (title === '') {
          setEditorError(tr('editTitleRequired'))
          return
        }
        setSaving(true)
        setEditorError('')
        const result = await player.updateMetadata(editor.id, { title, artist: editArtist.trim() })
        setSaving(false)
        if (result.ok) setEditor(null)
        else setEditorError(result.error || tr('saveFailed'))
      }

      const resetEditor = async () => {
        if (editor === null || saving) return
        setSaving(true)
        setEditorError('')
        const result = await player.updateMetadata(editor.id, { reset: true })
        setSaving(false)
        if (result.ok) setEditor(null)
        else setEditorError(result.error || tr('saveFailed'))
      }

      const busy = state.busy
      const knownDuration = current && Number.isFinite(current.durationSec) && current.durationSec > 0 ? current.durationSec : 0
      const duration = Number.isFinite(state.duration) && state.duration > 0 ? state.duration : knownDuration
      const busyText = busy
        ? (busy.kind === 'bili'
          ? tr('biliDownloading')
          : tr('importing', { done: busy.done ?? 1, total: busy.total ?? 1, name: busy.name ?? '' }))
        : ''
      const scrubValue = scrub !== null ? scrub.value : Math.min(state.currentTime, duration || 0)
      const scrubProgress = duration > 0 ? clamp((scrubValue / duration) * 100, 0, 100) : 0

      const beginScrub = event => {
        if (!current) return
        if (event && typeof event.button === 'number' && event.button !== 0) return
        const wasPlaying = state.playing
        if (wasPlaying) player.pause()
        const next = { value: Math.min(state.currentTime, duration), wasPlaying }
        scrubRef.current = next
        setScrub(next)
      }

      const changeScrub = event => {
        const value = Number(event.target.value)
        if (scrubRef.current !== null) {
          const next = { ...scrubRef.current, value }
          scrubRef.current = next
          setScrub(next)
          return
        }
        player.seek(value)
      }

      const finishScrub = () => {
        const pending = scrubRef.current
        if (pending === null) return
        scrubRef.current = null
        setScrub(null)
        player.seek(pending.value)
        if (pending.wasPlaying) void player.resume()
      }
      finishScrubRef.current = finishScrub

      const onPickFiles = () => {
        if (fileRef.current) fileRef.current.click()
      }

      const onFiles = event => {
        const files = event.target.files
        void player.importFiles(files)
        event.target.value = ''
      }

      const onSubmit = event => {
        event.preventDefault()
        if (busy) return
        void player.downloadBilibili(url).then(ok => {
          if (ok) setUrl('')
        })
      }

      const onPaste = async () => {
        try {
          const text = await navigator.clipboard.readText()
          if (typeof text === 'string' && text.trim() !== '') setUrl(text.trim())
        } catch {
          /* Clipboard access may be unavailable or denied; the input still accepts Ctrl+V. */
        }
      }

      const modes = [
        { id: 'sequence', label: tr('modeSequence'), icon: h(IconList, { size: 13 }) },
        { id: 'shuffle', label: tr('modeShuffle'), icon: h(IconShuffle, { size: 13 }) },
        { id: 'repeat-one', label: tr('modeRepeatOne'), icon: h(IconRepeatOne, { size: 13 }) },
      ]

      const rows = state.tracks.map((track, index) => h('li', { key: track.id, className: 'dsh-music-track-item' },
        h(TrackRow, {
          track,
          index,
          active: track.id === state.currentId,
          playing: state.playing,
          player,
          onOpenMenu: openTrackMenu,
        })))

      const menuTrack = menu !== null ? (state.tracks.find(track => track.id === menu.id) ?? null) : null
      const menuLeft = menu !== null ? clamp(menu.x, 8, Math.max(8, window.innerWidth - 220)) : 0
      const menuTop = menu !== null ? clamp(menu.y, 8, Math.max(8, window.innerHeight - 118)) : 0

      const renderTrackMenu = () => {
        if (menu === null || menuTrack === null) return null
        return h('div', {
          className: 'dsh-music-menu-backdrop',
          onPointerDown: () => { setMenu(null) },
        },
        h('div', {
          className: 'dsh-music-menu',
          style: { left: menuLeft, top: menuTop },
          role: 'menu',
          onPointerDown: event => { event.stopPropagation() },
        },
        h('button', {
          type: 'button',
          className: 'dsh-music-menu-item',
          role: 'menuitem',
          autoFocus: true,
          onClick: () => { openEditor(menuTrack) },
        }, h(IconPencil, { size: 15 }), h('span', null, tr('editInfo'))),
        h('button', {
          type: 'button',
          className: 'dsh-music-menu-item dsh-music-menu-item-danger',
          role: 'menuitem',
          onClick: () => { openDelete(menuTrack) },
        }, h(IconTrash, { size: 15 }), h('span', null, tr('deleteTrack')))))
      }

      const renderEditDialog = () => {
        if (editor === null) return null
        const titleField = h('label', { className: 'dsh-music-field' },
          h('span', null, tr('editTitleLabel')),
          h('input', {
            className: 'dsh-music-input',
            value: editTitle,
            maxLength: 200,
            autoFocus: true,
            disabled: saving,
            onChange: event => { setEditTitle(event.target.value) },
          }))
        const artistField = h('label', { className: 'dsh-music-field' },
          h('span', null, tr('editArtistLabel')),
          h('input', {
            className: 'dsh-music-input',
            value: editArtist,
            maxLength: 100,
            placeholder: tr('editArtistPlaceholder'),
            disabled: saving,
            onChange: event => { setEditArtist(event.target.value) },
          }))
        const errorNode = editorError === ''
          ? null
          : h('p', { className: 'dsh-music-dialog-error', role: 'alert' }, editorError)
        const resetButton = editor.customized
          ? h('button', {
            type: 'button',
            className: 'dsh-music-btn',
            disabled: saving,
            onClick: resetEditor,
          }, tr('resetAuto'))
          : h('span', null)
        const cancelButton = h('button', {
          type: 'button',
          className: 'dsh-music-btn',
          disabled: saving,
          onClick: closeEditor,
        }, tr('cancel'))
        const saveButton = h('button', {
          type: 'submit',
          className: 'dsh-music-btn dsh-music-btn-primary',
          disabled: saving || editTitle.trim() === '',
        }, saving ? h(Spinner) : null, h('span', null, saving ? tr('saving') : tr('save')))
        const actions = h('div', { className: 'dsh-music-dialog-actions' },
          resetButton,
          h('div', { className: 'dsh-music-dialog-buttons' }, cancelButton, saveButton))
        const form = h('form', { onSubmit: saveEditor }, titleField, artistField, errorNode, actions)
        return h('div', {
          className: 'dsh-music-modal-overlay',
          onPointerDown: event => {
            if (event.target === event.currentTarget) closeEditor()
          },
        },
        h('div', {
          className: 'dsh-music-dialog',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dsh-music-edit-title',
        },
        h('h2', { id: 'dsh-music-edit-title', className: 'dsh-music-dialog-title' }, tr('editInfo')),
        h('p', { className: 'dsh-music-dialog-note' }, tr('editDialogNote')),
        form))
      }

      const renderDeleteDialog = () => {
        if (deleteTarget === null) return null
        return h('div', {
          className: 'dsh-music-modal-overlay',
          onPointerDown: event => {
            if (event.target === event.currentTarget) closeDelete()
          },
        },
        h('div', {
          className: 'dsh-music-dialog',
          role: 'alertdialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dsh-music-delete-title',
        },
        h('h2', { id: 'dsh-music-delete-title', className: 'dsh-music-dialog-title' }, tr('deleteTrackTitle')),
        h('p', { className: 'dsh-music-dialog-note dsh-music-dialog-note-danger' }, tr('deleteTrackWarning')),
        h('div', { className: 'dsh-music-delete-info' },
          h('div', { className: 'dsh-music-delete-name' }, trackTitle(deleteTarget)),
          h('div', { className: 'dsh-music-delete-file' }, tr('deleteTrackFile', { file: deleteTarget.rel }))),
        deleteError === ''
          ? null
          : h('p', { className: 'dsh-music-dialog-error', role: 'alert' }, deleteError),
        h('div', { className: 'dsh-music-dialog-actions' },
          h('div', { className: 'dsh-music-dialog-buttons' },
            h('button', {
              type: 'button',
              className: 'dsh-music-btn',
              autoFocus: true,
              disabled: deleting,
              onClick: closeDelete,
            }, tr('deleteTrackCancel')),
            h('button', {
              type: 'button',
              className: 'dsh-music-btn dsh-music-btn-danger',
              disabled: deleting,
              onClick: () => { void confirmDelete() },
            }, deleting ? h(Spinner) : null, h('span', null, deleting ? tr('deleting') : tr('deleteTrackConfirm')))))))
      }

      const retryLyrics = () => {
        if (current) void player.loadLyrics(current.id, true)
      }

      const renderLyricsView = () => {
        if (!lyricsOpen) return null
        const source = lyrics?.source === 'qq' ? 'QQ音乐' : lyrics?.source === 'lrclib' ? 'LRCLIB' : ''
        const matchedArtist = typeof lyrics?.matchedArtist === 'string' ? lyrics.matchedArtist.trim() : ''
        const matchedTitle = typeof lyrics?.matchedTitle === 'string' ? lyrics.matchedTitle.trim() : ''
        const subline = [
          source !== '' ? tr('lyricsSource', { source }) : tr('lyricsNoSource'),
          matchedTitle !== '' || matchedArtist !== ''
            ? tr('lyricsMatched', { artist: matchedArtist, title: matchedTitle })
            : '',
          lyrics?.manual === true ? tr('lyricsManual') : '',
        ].filter(Boolean).join(' · ')
        const retryButton = h('button', {
          type: 'button',
          className: 'dsh-music-btn',
          onClick: retryLyrics,
        }, tr('lyricsRetry'))
        let content
        if (state.lyricsStatus === 'idle' || state.lyricsStatus === 'loading') {
          content = h('div', { className: 'dsh-music-lyrics-state' },
            h(Spinner), h('span', null, tr('lyricsLoading')))
        } else if (state.lyricsStatus === 'error') {
          content = h('div', { className: 'dsh-music-lyrics-state' },
            h('p', { className: 'dsh-music-lyrics-state-text' }, state.lyricsError || tr('lyricsError')),
            retryButton)
        } else if (lyricsLines.length === 0) {
          content = h('div', { className: 'dsh-music-lyrics-state' },
            h('p', { className: 'dsh-music-lyrics-state-text' },
              lyrics?.instrumental ? tr('lyricsInstrumental') : tr('lyricsEmpty')),
            retryButton)
        } else {
          content = h('div', {
            className: 'dsh-music-lyrics-body',
            ref: lyricsBodyRef,
            onWheel: stopLyricScroll,
            onPointerDown: stopLyricScroll,
          },
            h(LyricsLines, {
              lines: lyricsLines,
              active: activeLyric,
              synced: lyricSynced,
              onSeek: seekLyric,
              activeRef: activeLyricRef,
            }),
            !lyricSynced && plainLines.length > 0
              ? h('p', { className: 'dsh-music-lyrics-note' }, tr('lyricsUnsynced'))
              : null)
        }
        const offsetTools = lyricSynced
          ? h('div', { className: 'dsh-music-lyrics-tools', title: tr('lyricsOffsetHint') },
            h('span', { className: 'dsh-music-lyrics-tools-label' },
              tr('lyricsOffset', { value: lyricOffsetLabel })),
            h('button', {
              type: 'button',
              className: 'dsh-music-lyrics-tool-btn',
              onClick: () => { adjustLyricOffset(0.5) },
            }, tr('lyricsEarlier')),
            h('button', {
              type: 'button',
              className: 'dsh-music-lyrics-tool-btn',
              onClick: () => { adjustLyricOffset(-0.5) },
            }, tr('lyricsLater')),
            lyricOffset !== 0
              ? h('button', {
                type: 'button',
                className: 'dsh-music-lyrics-tool-btn',
                onClick: resetLyricOffset,
              }, tr('lyricsOffsetReset'))
              : null)
          : null
        return h('div', {
          className: 'dsh-music-lyrics-overlay',
          onPointerDown: event => {
            if (event.target === event.currentTarget) setLyricsOpen(false)
          },
        },
        h('div', { className: 'dsh-music-lyrics-backdrop', 'aria-hidden': 'true' },
          h(BackdropBoundary, { key: `lyrics-${state.theme}` },
            h(ThemeBackdrop, { theme: state.theme }))),
        h('div', {
          className: 'dsh-music-lyrics-panel',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': tr('lyricsView'),
        },
        h('div', { className: 'dsh-music-lyrics-head' },
          h('div', { className: 'dsh-music-lyrics-heading' },
            h('div', { className: 'dsh-music-lyrics-title' }, current ? trackTitle(current) : tr('title')),
            h('div', { className: 'dsh-music-lyrics-sub' }, subline)),
          h('div', { className: 'dsh-music-lyrics-head-actions' },
            h('button', {
              type: 'button',
              className: 'dsh-music-btn dsh-music-lyrics-pick-btn',
              disabled: current === null,
              onClick: openLyricsPicker,
            }, tr('lyricsPick')),
            h('button', {
              type: 'button',
              className: 'dsh-music-icon-btn',
              autoFocus: true,
              title: tr('lyricsClose'),
              'aria-label': tr('lyricsClose'),
              onClick: () => { setLyricsOpen(false) },
            }, h(IconClose, { size: 16 })))),
        content,
        offsetTools))
      }

      const renderLyricsPicker = () => {
        if (!lyricsPickerOpen || current === null) return null
        const audioDuration = Number.isFinite(current.durationSec) && current.durationSec > 0
          ? current.durationSec
          : state.duration
        const currentKey = state.lyrics && state.lyrics.providerId
          ? `${state.lyrics.source}:${state.lyrics.providerId}`
          : null
        const currentManual = state.lyrics?.manual === true
        let body = null
        if (lyricsCandidatesStatus === 'loading') {
          body = h('div', { className: 'dsh-music-lyrics-picker-state' },
            h(Spinner), h('span', null, tr('lyricsCandidateLoading')))
        } else if (lyricsCandidatesStatus === 'error') {
          body = h('div', { className: 'dsh-music-lyrics-picker-state' },
            h('p', null, lyricsCandidatesError || tr('lyricsCandidateError')))
        } else if (lyricsCandidates.length === 0) {
          body = h('div', { className: 'dsh-music-lyrics-picker-state' },
            h('p', null, tr('lyricsCandidateEmpty')))
        } else {
          body = h('div', { className: 'dsh-music-lyric-candidate-list' },
            lyricsCandidates.map(candidate => {
              const key = `${candidate.source}:${candidate.providerId}`
              const active = currentKey !== null && key === currentKey
              const sourceLabel = candidate.source === 'qq' ? 'QQ音乐' : candidate.source === 'lrclib' ? 'LRCLIB' : String(candidate.source)
              const duration = Number(candidate.duration) || 0
              const delta = audioDuration > 0 && duration > 0 ? Math.abs(duration - audioDuration) : null
              const near = delta !== null && delta <= 2
              const syncedLabel = candidate.synced === true
                ? tr('lyricsCandidateSynced')
                : candidate.synced === false
                  ? tr('lyricsCandidateUnsynced')
                  : tr('lyricsCandidateUnknown')
              return h('button', {
                key,
                type: 'button',
                className: `dsh-music-lyric-candidate${active ? ' dsh-music-lyric-candidate-active' : ''}`,
                disabled: lyricsPickBusy !== null,
                onClick: () => { void selectLyricCandidate(candidate) },
              },
              h('div', { className: 'dsh-music-lyric-candidate-main' },
                h('div', { className: 'dsh-music-lyric-candidate-title' },
                  candidate.title,
                  active ? h('span', { className: 'dsh-music-lyric-candidate-badge' }, tr('lyricsCandidateCurrent')) : null),
                h('div', { className: 'dsh-music-lyric-candidate-artist' },
                  [candidate.artist, candidate.album].filter(Boolean).join(' · '))),
              h('div', { className: 'dsh-music-lyric-candidate-meta' },
                h('span', { className: 'dsh-music-lyric-candidate-source' }, sourceLabel),
                h('span', null, duration > 0 ? formatTime(duration) : '—'),
                delta !== null
                  ? h('span', { className: near ? 'dsh-music-lyric-candidate-near' : 'dsh-music-lyric-candidate-far' },
                    near ? tr('lyricsCandidateNear') : tr('lyricsCandidateDiff', { diff: delta.toFixed(1) }))
                  : null,
                h('span', { className: `dsh-music-lyric-candidate-sync${candidate.synced === false ? ' is-missing' : ''}` }, syncedLabel),
                lyricsPickBusy === key ? h(Spinner) : null))
            }))
        }
        const errorBanner = lyricsCandidatesStatus !== 'error' && lyricsCandidatesError !== ''
          ? h('p', { className: 'dsh-music-lyrics-picker-error', role: 'alert' }, lyricsCandidatesError)
          : null
        return h('div', {
          className: 'dsh-music-lyrics-picker-overlay',
          onPointerDown: event => {
            if (event.target === event.currentTarget && lyricsPickBusy === null) {
              lyricsSearchSeq.current += 1
              setLyricsPickerOpen(false)
            }
          },
        },
        h('div', {
          className: 'dsh-music-lyrics-picker',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': tr('lyricsPickerTitle'),
        },
        h('div', { className: 'dsh-music-lyrics-picker-head' },
          h('div', null,
            h('h2', { className: 'dsh-music-lyrics-picker-title' }, tr('lyricsPickerTitle')),
            h('p', { className: 'dsh-music-lyrics-picker-sub' },
              tr('lyricsPickerHint', { duration: audioDuration > 0 ? formatTime(audioDuration) : '—' })),
            h('p', { className: 'dsh-music-lyrics-picker-track' }, trackTitle(current))),
          h('button', {
            type: 'button',
            className: 'dsh-music-icon-btn',
            title: tr('dismiss'),
            'aria-label': tr('dismiss'),
            disabled: lyricsPickBusy !== null,
            onClick: closeLyricsPicker,
          }, h(IconClose, { size: 16 }))),
        h('form', {
          className: 'dsh-music-lyrics-picker-search',
          onSubmit: event => {
            event.preventDefault()
            if (lyricsPickBusy !== null) return
            void loadLyricCandidates(lyricsQuery, current.id)
          },
        },
        h('input', {
          className: 'dsh-music-input',
          value: lyricsQuery,
          autoFocus: true,
          placeholder: tr('lyricsSearchPlaceholder'),
          disabled: lyricsPickBusy !== null,
          onChange: event => { setLyricsQuery(event.target.value) },
        }),
        h('button', {
          type: 'submit',
          className: 'dsh-music-btn',
          disabled: lyricsPickBusy !== null || lyricsQuery.trim() === '',
        }, tr('lyricsSearch'))),
        h('p', { className: 'dsh-music-lyrics-picker-note' }, tr('lyricsPickerNote')),
        errorBanner,
        body,
        currentManual
          ? h('div', { className: 'dsh-music-lyrics-picker-foot' },
            h('button', {
              type: 'button',
              className: 'dsh-music-btn',
              disabled: lyricsPickBusy !== null,
              onClick: () => { void resetLyricsAuto() },
            }, tr('lyricsResetAuto')))
          : null))
      }

      const renderThemePicker = () => {
        if (!themeOpen) return null
        const visibleThemes = THEME_OPTIONS.filter(theme => !state.hiddenThemes.includes(theme.id))
        const canRemove = visibleThemes.length > 1
        const cards = visibleThemes.map(theme => h('div', {
          key: theme.id,
          className: `dsh-music-theme-card${state.theme === theme.id ? ' dsh-music-theme-card-active' : ''}`,
        },
        h('button', {
          type: 'button',
          className: 'dsh-music-theme-pick',
          'aria-pressed': state.theme === theme.id ? 'true' : 'false',
          onClick: () => {
            player.setTheme(theme.id)
            setThemeOpen(false)
          },
        },
        h('span', { className: 'dsh-music-theme-swatches' },
          theme.swatch.map((color, index) => h('span', {
            key: index,
            className: 'dsh-music-theme-swatch',
            style: { background: color },
          }))),
        h('span', { className: 'dsh-music-theme-name' }, tr(theme.label)),
        state.theme === theme.id ? h(IconCheck, { size: 15 }) : null),
        canRemove
          ? h('button', {
            type: 'button',
            className: 'dsh-music-theme-remove',
            title: tr('themeRemove'),
            'aria-label': tr('themeRemove'),
            onClick: () => { player.hideTheme(theme.id) },
          }, h(IconTrash, { size: 14 }))
          : null))
        const foot = state.hiddenThemes.length > 0
          ? h('div', { className: 'dsh-music-theme-foot' },
            h('span', { className: 'dsh-music-theme-foot-text' }, tr('themeRemoveHint')),
            h('button', {
              type: 'button',
              className: 'dsh-music-btn',
              onClick: () => { player.restoreThemes() },
            }, tr('themeRestore')))
          : null
        return h('div', {
          className: 'dsh-music-theme-overlay',
          onPointerDown: event => {
            if (event.target === event.currentTarget) setThemeOpen(false)
          },
        },
        h('div', {
          className: 'dsh-music-theme-panel',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': tr('themeTitle'),
        },
        h('div', { className: 'dsh-music-theme-head' },
          h('div', null,
            h('h2', { className: 'dsh-music-theme-title' }, tr('themeTitle')),
            h('p', { className: 'dsh-music-theme-hint' }, tr('themeHint'))),
          h('button', {
            type: 'button',
            className: 'dsh-music-icon-btn',
            autoFocus: true,
            title: tr('dismiss'),
            'aria-label': tr('dismiss'),
            onClick: () => { setThemeOpen(false) },
          }, h(IconClose, { size: 16 }))),
        h('div', { className: 'dsh-music-theme-grid' }, cards),
        foot))
      }

      return h('div', { className: 'dsh-music-page', 'data-music-theme': state.theme },
        h('div', { className: 'dsh-music-backdrop', 'aria-hidden': 'true' },
          h(BackdropBoundary, { key: `page-${state.theme}` },
            lyricsOpen ? null : h(ThemeBackdrop, { theme: state.theme }))),
        h('input', {
          ref: fileRef,
          type: 'file',
          multiple: true,
          accept: '.mp3,.mp4,.m4a,.flac,audio/mpeg,audio/mp4,audio/flac',
          style: { display: 'none' },
          onChange: onFiles,
        }),
        h('div', { className: 'dsh-music-scroll' },
          h('div', { className: 'dsh-music-content' },
            h('header', { className: 'dsh-music-head' },
              h(IconButton, { label: tr('back'), onClick: closePanel }, h(IconBack, { size: 16 })),
              h('div', { className: 'dsh-music-head-text' },
                h('h1', { className: 'dsh-music-title' }, tr('title')),
                h('p', { className: 'dsh-music-sub', title: state.libraryDir },
                  tr('subtitle', { n: state.tracks.length, dir: state.libraryDir || '—' }))),
              h('div', { className: 'dsh-music-actions' },
                h('button', { type: 'button', className: 'dsh-music-btn dsh-music-btn-primary', onClick: onPickFiles, disabled: Boolean(busy) },
                  h(IconUpload, { size: 15 }), h('span', null, tr('importFiles'))),
                h('button', { type: 'button', className: 'dsh-music-btn', onClick: () => { void player.openFolder() } },
                  h(IconFolder, { size: 15 }), h('span', null, tr('openFolder'))),
                h(IconButton, {
                  label: tr('theme'),
                  onClick: () => { setThemeOpen(true) },
                }, h(IconPalette, { size: 15 })),
                h(IconButton, {
                  label: tr('refresh'),
                  disabled: Boolean(busy),
                  onClick: () => { void player.refreshLibrary(true) },
                }, h(IconRefresh, { size: 15 })))),
            busy
              ? h('div', { className: 'dsh-music-banner', role: 'status', 'aria-live': 'polite' },
                h(Spinner), h('span', null, busyText))
              : null,
            state.issues.length > 0
              ? h('div', { className: 'dsh-music-issues', role: 'region', 'aria-label': tr('issuesTitle') },
                h('div', { className: 'dsh-music-issues-head' },
                  h('span', { className: 'dsh-music-issues-title' }, tr('issuesTitle')),
                  h(IconButton, {
                    label: tr('dismiss'),
                    onClick: () => { player.clearIssues() },
                  }, h(IconClose, { size: 14 }))),
                h('ul', { className: 'dsh-music-issues-list' },
                  state.issues.map((issue, index) => h('li', { key: `${index}-${issue.title}` },
                    h('span', { className: 'dsh-music-issue-title' }, issue.title),
                    h('span', { className: 'dsh-music-issue-text' }, issue.text)))))
              : null,
            h('section', { className: 'dsh-music-now' },
              h('div', { className: `dsh-music-art${current ? '' : ' dsh-music-art-idle'}` },
                h(IconMusic, { size: 30 })),
              h('div', { className: 'dsh-music-now-body' },
                h('div', { className: 'dsh-music-now-top' },
                  h('div', { className: 'dsh-music-now-text' },
                    h('div', { className: 'dsh-music-now-label' }, tr('nowPlaying')),
                    h('div', { className: 'dsh-music-now-title', title: current ? (current.originalTitle || current.rel) : undefined },
                      current ? trackTitle(current) : tr('noTrack')),
                    h('div', { className: 'dsh-music-now-meta', title: current ? current.rel : undefined },
                      current ? tr('trackMeta', { ext: String(current.ext).toUpperCase(), size: formatSize(current.size) }) : tr('noTrackHint'))),
                  h('div', { className: 'dsh-music-modes', role: 'group', 'aria-label': tr('playMode') },
                    modes.map(mode => h(ModeButton, {
                      key: mode.id,
                      label: mode.label,
                      icon: mode.icon,
                      active: state.mode === mode.id,
                      onClick: () => { player.setMode(mode.id) },
                    })))),
                h('button', {
                  type: 'button',
                  className: 'dsh-music-now-lyric',
                  title: tr('lyricsOpen'),
                  'aria-label': tr('lyricsOpen'),
                  onClick: () => { setLyricsOpen(true) },
                }, h('span', { className: 'dsh-music-now-lyric-text' }, currentLyricText)),
                h('div', { className: 'dsh-music-progress' },
                  h('span', { className: 'dsh-music-time' }, formatTime(scrubValue)),
                  h('input', {
                    type: 'range',
                    className: 'dsh-music-range',
                    min: 0,
                    max: duration,
                    step: 0.1,
                    value: scrubValue,
                    disabled: !current,
                    'aria-label': tr('seek'),
                    'aria-valuetext': `${formatTime(scrubValue)} / ${formatTime(state.duration)}`,
                    style: { '--dsh-music-progress': `${scrubProgress}%` },
                    onPointerDown: beginScrub,
                    onPointerUp: finishScrub,
                    onPointerCancel: finishScrub,
                    onBlur: finishScrub,
                    onChange: changeScrub,
                  }),
                  h('span', { className: 'dsh-music-time' }, formatTime(state.duration))),
                h('div', { className: 'dsh-music-controls' },
                  h('div', { className: 'dsh-music-transport' },
                    h(IconButton, { label: tr('previous'), onClick: () => { player.previous() }, disabled: !current || state.tracks.length === 0 },
                      h(IconPrevious, { size: 16 })),
                    h('button', {
                      type: 'button',
                      className: 'dsh-music-play',
                      title: state.playing ? tr('pause') : tr('play'),
                      'aria-label': state.playing ? tr('pause') : tr('play'),
                      disabled: !current,
                      onClick: () => { player.toggle() },
                    }, state.playing ? h(IconPause, { size: 18 }) : h(IconPlay, { size: 18 })),
                    h(IconButton, { label: tr('next'), onClick: () => { player.next() }, disabled: !current || state.tracks.length === 0 },
                      h(IconNext, { size: 16 }))),
                  h('div', { className: 'dsh-music-volume' },
                    h(IconButton, {
                      label: state.volume === 0 ? tr('unmute') : tr('mute'),
                      onClick: () => { player.toggleMute() },
                    }, h(IconVolume, { size: 16, muted: state.volume === 0 })),
                    h('input', {
                      type: 'range',
                      className: 'dsh-music-range',
                      min: 0,
                      max: 1,
                      step: 0.01,
                      value: state.volume,
                      'aria-label': tr('volume'),
                      'aria-valuetext': `${Math.round(state.volume * 100)}%`,
                      style: { '--dsh-music-progress': `${state.volume * 100}%` },
                      onChange: event => { player.setVolume(Number(event.target.value)) },
                    }))),
                state.error
                  ? h('p', { className: 'dsh-music-error', role: 'status' }, state.error)
                  : null)),
            h('section', { className: 'dsh-music-section' },
              h('div', { className: 'dsh-music-section-head' },
                h('h2', { className: 'dsh-music-section-title' }, tr('biliTitle'))),
              h('form', { className: 'dsh-music-bili-row', onSubmit },
                h('input', {
                  type: 'text',
                  inputMode: 'url',
                  autoComplete: 'off',
                  spellCheck: false,
                  className: 'dsh-music-input',
                  value: url,
                  placeholder: tr('biliPlaceholder'),
                  'aria-label': tr('biliTitle'),
                  disabled: Boolean(busy),
                  onChange: event => { setUrl(event.target.value) },
                }),
                h('button', {
                  type: 'button',
                  className: 'dsh-music-btn',
                  title: tr('paste'),
                  disabled: Boolean(busy),
                  onClick: onPaste,
                }, h(IconClipboard, { size: 15 }), h('span', null, tr('paste'))),
                h('button', {
                  type: 'submit',
                  className: 'dsh-music-btn dsh-music-btn-primary',
                  disabled: Boolean(busy) || url.trim() === '',
                }, busy && busy.kind === 'bili' ? h(Spinner) : h(IconDownload, { size: 15 }),
                h('span', null, busy && busy.kind === 'bili' ? tr('biliDownloading') : tr('biliDownload')))),
              h('p', { className: 'dsh-music-hint' }, tr('biliHint'))),
            h('section', { className: 'dsh-music-section' },
              h('div', { className: 'dsh-music-section-head' },
                h('h2', { className: 'dsh-music-section-title' }, tr('library')),
                h('span', { className: 'dsh-music-section-note', title: state.libraryDir },
                  `${state.tracks.length} · ${state.libraryDir || '—'}`)),
              state.loadState === 'error'
                ? h('div', { className: 'dsh-music-load-error' },
                  h('div', { className: 'dsh-music-load-title' }, tr('loadErrorTitle')),
                  h('p', { className: 'dsh-music-load-text' }, state.loadError || ''),
                  h('button', { type: 'button', className: 'dsh-music-btn', onClick: () => { void player.refreshLibrary() } },
                    h(IconRefresh, { size: 15 }), h('span', null, tr('retry'))))
                : null,
              state.loadState === 'loading' && state.tracks.length === 0
                ? h('div', { className: 'dsh-music-loading' }, h(Spinner), h('span', null, tr('loadingLibrary')))
                : null,
              state.tracks.length > 0
                ? h('ul', { className: 'dsh-music-list', role: 'list' }, rows)
                : state.loadState === 'ready'
                  ? h('div', { className: 'dsh-music-empty' },
                    h('div', { className: 'dsh-music-empty-icon' }, h(IconMusic, { size: 22 })),
                    h('div', { className: 'dsh-music-empty-title' }, tr('libraryEmpty')),
                    h('p', { className: 'dsh-music-empty-hint' }, tr('libraryEmptyHint')),
                    h('button', {
                      type: 'button',
                      className: 'dsh-music-btn dsh-music-btn-primary',
                      disabled: Boolean(busy),
                      onClick: onPickFiles,
                    }, h(IconUpload, { size: 15 }), h('span', null, tr('importFiles'))))
                  : null,
              state.tracks.length > 0
                ? h('p', { className: 'dsh-music-hint' }, tr('rightClickHint'))
                : null))),
        renderTrackMenu(),
        renderEditDialog(),
        renderDeleteDialog(),
        renderLyricsView(),
        renderLyricsPicker(),
        renderThemePicker(),
        state.notice
          ? h('div', {
            className: `dsh-music-notice ${state.notice.kind === 'error' ? 'dsh-music-notice-error' : 'dsh-music-notice-ok'}`,
            role: 'status',
            'aria-live': 'polite',
          }, state.notice.text)
          : null)
    }

    /**
     * Mount the sidebar entry and its main panel, and keep playback alive for
     * the plugin lifetime.
     * @param {object} ctx - browser plugin context.
     */
    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, 'zh', ZH), 'dsh-music: zh dictionary')
      ctx.effect(() => ctx.locale.register(NS, 'en', EN), 'dsh-music: en dictionary')
      const tr = ctx.locale.bind(NS)
      const player = createPlayer(tr)

      ctx.effect(() => {
        const element = document.createElement('style')
        element.dataset.dshMusic = ''
        element.textContent = CSS
        document.head.appendChild(element)
        return () => { element.remove() }
      }, 'dsh-music: styles')

      ctx.effect(() => () => { player.dispose() }, 'dsh-music: playback')

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 20,
        locale: NS,
        label: () => tr('panel'),
      }, MusicPanelIcon))

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({
          player,
          tr,
          closePanel: () => { ctx.layout.selectPanel(null) },
        }),
      }, props => h(MusicCrashBoundary, {
        tr: props.tr,
        closePanel: props.closePanel,
      }, h(MusicPage, props))))
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply,
    }
  },
})
