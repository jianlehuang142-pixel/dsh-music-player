# 分享与安装 DSH 音乐播放器

这个目录是一份完整的 DSH **bundle** 插件，不需要编译、不需要 `node_modules`，也不包含你的音乐、Cookie 或本地路径。它会：

- 在左侧栏增加「音乐」入口；
- 读取/写入音乐库文件夹（默认 `~/Music/DSH Music`，可用 `DSH_MUSIC_DIR` 覆盖）；
- 通过 Host 侧代码访问本地文件、下载 B 站音频；
- 使用浏览器 Client 侧代码播放音频。

请只分享**代码**，不要把你下载的音乐一起打包传播。

---

## 方式一：复制到另一台电脑

1. 把整个 `dsh-music-player` 文件夹复制到新电脑的稳定位置，例如：
   `D:\Tools\dsh-music-player`
2. 打开 DSH，进入左侧栏 **Plugins（插件）**。
3. 点 **Add plugin（添加插件）** → **Install a third-party plugin（安装第三方插件）**。
4. 在「Package name or address（包名或地址）」中填入该文件夹的**绝对路径**：
   `D:\Tools\dsh-music-player`
5. 安装并启用。若提示需要重启，重启 DSH。
6. 左侧栏出现「音乐」即安装成功。

> DSH 以“链接目录”的方式安装本地 bundle；安装后不要移动或删除该文件夹，否则插件会失效。

---

## 方式二：发给朋友（ZIP）

1. 把 `dsh-music-player` 文件夹压缩成 ZIP 发给对方。
2. 对方解压到一个稳定目录。
3. 按「方式一」在 **Add plugin** 中填入解压后的文件夹路径。

对方不需要 Node、pnpm 或命令行；只要 DSH 的插件页面可访问即可。

---

## 方式三：放到 GitHub

1. 让**插件文件夹本身**作为仓库根目录（`package.json`、`cordis.patch.yml`、`index.js`、`client.js` 在仓库根）。
2. 推送到 GitHub，例如 `https://github.com/jianlehuang142-pixel/dsh-music-player`。
3. 对方在 **Add plugin** 中填入：
   - `https://github.com/jianlehuang142-pixel/dsh-music-player`
   - 或 `github:jianlehuang142-pixel/dsh-music-player`
4. 也可以在 GitHub Releases 附上 ZIP，供离线安装。

如果使用 monorepo，请把插件放在独立仓库，或确认安装器支持子目录路径，避免把整个仓库当成插件包。

---

## 方式四：发布到 npm（公开传播）

本地目录安装不需要改包名；**发布 npm 前必须改成唯一包名**。

### 1. 选择包名

例如：

```
@your-name/dsh-music-player
```

### 2. 同步修改三处名称

| 文件 | 字段 |
|---|---|
| `package.json` | `"name": "@your-name/dsh-music-player"` |
| `cordis.patch.yml` | 插入行的 `name: '@your-name/dsh-music-player'` |
| `client.js` | `window.__ModuleLoader__.load({ id: '@your-name/dsh-music-player', ... })` |

三处必须一致。Client 的模块 id 与包名不一致时，页面不会加载该插件的 UI。

### 3. 补齐发布字段

在 `package.json` 中确认：

```json
{
  "private": false,
  "license": "MIT",
  "engines": { "dsh": ">=0.2.2-rc.5" }
}
```

- `private` 删除或设为 `false`；
- `license` 选择你自己的许可证（MIT、Apache-2.0 等）；没有许可证时别人不能合法再分发；
- `engines.dsh` 可选，但能阻止不兼容的 DSH 版本安装；
- `files` 已包含运行所需文件；如新增源码文件，记得加入 `files`。

### 4. 发布

```bash
npm login
npm publish --access public
```

作用域包必须带 `--access public`。

### 5. 对方安装

在 DSH **Plugins → Add plugin** 中填入包名：

```
@your-name/dsh-music-player
```

以后更新：提高 `version` 后重新 `npm publish`；对方在插件页更新。

---

## 发布前检查清单

- [ ] 删除了 `node_modules`、`.tmp`、日志、测试音频和任何个人数据。
- [ ] `package.json`、`cordis.patch.yml`、`client.js` 三处包名一致（如果改过名）。
- [ ] `package.json` 的 `files` 包含 `index.js`、`metadata.js`、`lyrics.js`、`client.js`、`cordis.patch.yml`、`locale/*.json`、`icon.svg`、`README.md`、`INSTALL.md`。
- [ ] 在一个干净的 DSH profile / 另一台电脑上实际安装并点击「音乐」验证。
- [ ] 确认许可证和第三方代码/素材的授权。
- [ ] 不包含任何音乐文件、Cookie、账号信息或本地绝对路径。

当前插件基于 **DSH 0.2.2-rc.5** 的 `sidebar.panellist`、`main` keyed slot、`ctx.locale`、`ctx.slots`、`ctx.webServer`、异步 `apply` 等 API。DSH 大版本升级后建议重新验证。

---

## 安全与版权

- 插件 Host 半在本机以你的权限运行，可以读写文件、访问网络；只安装你信任的来源。
- 本插件不上传音乐到外部服务，也不保存 B 站 Cookie；B 站下载仅从公开视频提取音频。
- B 站内容的下载、传播和再分发可能受网站条款与著作权限制；插件代码的分发与音乐内容的分发是两件事，请勿把下载的歌曲打进安装包。
- 公开分享时建议附上源码链接和许可证说明。

---

## 数据位置提醒

- 插件代码：你安装/解压的目录。
- 音乐库：默认 `~/Music/DSH Music`（Windows 为 `%USERPROFILE%\Music\DSH Music`），可用环境变量 `DSH_MUSIC_DIR` 指向其他目录。
- 显示名称/歌手/稳定 id：音乐库内 `.dsh-music/metadata.json`。
- 播放进度不持久化；当前曲目、音量、播放模式保存在浏览器本地。

复制到其他电脑时，插件代码和音乐库是分开的：只复制插件不会带走歌曲；如要迁移歌曲，请单独复制音乐库文件夹。
