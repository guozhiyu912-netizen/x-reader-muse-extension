import { save } from "./github.js";

const input = document.querySelector("input");
const status = document.querySelector("p");
const buttons = document.querySelectorAll("section button");
document.querySelector("#settings").onclick = () => chrome.runtime.openOptionsPage();

async function currentPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url?.startsWith("https://x.com/")) {
    throw new Error("无法收藏，请打开 x.com 的帖子或文章。");
  }
  try {
    return await chrome.tabs.sendMessage(tab.id, "read", { frameId: 0 });
  } catch {
    throw new Error("无法读取页面，请刷新 X 页面后重试。");
  }
}

for (const button of buttons) {
  button.onclick = async () => {
    input.disabled = true;
    buttons.forEach(item => item.disabled = true);
    status.className = "";
    status.textContent = "正在收藏…";
    try {
      const page = await currentPage();
      if (page.error) throw new Error(page.error);
      const result = await save(page, button.dataset.type, input.value.trim());
      status.textContent = result + " · " + button.textContent + (page.text ? "" : "（本次抓取文本为空）");
      if (!result.includes("未重复")) input.value = "";
    } catch (error) {
      status.className = "error";
      status.textContent = error.message;
    } finally {
      input.disabled = false;
      buttons.forEach(item => item.disabled = false);
    }
  };
}
