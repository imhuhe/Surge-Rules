// 美团我的页面净化：删除 settings 字段（钱包、工具等）
let body = JSON.parse($response.body);
if (body.data) {
    // 删除 settings，订单以下的钱包、工具等都没了
    body.data.settings = [];
    // 删除其他营销字段
    body.data.allLevelData = [];
    body.data.showHomepageAnimation = false;
    body.data.showMajorUpgrade = false;
}
$done({body: JSON.stringify(body)});
