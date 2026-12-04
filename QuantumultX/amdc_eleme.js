/***********************************************
> 应用名称：淘宝闪购 AMDC 动态回复空路由测试
> 适用工具：Quantumult X (必须使用 script-analyze-echo-response)
> 说明：解析请求中的 domain 列表，全部返回空 servers 迫使退回系统 DNS
***********************************************/

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function b64Encode(str) {
  let utf8 = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p) =>
    String.fromCharCode(parseInt(p, 16))
  );
  let out = "", i = 0;
  while (i < utf8.length) {
    let c1 = utf8.charCodeAt(i++), c2 = utf8.charCodeAt(i++), c3 = utf8.charCodeAt(i++);
    let e1 = c1 >> 2;
    let e2 = ((c1 & 3) << 4) | (c2 >> 4);
    let e3 = isNaN(c2) ? 64 : (((c2 & 15) << 2) | (c3 >> 6));
    let e4 = isNaN(c3) ? 64 : (c3 & 63);
    out += B64[e1] + B64[e2] + (e3 === 64 ? "=" : B64[e3]) + (e4 === 64 ? "=" : B64[e4]);
  }
  return out;
}

const ua = $request.headers["User-Agent"] || $request.headers["user-agent"] || "";

if (/eleme/i.test(ua)) {
  const reqBody = $request.body || "";
  const match = reqBody.match(/(?:^|&)domain=([^&]+)/);
  let domains = [];
  if (match) {
    const decoded = decodeURIComponent(match[1].replace(/\+/g, " "));
    domains = decoded.split(/[\s,]+/).filter(Boolean);
  }

  const dnsList = domains.map(host => ({
    host: host,
    servers: [],
    ttl: 3600,
    um: 3
  }));

  const payload = {
    accessPoint: "100025_310000_1",
    carrier: "移动",
    clientIsp: "100025",
    code: 1000,
    cv: 0,
    dns: dnsList,
    ip: "127.0.0.1",
    uid: "",
    unit: "center"
  };

  $done({
    status: "HTTP/1.1 200 OK",
    headers: {
      "Content-Type": "application/json;charset=UTF-8",
      "Cache-Control": "no-cache",
      "pragma": "no-cache",
      "x-am-code": "1000"
    },
    body: b64Encode(JSON.stringify(payload))
  });
} else {
  $done({});
}

