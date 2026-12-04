const cl = Number($request.headers["Content-Length"] || $request.headers["content-length"] || 0);
if (cl >= 500 || ($response.body && $response.body.length >= 500)) {
  $done({ body: "none" });
} else {
  $done({});
}