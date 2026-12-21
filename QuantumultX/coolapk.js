// 酷安去广告与界面精简（由 Loon jq 规则转换）
(() => {
  if (typeof $response === "undefined" || !$response.body) {
    $done({});
    return;
  }

  const url = $request.url;
  const hasId = (item) =>
    item && item.id !== undefined && item.id !== null && item.id !== false;

  try {
    const obj = JSON.parse($response.body);
    if (!obj || typeof obj !== "object") {
      $done({});
      return;
    }

    // 1. 帖子详情：过滤热评/置顶广告，清空推广卡片与关联商品
    if (/^https:\/\/api\.coolapk\.com\/v6\/feed\/detail\?/i.test(url)) {
      if (obj.data && typeof obj.data === "object") {
        if (Array.isArray(obj.data.hotReplyRows)) {
          obj.data.hotReplyRows = obj.data.hotReplyRows.filter(hasId);
        }
        if (Array.isArray(obj.data.topReplyRows)) {
          obj.data.topReplyRows = obj.data.topReplyRows.filter(hasId);
        }
        obj.data.detailSponsorCard = [];
        obj.data.include_goods = [];
        obj.data.include_goods_ids = [];
      }
    }

    // 2. 评论列表：过滤无 id 的广告项
    else if (/^https:\/\/api\.coolapk\.com\/v6\/feed\/replyList/i.test(url)) {
      if (Array.isArray(obj.data) && obj.data.length > 0) {
        obj.data = obj.data.filter(hasId);
      }
    }

    // 3. 主列表：去赞助卡片与「精选配件」
    else if (/^https:\/\/api\.coolapk\.com\/v6\/main\/dataList/i.test(url)) {
      if (Array.isArray(obj.data) && obj.data.length > 0) {
        obj.data = obj.data.filter(
          (item) =>
            item?.entityTemplate !== "sponsorCard" &&
            item?.title !== "精选配件"
        );
      }
    }

    // 4. 页面列表：去「酷安热搜」、大图卡片与赞助卡片
    else if (/^https:\/\/api\.coolapk\.com\/v6\/page\/dataList/i.test(url)) {
      if (Array.isArray(obj.data) && obj.data.length > 0) {
        obj.data = obj.data.filter(
          (item) =>
            item?.title !== "酷安热搜" &&
            item?.entityTemplate !== "imageScaleCard" &&
            item?.entityTemplate !== "sponsorCard"
        );
      }
    }

    // 5. 首页信息流：去赞助卡片、特定广告模块及「值得买/红包」
    else if (/^https:\/\/api\.coolapk\.com\/v6\/main\/indexV8/i.test(url)) {
      if (Array.isArray(obj.data) && obj.data.length > 0) {
        const blockIds = new Set([8639, 29349, 33006, 32557]);
        obj.data = obj.data.filter(
          (item) =>
            item?.entityTemplate !== "sponsorCard" &&
            !blockIds.has(item?.entityId) &&
            !/值得买|红包/.test(item?.title || "")
        );
      }
    }

    // 6. 初始化配置：移除特定模块及「酷品」入口
    else if (/^https:\/\/api\.coolapk\.com\/v6\/main\/init/i.test(url)) {
      if (Array.isArray(obj.data)) {
        const blockIds = new Set([944, 945, 6390]);
        obj.data = obj.data
          .filter((item) => !blockIds.has(item?.entityId))
          .map((item) => {
            if (item?.entityId === 20131 && Array.isArray(item.entities)) {
              item.entities = item.entities.filter(
                (e) => e?.title !== "酷品"
              );
            }
            return item;
          });
      }
    }

    $done({ body: JSON.stringify(obj) });
  } catch (e) {
    console.log(`coolapk.js 异常: ${e}`);
    $done({});
  }
})();