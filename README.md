Saw a great post and want Muse to hold you accountable? One-click collect X posts into your own private GitHub repo, sorted into Execute, Idea, and English. Muse reads it and follows up.

看到不错的帖子，想让 Muse 督促你执行？一键收藏到你自己的私有仓库，按执行、Idea、英语分类。

# x-reader · Muse Extension

This Edge extension saves X posts and articles. Muse follow-up requires a separately configured reader with access to your private repository. The extension itself only saves items.

这个 Edge 扩展负责收藏 X 帖子和文章。若要让 Muse 跟进，需另行配置可读取私有仓库的 Muse 服务。扩展本身只负责写入收藏。

## English · Setup

1. **Create a private GitHub repository** for your own collection. Choose **Private** and initialize it with a README so it has a default branch. Keep this public source repository separate. The first save creates `collections.json` at the root of the private repository.
2. [Generate a fine-grained personal access token](https://github.com/settings/personal-access-tokens). Choose the repository owner, set an expiration date, select **Only select repositories** and select only your private collection repository. Under **Repository permissions → Contents**, choose **Read and write**. Leave other permissions at their defaults.
3. Download and unzip the extension source or clone it. In `edge://extensions/`, enable **Developer mode**, choose **Load unpacked**, and select the folder containing `manifest.json`. Click the extension icon, then **设置** (Settings). Enter your GitHub username, the private repository name alone, and the token. Click **保存设置** (Save).
4. Refresh X. Open a post or article, wait for it to load, add an optional note, then click **执行** (Execute), **Idea**, **英语** (English), or **默认收藏** (Inbox). Refresh the file on GitHub to verify the save.

**Keep the collection repository private. Never share your token** in messages, screenshots, issues, notes, or commits. The extension stores it in local browser storage and uses it to authenticate with GitHub. A common cause of a 403 error is missing **Contents: Read and write**. For 401, check expiration. For 404, check the owner, repository name, and token scope.

## 中文 · 使用步骤

1. **新建一个私有 GitHub 仓库**存放个人收藏。选择 **Private**，勾选添加 README 以创建默认分支。请勿用公开的扩展源码仓库存放收藏。首次收藏会自动在私有仓库根目录创建 `collections.json`。
2. [生成 fine-grained token](https://github.com/settings/personal-access-tokens)。选择仓库所有者和有效期，在 **Only select repositories** 下只选自己的收藏仓库。将 **Repository permissions → Contents** 设为 **Read and write**，其他权限保持默认。
3. 下载扩展源码并解压，或克隆源码仓库。打开 `edge://extensions/`，开启开发人员模式，点「加载解压缩的扩展」，选择含 `manifest.json` 的文件夹。点击扩展图标进入「设置」，填写自己的 GitHub 用户名、私有仓库名（只填名称）及 Token，点击「保存设置」。
4. 刷新 X 页面，打开一条帖子或长文章，等内容加载后按需填写备注，点击「执行」「Idea」「英语」或「默认收藏」。刷新 GitHub 上的收藏文件即可核对。

**收藏仓库必须保持私有。Token 不要外发**，也不要写进截图、Issue、备注或提交记录。扩展将 Token 保存在浏览器本地，用于向 GitHub 验证身份。403 常见原因是忘记授予 Contents 读写权限。401 请检查 Token 是否过期，404 请核对用户名、仓库名和授权范围。

## collections.json · Data format / 数据格式

A JSON array, initially `[]`. See [collections.example.json](collections.example.json). Each object represents one link.
文件是 JSON 数组，初始值为 `[]`，每个对象对应一个链接。

| Field / 字段 | Meaning / 含义 |
| --- | --- |
| id | SHA-256 of the canonical URL / 规范链接的 SHA-256 |
| url | Canonical X link / X 原链接 |
| author | Author handle including @ / 带 @ 的作者账号 |
| text | Post text or article title/body, possibly empty / 帖子原文或文章标题、正文，可为空 |
| note | Optional note, defaults to an empty string / 可选备注，默认空字符串 |
| type | execute 执行 · idea 灵感 · english 英语 · inbox 默认收藏 |
| status | Initially pending / 初始为 pending |
| created_at | ISO 8601 UTC creation time / 首次收藏时间 |
| updated_at | ISO 8601 UTC time, added on category change / 换板块时才添加的更新时间 |

Saving to the same category again does nothing. Changing categories preserves status and creation time. A blank note keeps the previous note. Git history can retain earlier versions of saved content.

同一链接重复收藏到相同板块不会写入。换板块时保留状态和首次收藏时间，备注留空会保留旧备注。Git 历史可能保留以前的收藏内容。

[MIT License](LICENSE) · Copyright (c) 2026 Sonder
