const form = document.querySelector("form");
const status = document.querySelector("p");
const saved = await chrome.storage.local.get(["owner", "repo", "token"]);
for (const key of ["owner", "repo"]) {
  if (saved[key]) form.elements[key].value = saved[key];
}
if (saved.token) {
  form.elements.token.required = false;
  form.elements.token.placeholder = "已保存，留空沿用";
}
form.onsubmit = async event => {
  event.preventDefault();
  const { owner, repo, token } = form.elements;
  const value = token.value.trim() || saved.token;
  if (!value || ["..", "."].includes(repo.value)) {
    status.textContent = "请检查仓库名和 Token。";
    return;
  }
  await chrome.storage.local.set({ owner: owner.value, repo: repo.value, token: value });
  saved.token = value;
  token.value = "";
  token.required = false;
  token.placeholder = "已保存，留空沿用";
  status.textContent = "设置已保存。";
};
