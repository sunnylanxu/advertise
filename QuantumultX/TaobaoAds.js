// 淘宝去开屏与活动广告脚本（适配 Quantumult X / Loon）

(() => {
  if (typeof $response === "undefined" || !$response.body) {
    $done({});
    return;
  }

  const url = $request.url;
  let body = $response.body;

  // 1. 淘宝-开屏视频广告
  if (/^https?:\/\/(guide-acs|acs)\.m\.taobao\.com\/gw\/mtop\.taobao\.cloudvideo\.video\.query/.test(url)) {
    try {
      let obj = JSON.parse(body);
      if (obj?.data) {
        if (obj.data.duration) obj.data.duration = "0";
        if (obj.data.resources?.length > 0) obj.data.resources = [];
        if (obj.data.caches?.length > 0) obj.data.caches = [];
        if (obj.data.respTimeInMs) obj.data.respTimeInMs = "3818332800000";
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏视频广告异常: ${err}`);
    }
    $done({ body });
    return;
  }

  // 2. 淘宝-开屏图文与热启动广告
  if (/^https?:\/\/(guide-acs|acs)\.m\.taobao\.com\/gw\/mtop\.taobao\.wireless\.home\.splash\.awesome\.get/.test(url)) {
    try {
      let obj = JSON.parse(body);
      const sections = obj?.data?.containers?.splash_home_base?.base?.sections;
      if (Array.isArray(sections) && sections.length > 0) {
        for (let items of sections) {
          const splashData = items?.bizData?.["taobao-splash"]?.data;
          if (Array.isArray(splashData) && splashData.length > 0) {
            for (let item of splashData) {
              item.waitTime = "0";
              item.times = "0";
              item.hotStart = "false";
              item.haveVoice = "false";
              item.hideTBLogo = "false";
              item.enable4G = "false";
              item.coldStart = "false";
              item.startTime = "3818332800000";
              item.endTime = "3818419199000";
              item.gmtStart = "2090-12-31 00:00:00";
              item.gmtEnd = "2090-12-31 23:59:59";
              item.gmtStartMs = "3818332800000";
              item.gmtEndMs = "3818419199000";
              if (item?.imgUrl) item.imgUrl = "";
              if (item?.videoUrl) item.videoUrl = "";
            }
          }
        }
      }
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-开屏图文广告异常: ${err}`);
    }
    $done({ body });
    return;
  }

  // 3. 淘宝-Poplayer 活动弹窗（兼容多级路径）
  if (/^https?:\/\/poplayer\.template\.alibaba\.com\/.+\.json/.test(url)) {
    try {
      let obj = JSON.parse(body);
      if (obj?.res?.images?.length > 0) obj.res.images = [];
      if (obj?.res?.videos?.length > 0) obj.res.videos = [];
      if (obj?.enable) obj.enable = false;
      if (obj?.mainRes?.images?.length > 0) obj.mainRes.images = [];
      body = JSON.stringify(obj);
    } catch (err) {
      console.log(`淘宝-Poplayer活动异常: ${err}`);
    }
    $done({ body });
    return;
  }

  $done({});
})();