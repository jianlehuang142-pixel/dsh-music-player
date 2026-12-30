# 音乐播放器 / Music player

DeepSeek Harness 的左侧栏音乐插件：本地音乐库、三种播放模式和 B 站音频导入。

## 安装

- **从 GitHub 安装**：DSH 左侧栏 **Plugins（插件）** → **Add plugin（添加插件）** → **Install a third-party plugin（安装第三方插件）**，填入：
  `https://github.com/jianlehuang142-pixel/dsh-music-player`
- **离线安装**：下载 Releases 里的 ZIP，解压到稳定目录，在 Add plugin 中填入解压后的文件夹绝对路径。
- 详细步骤和注意事项见 [INSTALL.md](INSTALL.md)。

## 使用

- 安装并启用后，左侧栏（Settings 上方的面板列表）会出现 **音乐** 入口，点击后中央区域打开播放器。
- **导入音乐**：选择一个或多个本地文件，支持 **MP3 / M4A / MP4 / FLAC**。文件会复制到音乐库文件夹，重复导入会自动改名。
- **歌曲名称**：曲库优先显示「歌名 · 歌手」。B 站下载会从视频标题中尽量识别歌名和歌手（去掉 4K、Hi-Res、动态歌词、官方 MV 等修饰），识别不出时用 UP 主名作为歌手；原始视频标题保留在鼠标悬停提示中。新下载的文件按「歌名.m4a」命名（重名时自动加序号）。对于没有附带信息的旧文件，会按文件名中的 `歌手 - 歌名`、`歌名 - 歌手`、`《歌名》` 等模式尽量识别。升级到本版本后，已有文件会一次性按识别出的歌名重命名。
- **手动修正**：在曲库中**右键**任意歌曲，选择「编辑歌曲信息」，即可单独修改歌名和歌手；保存后曲库立即更新，并把音频文件重命名为新的歌名（只改歌手不会改名）。对自动识别不满意时，可在同一对话框点「恢复自动识别」。
- **播放模式**：顺序播放（播完最后一首自动回到第一首继续）、随机播放、单曲循环。三种模式都会持续播放，直到手动暂停。
- **主题**：点顶部调色板按钮可切换「极光、日落、森林、午夜、黑胶、樱花物语、星之约定、机甲纪元、忍者之影」，也可以选择「跟随 DSH」。每个主题除了配色，还有专属的丰富背景花纹（极光星带与行星轨道、日落云层与波纹、森林蕨叶蘑菇与萤火、午夜星空城市与星座、黑胶双唱片与均衡器、樱花花瓣与鸟居、魔法阵与星轨、机甲网格与瞄准镜、忍者竹林与手里剑），只画在功能卡片之外的背景区域。二次元主题使用原创绘制的题材花纹，不直接使用动漫角色或 logo。主题只影响音乐播放器，选择会保存在本地；默认进入极光主题。主题卡片右侧的垃圾桶可以移除主题，移除后可在主题面板底部恢复。
- **界面保护**：播放器界面有独立错误边界。遇到罕见渲染错误时会显示「重新加载播放器 / 关闭面板」的恢复卡片，并自动重试一次，不再整页白屏、必须重启 DSH。
- **删除歌曲**：在曲目上右键选择「删除歌曲」，确认后会同时删除本地文件夹中的音频文件，并清理歌曲信息与歌词缓存；删除操作不可撤销。
- **歌词**：导入或下载歌曲时会自动在后台查找带时间轴的 LRC 歌词（QQ 音乐、LRCLIB），并优先按歌名里的语言/版本标记（如「粤语版」「Live」）以及歌手和时长匹配对应版本。自动匹配现在要求候选歌名与当前歌名相关，不会仅因歌手相同就把另一首歌的歌词套用过来（例如《我的麦克风》不会再匹配成《非你不可》）。播放时在播放器里显示当前正在唱的一句；点击歌词打开全屏歌词页，当前句高亮并自动滚动到中间，点击某句可跳转到该时间。
- **歌词不对？换一个**：全屏歌词右上角点「歌词不对？换一个」，可搜索 QQ 音乐 / LRCLIB 候选版本。列表会显示候选歌名、歌手、专辑、时长、来源以及和本机音频的时长差；点击即切换，按歌曲保存，并显示当前匹配到的歌手/歌名。手动选择后可点「恢复自动匹配」。选择时会自动清除该曲旧的歌词偏移。
- **歌词对齐**：换版本后可播放确认；如果整体滚动仍差一点，用全屏歌词底部的「提前 / 延后 0.5s」微调，偏移按歌曲保存，点击歌词行跳转也会遵循偏移。
- **歌词缓存**：缓存在音乐库的 `.dsh-music/lyrics.json`，手动选择记录在 `.dsh-music/lyrics-overrides.json`；复制音乐库时会一起带走。找不到同步歌词时会显示纯文本歌词或“暂无歌词”，不会伪造时间轴。
- **B 站导入**：把视频链接粘贴到「从 B 站导入音频」输入框，点击 **解析并下载**。支持 `https://www.bilibili.com/video/BV...`、`av...`、`b23.tv` 短链接以及多 P 视频的 `?p=` 参数，自动选择最高码率的 AAC 音频流，保存为 `.m4a`。下载时会先尝试主 CDN，被拒绝时自动切换备用 CDN。
- **打开文件夹**：在文件管理器中打开音乐库，方便手动整理文件。

