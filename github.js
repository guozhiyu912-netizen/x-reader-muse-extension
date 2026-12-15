// GitHub Contents API 使用 Base64，先按 UTF-8 转换中文和表情。
function encode(rows) {
  const bytes = new TextEncoder().encode(JSON.stringify(rows, null, 2) + "\n");
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function decode(file) {
  if (file.encoding !== "base64" || !file.sha) throw new Error("文件过大或格式不支持，已停止写入。");
  try {
    const bytes = Uint8Array.from(atob(file.content), c => c.charCodeAt(0));
    const rows = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (Array.isArray(rows)) return rows;
  } catch {}
  throw new Error("collections.json 必须是有效的 JSON 数组，未覆盖原文件。");
}

async function stableId(url) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(url));
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
}

export async function save(page, type, note) {
  const { owner, repo, token } = await chrome.storage.local.get(["owner", "repo", "token"]);
  if (!owner || !repo || !token) throw new Error("请先在设置中填写 GitHub 信息。");
  const root = "https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo);
  const path = "/contents/collections.json";

  async function request(suffix, data) {
    let response;
    try {
      response = await fetch(root + suffix, {
        method: data ? "PUT" : "GET",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20000),
        body: data ? JSON.stringify(data) : undefined
      });
    } catch {
      throw new Error("网络连接失败或超时，请检查 GitHub 连接后重试。");
    }
    if (response.ok || (!data && suffix && response.status === 404)) return response;
    if (data && response.status === 409) return response;
    const reasons = {
      401: "Token 无效或已过期，请重新设置。",
      403: "访问被拒绝，请检查 Contents 读写权限或 API 限流。",
      404: "仓库不存在或 Token 无权访问，请检查用户名、仓库名和授权范围。",
      422: "GitHub 拒绝更新，请检查分支规则或文件是否已被其他人创建。",
      429: "GitHub 请求过于频繁，请稍后重试。"
    };
    throw new Error(reasons[response.status] || "GitHub 请求出错，HTTP " + response.status);
  }

  const id = await stableId(page.url);
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await request(path);
    // 私有仓库无权访问时也会返回 404，先确认仓库可读。
    if (result.status === 404) await request("");
    const file = result.ok ? await result.json() : null;
    const rows = file ? decode(file) : [];
    const old = rows.find(row => row.id === id || row.url === page.url);
    const now = new Date().toISOString();
    if (old) {
      if (old.type === type) return "已收藏，未重复写入";
      old.type = type;
      if (note) old.note = note;
      old.updated_at = now;
    } else {
      rows.push({ id, url: page.url, author: page.author, text: page.text,
        note, type, status: "pending", created_at: now });
    }
    const put = await request(path, {
      message: old ? "Update collection category" : "Add collection",
      content: encode(rows), sha: file?.sha
    });
    if (put.ok) return old ? "已更新" : "已收藏";
  }
  throw new Error("文件再次发生冲突，已重试一次，请稍后再试。");
}
