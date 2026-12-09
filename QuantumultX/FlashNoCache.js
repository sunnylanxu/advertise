// 替代 Loon 的 header-del：移除缓存校验头，避免服务器返回 304 跳过脚本净化
const headers = $request.headers;
for (const key of Object.keys(headers)) {
  const lower = key.toLowerCase();
  if (lower === "if-none-match" || lower === "if-modified-since") {
    delete headers[key];
  }
}
$done({ headers });