## 音乐库位置

默认保存在用户主目录下的 `Music/DSH Music`（Windows 为 `%USERPROFILE%\Music\DSH Music`）。启动 Harness 前设置环境变量 `DSH_MUSIC_DIR` 可以改用其他文件夹，修改后需要重启 Harness；「刷新曲库」只重新扫描当前文件夹。内置播放列表与音乐库一致：文件夹里（递归，最多 6 层）的所有受支持文件都会列出，按路径排序。当前曲目、音量、播放模式和主题保存在浏览器本地；播放进度不持久化。

## 限制

- B 站导入只支持公开可播放的视频；付费、地区限制、需要登录或仅提供合并流的视频会返回明确错误。
- 音频下载为 AAC（`.m4a`），不做转码，不依赖 ffmpeg。
- 导入通过本机 Harness 的 HTTP 服务完成；插件不上传音乐到任何外部服务。
- B 站接口可能随其风控策略变化，失败时会在播放器内显示原因。
- 歌词查询会把歌名/歌手发送给 QQ 音乐和 LRCLIB；这些第三方服务的可用性、返回内容和版权归其各自所有。没有网络或查不到时不影响播放。

## English

A left-sidebar music panel for DeepSeek Harness with a local music library, sequential / shuffle / repeat-one playback, and Bilibili audio import.

### Install

In DSH open **Plugins → Add plugin → Install a third-party plugin** and enter:

`https://github.com/jianlehuang142-pixel/dsh-music-player`

Or download a Release ZIP, extract it to a stable folder, and enter that folder's absolute path. See [INSTALL.md](INSTALL.md) for details.

- **Import music** accepts MP3, M4A, MP4, and FLAC files and copies them into the library folder.
- **Track labels** prefer "title · artist". Bilibili titles are cleaned of quality badges, lyric snippets, and official-MV tags; the uploader is used as the artist when no artist can be recognized, and the original video title stays in the hover tooltip. New downloads are named `title.m4a` (a counter is added on collisions), and existing files are renamed once to their recognized titles.
- **Fix a label**: right-click a track, choose "Edit song info", and change the song and artist. Saving also renames the audio file to the new song title (editing only the artist does not rename); "Restore automatic" returns to the derived label.
- **Playback modes**: sequential (wraps from the last track back to the first), shuffle, and repeat-one; all keep playing until paused.
- **Themes**: the palette button in the header switches between Aurora, Sunset, Forest, Midnight, Vinyl, Sakura Story, Starlight Promise, Mecha Age, and Shadow Ninja, or matches the DSH theme. Each theme includes rich original background artwork (aurora ribbons and planetary orbits, sunset clouds and waves, forest ferns/mushrooms/fireflies, midnight stars and skyline, vinyl records and equalizer, sakura petals and torii, magic circles and star trails, mecha grids and reticles, ninja bamboo and shuriken) drawn only outside the functional cards. The anime-inspired themes use original genre motifs rather than anime characters or logos. The choice affects only the music player and is saved locally; Aurora is the initial theme. Use the trash icon on a theme card to remove it; removed themes can be restored at the bottom of the theme panel.
- **Delete tracks**: right-click a track and choose “Delete track”; after confirmation the local audio file is deleted too, along with its metadata and lyric cache. This cannot be undone.
- **Crash recovery**: the player UI has its own error boundary. Rare render errors show a “Reload player / Close panel” recovery card and retry once, instead of leaving a blank page that requires restarting DSH.
- **Lyrics**: imports and downloads are prefetched in the background with timed LRC from QQ Music and LRCLIB. Language/version markers in the title (for example “粤语版” or “Live”), plus artist and duration, are used to choose the matching version. Auto-matching now requires the candidate title to be related to the track title, so another song by the same artist (for example 非你不可 for 我的麦克风) is no longer accepted just because the artist and duration are close. The player shows the line being sung; clicking it opens a full lyrics view with the active line highlighted and auto-centered, and clicking a line seeks to that timestamp. The bottom of the full lyrics view has 0.5-second earlier/later offset controls, saved per track. Lyrics are cached in `.dsh-music/lyrics.json`; when only plain text is available it is shown as unsynchronized rather than given fake timestamps.
- **Wrong lyrics? Pick another**: the top-right of the full lyrics view opens a search panel for QQ Music and LRCLIB versions. Each candidate shows title, artist, album, duration relative to the local audio, and source. Selecting one saves it per track, clears the old offset, and displays the matched artist/title; “Restore automatic match” removes the manual choice. Manual selections are stored in `.dsh-music/lyrics-overrides.json` and travel with the music library.
- **Bilibili import** accepts full video URLs, `av` ids, `b23.tv` short links, and `?p=` parts, then saves the best AAC stream as `title.m4a`. It tries the primary CDN and falls back to Bilibili's backup CDN if an edge rejects the download.
- The library lives in `Music/DSH Music` under the home directory unless `DSH_MUSIC_DIR` is set. Only public, playable videos are supported; no transcoding and no external uploads.
