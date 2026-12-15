// X 会在同一页切换帖子，所以每次点击都重新核对地址和内容。
function readPage() {
  const path = location.pathname.replace(/\/$/, "");
  const post = path.match(/^\/([a-zA-Z0-9_]{1,15})\/status\/(\d+)(?:\/article)?$/);
  const article = path.match(/^\/i\/article\/(\d+)$/);
  if (!post && !article) return { error: "无法收藏，请打开 X 帖子或文章详情页。" };

  const main = document.querySelector("main");
  const tweets = [...(main?.querySelectorAll('article[data-testid="tweet"]') || [])];
  const target = post && tweets.find(tweet => {
    const link = tweet.querySelector('time')?.closest('a');
    return link?.pathname.toLowerCase() === ('/' + post[1] + '/status/' + post[2]).toLowerCase();
  });

  const long = main?.querySelector('[data-testid="twitterArticleReadView"], [data-testid="articleReadView"]');
  const view = long?.closest("article") || long?.parentElement || (article ? main?.querySelector("article:not([data-testid=tweet])") : null);
  if (article && !long && !view) return { error: "无法确认文章，请等待文章加载。" };
  const handle = view?.querySelector('[data-testid="User-Name"] a[href^="/"]')?.pathname.slice(1);
  const author = post ? post[1] : handle;
  if (!author || !/^[a-zA-Z0-9_]{1,15}$/.test(author) || author === "i") {
    return { error: "无法确认文章作者，请等待加载或从作者的帖子打开文章。" };
  }

  let text = "";
  if (long && (!post || target?.contains(long) ||
      (!long.closest('[data-testid="tweet"]') && handle?.toLowerCase() === author.toLowerCase()))) {
    const title = view.querySelector('[data-testid="twitterArticleReadViewTitle"], h1')?.innerText.trim();
    const body = long.querySelector('.public-DraftEditor-content, [data-testid="longformRichTextComponent"]');
    text = [title, (body || long).innerText.trim()].filter(Boolean).join("\n\n");
    if (title && !body && long.innerText.trim().startsWith(title)) text = long.innerText.trim();
  } else if (target) {
    const original = [...target.querySelectorAll('[data-testid="tweetText"]')]
      .find(el => !el.closest('[role="link"], [data-testid="quoteTweet"]'));
    text = original?.innerText.trim() || "";
  } else if (article) {
    text = view.querySelector('[data-testid="twitterArticleReadViewTitle"], h1')?.innerText.trim() || "";
  } else if (!main || (tweets.length && !path.endsWith("/article")) || main.querySelector('[data-testid="error-detail"]')) {
    return { error: "无法确认当前内容，请等待页面加载后重试。" };
  }
  const url = post ? "https://x.com/" + author.toLowerCase() + "/status/" + post[2]
                   : "https://x.com/i/article/" + article[1];
  return { url, author: "@" + author, text };
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message === "read") reply(readPage());
});
