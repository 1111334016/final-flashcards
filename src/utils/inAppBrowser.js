// App 內建瀏覽器（LINE、Instagram、Facebook 等）無法使用 Google 登入
export function isInAppBrowser(userAgent = navigator.userAgent) {
  return /Line\/|Instagram|FBAN|FBAV|Messenger|; wv\)/.test(userAgent)
}
