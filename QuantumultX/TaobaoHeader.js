// 替代 Loon 的 header-replace / header-del：强制 gzip 并移除 zstd 与词典压缩头
const headers = $request.headers;
for (const key of Object.keys(headers)) {
  const lower = key.toLowerCase();
  if (lower === "accept-encoding") {
    headers[key] = "gzip";
  } else if (lower === "available-dictionary" || lower === "x-zstd") {
    delete headers[key];
  }
}
$done({ headers });