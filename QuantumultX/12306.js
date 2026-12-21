// 12306 去广告（Quantumult X 专用：script-response-body + script-request-header）
(() => {
  const url = ($request && $request.url) || "";

  // 1. 响应阶段（script-response-body）：净化开屏与页面底部横幅广告
  if (typeof $response !== "undefined" && $response) {
    if (!$response.body) {
      $done({});
      return;
    }
    if (/^https?:\/\/ad\.12306\.cn\/ad\/ser\/getAdList/i.test(url)) {
      try {
        const obj = JSON.parse($response.body);
        if (obj && typeof obj === "object") {
          delete obj.materialsList;
          delete obj.advertParam;
          $done({ body: JSON.stringify(obj) });
          return;
        }
      } catch (e) {
        console.log(`12306.js 响应解析异常: ${e}`);
      }
    }
    $done({});
    return;
  }

  // 2. 请求阶段（script-request-header）：命中推广 operation-type 时本地直出拦截
  if (/^https?:\/\/mobile\.12306\.cn\/otsmobile\/app\/mgs\/mgw\.htm/i.test(url)) {
    const headers = ($request && $request.headers) || {};
    let headopt = "";
    for (const key of Object.keys(headers)) {
      if (key.toLowerCase() === "operation-type") {
        headopt = headers[key];
        break;
      }
    }

    const list12306 = [
      // "com.cars.otsmobile.bangbangSafe.deciveInfo", // 设备序列号
      // "com.cars.otsmobile.checkLoginStatus", // 登录信息
      // "com.cars.otsmobile.city",
      // "com.cars.otsmobile.initCountry",
      // "com.cars.otsmobile.initNewSysCache",
      // "com.cars.otsmobile.initProvince",
      "com.cars.otsmobile.integration.activityBanner", // 活动横幅
      "com.cars.otsmobile.memberInfo.getMemberQa", // 铁路会员 常见问题
      // "com.cars.otsmobile.memberInfo.integrationHomeInit", // 铁路会员 会员信息
      // "com.cars.otsmobile.newHomePage.getWeatherByStationCode", // 天气信息
      "com.cars.otsmobile.newHomePage.initData", // 热门资讯
      "com.cars.otsmobile.newHomePageBussData", // 商品信息流
      // "com.cars.otsmobile.newHomePageRefresh",
      "com.cars.otsmobile.paySuccBuss.bussEntryShow" // 商业推广（已支付页底部推广）
      // "com.cars.otsmobile.travelPage.initData", // 出行服务
    ];

    if (list12306.includes(headopt)) {
      // 圈X script-request-header 必须返回带 status 的响应对象才会本地截断
      $done({
        status: "HTTP/1.1 200 OK",
        headers: { "Content-Type": "application/json;charset=UTF-8" },
        body: "{}"
      });
      return;
    }
  }

  // 订单查询、面容登录、查票等正常请求原样放行
  $done({});
})();