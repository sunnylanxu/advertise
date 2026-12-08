// 淘宝闪购去开屏与页内弹窗脚本（适配 Quantumult X）

(() => {
  if (typeof $response === "undefined" || !$response.body) {
    $done({});
    return;
  }

  let body = $response.body;

  // 递归清理响应中的常见开屏/弹窗素材与展示时间
  function sanitizeAdNode(node) {
    if (!node || typeof node !== "object") return;

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        sanitizeAdNode(node[i]);
      }
      return;
    }

    // 常见控制字段置为无效或推迟至 2090-12-31
    if ("coldStart" in node) node.coldStart = false;
    if ("hotStart" in node) node.hotStart = false;
    if ("waitTime" in node) node.waitTime = 0;
    if ("duration" in node) node.duration = 0;
    if ("enable" in node && typeof node.enable === "boolean") node.enable = false;

    if ("startTime" in node) node.startTime = "3818332800000";
    if ("endTime" in node) node.endTime = "3818419199000";
    if ("gmtStart" in node) node.gmtStart = "2090-12-31 00:00:00";
    if ("gmtEnd" in node) node.gmtEnd = "2090-12-31 23:59:59";

    // 清空常见广告素材列表与链接
    const arrayKeys = ["splashList", "adList", "popupList", "resources", "caches"];
    for (const key of arrayKeys) {
      if (Array.isArray(node[key])) node[key] = [];
    }

    const urlKeys = ["imgUrl", "imageUrl", "videoUrl", "splashUrl"];
    for (const key of urlKeys) {
      if (typeof node[key] === "string" && node[key].length > 0) {
        node[key] = "";
      }
    }

    for (const key of Object.keys(node)) {
      if (typeof node[key] === "object") {
        sanitizeAdNode(node[key]);
      }
    }
  }

  try {
    const obj = JSON.parse(body);
    sanitizeAdNode(obj);
    body = JSON.stringify(obj);
  } catch (err) {
    console.log(`淘宝闪购广告脚本解析异常: ${err}`);
  }

  $done({ body });
})();