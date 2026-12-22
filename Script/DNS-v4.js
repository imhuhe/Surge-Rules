// DNS 脚本：返回 A 记录（IPv4），用于当前网络下 IPv6 出口不可达的字节系域名。
// 由 profile 的 [Host] 通过 script: 名称引用；失败时回退标准解析。

const HOST = $domain;
const URL = 'http://119.29.29.29/d?dn=' + encodeURIComponent(HOST);

$httpClient.get({ url: URL, timeout: 2 }, function (error, response, data) {
  if (error || !response || response.status !== 200 || !data) {
    $done({});
    return;
  }

  const ips = String(data)
    .split(';')
    .map(function (item) { return item.trim(); })
    .filter(function (item) { return /^\d{1,3}(\.\d{1,3}){3}$/.test(item); });

  if (ips.length === 0) {
    $done({});
    return;
  }

  $done({ addresses: ips, ttl: 60 });
});
