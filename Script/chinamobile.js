// 中国移动去广告（Surge，iPhone 中国移动 12.6.0 抓包定制）
// 基于 muktsoen/SurgeRules ChinaMobile.js（原 ccyykk666 Loon 插件）裁剪：
// 启动广告清除；底部导航只保留「我的」；我的页去掉休闲娱乐、我的彩铃、云盘、
// 生活服务、特色业务；清活动弹窗与聚合弹窗。AES-CBC 加解密 + r-token 重签保留。
// 适配 Surge webview：响应头兼容数组，TextDecoder 输入转 Uint8Array。
function __cm_gfMul(a, b) {
  var p = 0;
  for (var i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    var hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p;
}
function __cm_gfPow(a, e) {
  var r = 1;
  while (e) {
    if (e & 1) r = __cm_gfMul(r, a);
    a = __cm_gfMul(a, a);
    e >>= 1;
  }
  return r;
}
function __cm_rotl8(x, n) {
  return ((x << n) | (x >> (8 - n))) & 0xff;
}
var __cm_SBOX = new Array(256);
var __cm_INV_SBOX = new Array(256);
for (var __cm_i = 0; __cm_i < 256; __cm_i++) {
  var __cm_inv = __cm_i === 0 ? 0 : __cm_gfPow(__cm_i, 254);
  var __cm_s = (__cm_inv ^ __cm_rotl8(__cm_inv, 1) ^ __cm_rotl8(__cm_inv, 2) ^ __cm_rotl8(__cm_inv, 3) ^ __cm_rotl8(__cm_inv, 4) ^ 0x63) & 0xff;
  __cm_SBOX[__cm_i] = __cm_s;
  __cm_INV_SBOX[__cm_s] = __cm_i;
}
function __cm_expandKey(keyBytes) {
  var Nk = keyBytes.length / 4;
  var Nr = Nk + 6;
  var w = new Array(4 * (Nr + 1));
  for (var i = 0; i < Nk; i++) {
    w[i] = ((keyBytes[4 * i] << 24) | (keyBytes[4 * i + 1] << 16) | (keyBytes[4 * i + 2] << 8) | keyBytes[4 * i + 3]) >>> 0;
  }
  var rcon = 1;
  for (i = Nk; i < 4 * (Nr + 1); i++) {
    var t = w[i - 1];
    if (i % Nk === 0) {
      t = (((__cm_SBOX[(t >> 16) & 0xff] << 24) | (__cm_SBOX[(t >> 8) & 0xff] << 16) | (__cm_SBOX[t & 0xff] << 8) | __cm_SBOX[(t >> 24) & 0xff]) ^ (rcon << 24)) >>> 0;
      rcon = __cm_gfMul(rcon, 2);
    } else if (Nk > 6 && i % Nk === 4) {
      t = ((__cm_SBOX[(t >> 24) & 0xff] << 24) | (__cm_SBOX[(t >> 16) & 0xff] << 16) | (__cm_SBOX[(t >> 8) & 0xff] << 8) | __cm_SBOX[t & 0xff]) >>> 0;
    }
    w[i] = (w[i - Nk] ^ t) >>> 0;
  }
  return { w: w, Nr: Nr };
}
function __cm_addRoundKey(s, w, round) {
  for (var c = 0; c < 4; c++) {
    var word = w[round * 4 + c];
    s[4 * c] ^= (word >>> 24) & 0xff;
    s[4 * c + 1] ^= (word >>> 16) & 0xff;
    s[4 * c + 2] ^= (word >>> 8) & 0xff;
    s[4 * c + 3] ^= word & 0xff;
  }
}
function __cm_subBytes(s) {
  for (var i = 0; i < 16; i++) s[i] = __cm_SBOX[s[i]];
}
function __cm_invSubBytes(s) {
  for (var i = 0; i < 16; i++) s[i] = __cm_INV_SBOX[s[i]];
}
function __cm_shiftRows(s) {
  var t = s.slice();
  for (var r = 1; r < 4; r++) for (var c = 0; c < 4; c++) s[4 * c + r] = t[4 * ((c + r) % 4) + r];
}
function __cm_invShiftRows(s) {
  var t = s.slice();
  for (var r = 1; r < 4; r++) for (var c = 0; c < 4; c++) s[4 * c + r] = t[4 * ((c - r + 4) % 4) + r];
}
function __cm_mixColumns(s) {
  for (var c = 0; c < 4; c++) {
    var i = 4 * c;
    var a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
    s[i] = __cm_gfMul(a0, 2) ^ __cm_gfMul(a1, 3) ^ a2 ^ a3;
    s[i + 1] = a0 ^ __cm_gfMul(a1, 2) ^ __cm_gfMul(a2, 3) ^ a3;
    s[i + 2] = a0 ^ a1 ^ __cm_gfMul(a2, 2) ^ __cm_gfMul(a3, 3);
    s[i + 3] = __cm_gfMul(a0, 3) ^ a1 ^ a2 ^ __cm_gfMul(a3, 2);
  }
}
function __cm_invMixColumns(s) {
  for (var c = 0; c < 4; c++) {
    var i = 4 * c;
    var a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3];
    s[i] = __cm_gfMul(a0, 14) ^ __cm_gfMul(a1, 11) ^ __cm_gfMul(a2, 13) ^ __cm_gfMul(a3, 9);
    s[i + 1] = __cm_gfMul(a0, 9) ^ __cm_gfMul(a1, 14) ^ __cm_gfMul(a2, 11) ^ __cm_gfMul(a3, 13);
    s[i + 2] = __cm_gfMul(a0, 13) ^ __cm_gfMul(a1, 9) ^ __cm_gfMul(a2, 14) ^ __cm_gfMul(a3, 11);
    s[i + 3] = __cm_gfMul(a0, 11) ^ __cm_gfMul(a1, 13) ^ __cm_gfMul(a2, 9) ^ __cm_gfMul(a3, 14);
  }
}
function __cm_encryptBlock(input, exp) {
  var s = input.slice();
  __cm_addRoundKey(s, exp.w, 0);
  for (var round = 1; round < exp.Nr; round++) {
    __cm_subBytes(s);
    __cm_shiftRows(s);
    __cm_mixColumns(s);
    __cm_addRoundKey(s, exp.w, round);
  }
  __cm_subBytes(s);
  __cm_shiftRows(s);
  __cm_addRoundKey(s, exp.w, exp.Nr);
  return s;
}
function __cm_decryptBlock(input, exp) {
  var s = input.slice();
  __cm_addRoundKey(s, exp.w, exp.Nr);
  for (var round = exp.Nr - 1; round >= 1; round--) {
    __cm_invShiftRows(s);
    __cm_invSubBytes(s);
    __cm_addRoundKey(s, exp.w, round);
    __cm_invMixColumns(s);
  }
  __cm_invShiftRows(s);
  __cm_invSubBytes(s);
  __cm_addRoundKey(s, exp.w, 0);
  return s;
}
function __cm_toArray(data) {
  var out = new Array(data.length);
  for (var i = 0; i < data.length; i++) out[i] = data[i] & 0xff;
  return out;
}
function __cm_cbcEncrypt(data, key, iv) {
  var exp = __cm_expandKey(key);
  var pad = 16 - (data.length % 16);
  var out = [];
  var prev = iv.slice();
  for (var off = 0; off < data.length + pad; off += 16) {
    var block = new Array(16);
    for (var i = 0; i < 16; i++) {
      block[i] = ((off + i < data.length ? data[off + i] : pad) ^ prev[i]) & 0xff;
    }
    var enc = __cm_encryptBlock(block, exp);
    for (var j = 0; j < 16; j++) out.push(enc[j]);
    prev = enc;
  }
  return out;
}
function __cm_cbcDecrypt(data, key, iv) {
  if (data.length === 0 || data.length % 16 !== 0) throw new Error("bad ciphertext length");
  var exp = __cm_expandKey(key);
  var out = [];
  var prev = iv.slice();
  for (var off = 0; off < data.length; off += 16) {
    var block = data.slice(off, off + 16);
    var dec = __cm_decryptBlock(block, exp);
    for (var i = 0; i < 16; i++) dec[i] ^= prev[i];
    for (var j = 0; j < 16; j++) out.push(dec[j]);
    prev = block;
  }
  var pad = out[out.length - 1];
  if (pad < 1 || pad > 16) throw new Error("bad padding");
  for (var i = 0; i < pad; i++) {
    if (out[out.length - 1 - i] !== pad) throw new Error("bad padding");
  }
  return out.slice(0, out.length - pad);
}
if (typeof $crypto === "undefined") {
  var $crypto = {
    aes: {
      encrypt: function (data, opts) {
        if (!opts || opts.mode !== "cbc" || opts.padding !== "pkcs7") throw new Error("unsupported aes options");
        return { ciphertext: __cm_cbcEncrypt(__cm_toArray(data), __cm_toArray(opts.key), __cm_toArray(opts.iv)) };
      },
      decrypt: function (data, opts) {
        if (!opts || opts.mode !== "cbc" || opts.padding !== "pkcs7") throw new Error("unsupported aes options");
        return __cm_cbcDecrypt(__cm_toArray(data), __cm_toArray(opts.key), __cm_toArray(opts.iv));
      }
    }
  };
}

// Surge 移植：$argument 解析。Loon 传对象，Surge 传字符串（模块 argument 参数）。
// 字符串格式为分号分隔的 k:v（模块里拼，不含逗号，避免 [Script] 行解析问题）。
// 无法识别的值不写入，交给脚本内 ARGUMENT_DEFAULTS 兜底（占位符未替换时也安全）。
function __parseSurgeArgs() {
  var a = (typeof $argument !== "undefined") ? $argument : undefined;
  if (a && typeof a === "object") return a;
  var o = {};
  if (typeof a === "string") {
    var parts = a.split(";");
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split(":");
      if (kv.length === 2) {
        if (kv[1] === "true" || kv[1] === "1") o[kv[0]] = true;
        else if (kv[1] === "false" || kv[1] === "0") o[kv[0]] = false;
      }
    }
  }
  return o;
}

(function () {
  "use strict";

  if (
    typeof $response !== "object" ||
    Number($response.status) !== 200 ||
    !$response.body ||
    typeof $request !== "object" ||
    !$request.url
  ) {
    $done({});
    return;
  }

  var responseBody = $response.body;
  var url = String($request.url);

  var AES_KEY = "RYV0hCV1lV25KYVJ";
  var AES_IV = "VjFSQ1ZtVkQxRTlQ";
  var H5_AES_KEY = "UVic06tpXgMNiApm";
  var H5_AES_IV = "9791027341711819";
  var RECHARGE_AES_KEY = "043AOQGK6ykklyZA";

  var ARGUMENTS = __parseSurgeArgs();

  var ARGUMENT_DEFAULTS = {
    HideTopFamily: false,
    HideTopAge: false,
    HideTopPhone: false,
    HideTopNearby: false,
    HideTopAI: false,
    HideTopEnterprise: false,
    BottomClean: true,
    MineClean: true
  };

  function enabled(name) {
    var value = Object.prototype.hasOwnProperty.call(ARGUMENTS, name)
      ? ARGUMENTS[name]
      : ARGUMENT_DEFAULTS[name];
    return value === true || value === "true" || value === 1 || value === "1";
  }

  // Surge 移植补充：Loon Rewrite 两条（原 response.json 改写），在解密前处理。
  if (/\/i\/v1\/pay\/popWindowQry\//.test(url)) {
    try {
      var __pop = JSON.parse(responseBody);
      if (__pop && typeof __pop === "object") __pop.data = null;
      $done({body: JSON.stringify(__pop)});
    } catch (e) { $done({}); }
    return;
  }
  if (/AdInfoFilter\/getAdInfos(?:\?|$)/.test(url) && enabled("MineClean")) {
    try {
      var __ad = JSON.parse(responseBody);
      if (__ad && typeof __ad === "object") __ad.body = [];
      $done({body: JSON.stringify(__ad)});
    } catch (e) { $done({}); }
    return;
  }

  var isNavigationRequest = /\/DN\/init\/getNavigation(?:\?|$)/.test(url);
  if (
    isNavigationRequest &&
    !enabled("HideTopFamily") &&
    !enabled("HideTopAge") &&
    !enabled("HideTopPhone") &&
    !enabled("HideTopNearby") &&
    !enabled("HideTopEnterprise") &&
    !enabled("BottomClean")
  ) {
    $done({});
    return;
  }

  var isBottomNavigationRequest = /\/DN\/bottomNavigationService\/getNavigationInfo(?:\?|$)/.test(url);
  if (isBottomNavigationRequest && !enabled("BottomClean")) {
    $done({});
    return;
  }

  var isMyPageRequest = /\/DN\/myPageNew\/getMyPageNew(?:\?|$)/.test(url);
  if (isMyPageRequest && !enabled("MineClean")) {
    $done({});
    return;
  }

  var isRechargeRequest = /\/i\/v1\/cust\/(?:aiMainQry|iopBatchQry)\//.test(url);
  var isH5ServicePageRequest = /^https:\/\/h\.app\.coc\.10086\.cn\/biz-orange\/DA\/baseServiceFunction\/getAdverList(?:\?|$)/.test(url);
  var isH5Request =
    isH5ServicePageRequest ||
    /\/(?:DH\/(?:message_query\/message\/query\/list|myCardVoucher\/getBannerList)|DA\/commonBoard\/getCommonBoard)(?:\?|$)/.test(url);
  var xPen = isRechargeRequest
    ? ""
    : String(getHeader($response.headers, "x-pen"));

  var isSearchSdk = /\/ngpsie\/psieapi\/psiesearchsdkserver\/search\/homePage\/(?:searchIndex|hotSearch|mobilePreferenceInfo)(?:\?|$)/.test(url);
  if (
    !isSearchSdk && (
      (!isRechargeRequest && isH5Request && xPen !== "1") ||
      (!isRechargeRequest && !isH5Request && xPen !== "14")
    )
  ) {
    $done({});
    return;
  }

  var encoder = new TextEncoder();
  var decoder = new TextDecoder();
  var utf8Encode = function (text) { return encoder.encode(text); };
  var utf8Decode = function (bytes) { return decoder.decode(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)); };

  var BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var BASE64_DECODE = (function () {
    var map = [];
    for (var i = 0; i < 64; i++) map[BASE64.charCodeAt(i)] = i;
    return map;
  })();

  function base64Decode(text) {
    text = String(text).replace(/\s+/g, "");
    var length = text.length;
    if (!length || length % 4 !== 0) throw new Error("base64");
    var padding = text.charCodeAt(length - 1) === 61
      ? (text.charCodeAt(length - 2) === 61 ? 2 : 1)
      : 0;
    var bytes = new Uint8Array((length >>> 2) * 3 - padding);
    var output = 0;
    for (var i = 0; i < length; i += 4) {
      var c0 = BASE64_DECODE[text.charCodeAt(i)];
      var c1 = BASE64_DECODE[text.charCodeAt(i + 1)];
      var code2 = text.charCodeAt(i + 2);
      var code3 = text.charCodeAt(i + 3);
      var c2 = code2 === 61 ? 0 : BASE64_DECODE[code2];
      var c3 = code3 === 61 ? 0 : BASE64_DECODE[code3];
      if (
        c0 === undefined ||
        c1 === undefined ||
        c2 === undefined ||
        c3 === undefined
      ) throw new Error("base64");
      var value = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
      bytes[output++] = (value >>> 16) & 0xff;
      if (code2 !== 61) bytes[output++] = (value >>> 8) & 0xff;
      if (code3 !== 61) bytes[output++] = value & 0xff;
    }
    return bytes;
  }

  function base64Encode(bytes) {
    var text = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i];
      var b = i + 1 < bytes.length ? bytes[i + 1] : 0;
      var c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      var value = (a << 16) | (b << 8) | c;
      text += BASE64.charAt((value >>> 18) & 0x3f);
      text += BASE64.charAt((value >>> 12) & 0x3f);
      text += i + 1 < bytes.length ? BASE64.charAt((value >>> 6) & 0x3f) : "=";
      text += i + 2 < bytes.length ? BASE64.charAt(value & 0x3f) : "=";
    }
    return text;
  }

  function aesCbcEncrypt(bytes, key, iv) {
    return $crypto.aes.encrypt(bytes, { mode: "cbc", key: key, iv: iv, padding: "pkcs7" }).ciphertext;
  }

  function aesCbcDecrypt(bytes, key, iv) {
    return $crypto.aes.decrypt(bytes, { mode: "cbc", key: key, iv: iv, padding: "pkcs7" });
  }

  function leftRotate(value, count) {
    return ((value << count) | (value >>> (32 - count))) >>> 0;
  }

  function md5(text) {
    var bytes = Array.from(utf8Encode(text));
    var bitLength = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var low = bitLength >>> 0;
    var high = Math.floor(bitLength / 0x100000000) >>> 0;
    for (var i = 0; i < 4; i++) bytes.push((low >>> (8 * i)) & 0xff);
    for (i = 0; i < 4; i++) bytes.push((high >>> (8 * i)) & 0xff);

    var shifts = [
      7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
      5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
      4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
      6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
    ];
    var constants = [];
    for (i = 0; i < 64; i++) constants[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;

    var a0 = 0x67452301;
    var b0 = 0xefcdab89;
    var c0 = 0x98badcfe;
    var d0 = 0x10325476;

    for (var offset = 0; offset < bytes.length; offset += 64) {
      var words = new Array(16);
      for (i = 0; i < 16; i++) {
        var at = offset + i * 4;
        words[i] = (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
      }
      var a = a0;
      var b = b0;
      var c = c0;
      var d = d0;
      for (i = 0; i < 64; i++) {
        var f;
        var g;
        if (i < 16) {
          f = (b & c) | (~b & d);
          g = i;
        } else if (i < 32) {
          f = (d & b) | (~d & c);
          g = (5 * i + 1) % 16;
        } else if (i < 48) {
          f = b ^ c ^ d;
          g = (3 * i + 5) % 16;
        } else {
          f = c ^ (b | ~d);
          g = (7 * i) % 16;
        }
        var oldD = d;
        d = c;
        c = b;
        var sum = (a + (f >>> 0) + constants[i] + words[g]) >>> 0;
        b = (b + leftRotate(sum, shifts[i])) >>> 0;
        a = oldD;
      }
      a0 = (a0 + a) >>> 0;
      b0 = (b0 + b) >>> 0;
      c0 = (c0 + c) >>> 0;
      d0 = (d0 + d) >>> 0;
    }

    function littleEndianHex(value) {
      var result = "";
      for (var i = 0; i < 4; i++) result += ("0" + ((value >>> (i * 8)) & 0xff).toString(16)).slice(-2);
      return result;
    }

    return littleEndianHex(a0) + littleEndianHex(b0) + littleEndianHex(c0) + littleEndianHex(d0);
  }

  function getHeader(headers, wanted) {
    if (!headers) return undefined;
    wanted = wanted.toLowerCase();
    if (Array.isArray(headers)) {
      for (var i = 0; i < headers.length; i += 1) {
        var item = headers[i];
        if (!item) continue;
        var field = item.field || item.name || item.key;
        if (field && String(field).toLowerCase() === wanted) return item.value;
      }
      return undefined;
    }
    for (var name in headers) {
      if (Object.prototype.hasOwnProperty.call(headers, name) && name.toLowerCase() === wanted) return headers[name];
    }
    return undefined;
  }

  function copyHeaders(headers) {
    var out = {};
    if (Array.isArray(headers)) {
      for (var i = 0; i < headers.length; i += 1) {
        var item = headers[i];
        if (!item) continue;
        var field = item.field || item.name || item.key;
        if (field) out[field] = item.value;
      }
    } else if (headers && typeof headers === "object") {
      for (var name in headers) {
        if (Object.prototype.hasOwnProperty.call(headers, name)) out[name] = headers[name];
      }
    }
    return out;
  }

  function setHeader(headers, wanted, value) {
    var lower = wanted.toLowerCase();
    for (var name in headers) {
      if (Object.prototype.hasOwnProperty.call(headers, name) && name.toLowerCase() === lower) {
        headers[name] = value;
        return;
      }
    }
    headers[wanted] = value;
  }

  function deleteHeader(headers, wanted) {
    var lower = wanted.toLowerCase();
    for (var name in headers) {
      if (Object.prototype.hasOwnProperty.call(headers, name) && name.toLowerCase() === lower) delete headers[name];
    }
  }

  function decryptJson(ciphertext, keyText, ivText) {
    return JSON.parse(
      utf8Decode(
        aesCbcDecrypt(
          base64Decode(ciphertext),
          utf8Encode(keyText),
          utf8Encode(ivText)
        )
      )
    );
  }

  function encryptJson(payload, keyText, ivText) {
    return base64Encode(
      aesCbcEncrypt(
        utf8Encode(JSON.stringify(payload)),
        utf8Encode(keyText),
        utf8Encode(ivText)
      )
    );
  }

  function signedResult(body) {
    var nonce = getHeader($request.headers, "x-nonce");
    if (nonce === undefined || nonce === null || nonce === "") {
      throw new Error("nonce");
    }

    var headers = copyHeaders($response.headers);
    setHeader(headers, "r-token", md5(String(nonce) + "+" + body));
    deleteHeader(headers, "content-length");
    return { body: body, headers: headers };
  }

  function isWaterfallArea(area) {
    if (!area) return false;
    if (String(area.waterfall) === "1") return true;

    if (Array.isArray(area.additionInfo)) {
      for (var index = 0; index < area.additionInfo.length; index += 1) {
        var item = area.additionInfo[index];
        if (
          String(item && item.name).toLowerCase() === "waterfall" &&
          String(item && item.value) === "1"
        ) return true;
      }
    }

    return !!(
      area.additionInfoMap &&
      String(area.additionInfoMap.waterfall) === "1"
    );
  }

  function filterHomePage(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.areaList)) return false;
    var changed = false;
    var keepAreas = { "20250829006": true, "20250829008": true };
    var keepCoreQuery = {
      "流量剩余查询三端": true,
      "余额查询三端（老余额）": true,
      "通话剩余查询三端": true,
      "其他流量双端RN链接": true,
      "充话费": true,
      "三端办套餐": true
    };
    var keepTools = {
      "服务大厅": true,
      "查账单": true,
      "专属客服": true,
      "我的卡券": true
    };
    var before = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      return keepAreas[String(area && area.areaId)];
    });
    if (body.areaList.length !== before) changed = true;
    body.areaList.forEach(function (area) {
      var areaId = String(area && area.areaId);
      var allow = areaId === "20250829006" ? keepCoreQuery : areaId === "20250829008" ? keepTools : null;
      if (!allow || !Array.isArray(area.moduleList)) return;
      area.moduleList.forEach(function (module) {
        if (!Array.isArray(module.adverList)) return;
        var adBefore = module.adverList.length;
        module.adverList = module.adverList.filter(function (ad) {
          var name = String((ad && (ad.activityName || ad.vSubject1 || ad.vSubject7 || ad.vSubject)) || "");
          return !!allow[name];
        });
        if (module.adverList.length !== adBefore) changed = true;
      });
    });
    if (body.lastPage !== true) { body.lastPage = true; changed = true; }
    return changed;
  }

  function shouldHideTopTab(tab) {
    var channelId = String(tab && tab.channelId || "");
    if (channelId === "P00000063396") return enabled("HideTopFamily");
    if (channelId === "P00000063397") return enabled("HideTopAge");
    if (channelId === "P00000090722") return enabled("HideTopPhone");
    if (channelId === "P00000090723") return enabled("HideTopNearby");
    if (channelId === "P00000091556") return enabled("HideTopEnterprise");
    return false;
  }

  var CM_BLANK_IMG = "https://res.app.coc.10086.cn/zmfs/blank.png";
  var CM_BLANK_URL = "https://res.app.coc.10086.cn/zmfs/blank.html";

  function cmClearBubble(n) {
    var changed = false;
    var keys = ["bubble", "bubbleShow", "bubbleText1", "bubbleText2", "bubbleText3", "bubbleText4", "bubbleText5"];
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      var want = (k === "bubble" || k === "bubbleShow") ? "0" : "";
      if (Object.prototype.hasOwnProperty.call(n, k) && String(n[k]) !== want) {
        n[k] = want;
        changed = true;
      }
    }
    return changed;
  }

  function cleanNavList(list) {
    if (!Array.isArray(list)) return false;
    var changed = false;
    for (var i = list.length - 1; i >= 0; i -= 1) {
      var n = list[i];
      if (!n || typeof n !== "object") continue;
      var ic = String(n.iconType || "");
      if (ic === "6" || ic === "7") {
        list.splice(i, 1);
        changed = true;
        continue;
      }
      if (ic === "3") {
        if (String(n.lingxiFlag || "") !== "0" || n.lingxiPicture || n.lingxiPictureGlobal) changed = true;
        n.lingxiFlag = "0";
        n.lingxiPicture = "";
        n.lingxiPictureGlobal = "";
        if (cmClearBubble(n)) changed = true;
      } else if (ic === "2" || ic === "4") {
        if (n.navigationName !== "" || n.navigationTitle !== "" || n.imgSelected !== CM_BLANK_IMG || n.navigationUrl !== CM_BLANK_URL) changed = true;
        n.navigationName = "";
        n.navigationTitle = "";
        n.imgSelected = CM_BLANK_IMG;
        n.imgUnSelected = CM_BLANK_IMG;
        n.filePath = "";
        n.mobileFileUrl = "";
        n.uploadType = "";
        n.navigationType = "1";
        n.nativeFunc = "";
        n.sdkType = "";
        n.navigationUrl = CM_BLANK_URL;
        n.isSso = 0;
        n.ssoUrlAddr = "";
        n.loginType = 0;
        n.lingxiFlag = "0";
        n.lingxiPicture = "";
        n.lingxiPictureGlobal = "";
        if (cmClearBubble(n)) changed = true;
      } else {
        if (cmClearBubble(n)) changed = true;
      }
    }
    return changed;
  }

  function refineNavContainer(node) {
    if (!node || typeof node !== "object") return false;
    var changed = false;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i += 1) {
        if (refineNavContainer(node[i])) changed = true;
      }
      return changed;
    }
    if (Array.isArray(node.navigationList)) {
      if (cleanNavList(node.navigationList)) changed = true;
    }
    for (var key in node) {
      if (!Object.prototype.hasOwnProperty.call(node, key) || key === "navigationList") continue;
      if (node[key] && typeof node[key] === "object") {
        if (refineNavContainer(node[key])) changed = true;
      }
    }
    return changed;
  }

  function filterNavigation(payload) {
    var body = payload && payload.rspBody;
    if (!body) return false;
    var changed = false;

    var topTabs = body.labelList && body.labelList.topTabList;
    if (Array.isArray(topTabs)) {
      var topCount = topTabs.length;
      if (topTabs.length > 1) {
        body.labelList.topTabList = topTabs.slice(0, 1);
      }
      if (body.labelList.topTabList.length !== topCount) changed = true;
    }

    if (enabled("BottomClean")) {
      if (refineNavContainer(body)) changed = true;
      if (Array.isArray(body.classificationList)) {
        body.classificationList.forEach(function (item) {
          if (item && Array.isArray(item.bannerList) && item.bannerList.length > 0) {
            item.bannerList = [];
            changed = true;
          }
        });
      }
    }

    return changed;
  }

  function filterMetaverse(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.areaList)) return false;
    var changed = false;
    body.areaList.forEach(function (area) {
      if (area && String(area.isShow) !== "0") {
        area.isShow = "0";
        changed = true;
      }
    });
    return changed;
  }

  function filterSearchWords(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.searchWordList) || body.searchWordList.length === 0) return false;
    body.searchWordList = [];
    return true;
  }

  function filterMyPage(payload) {
    var body = payload && payload.rspBody;
    if (!body) return false;
    var changed = false;
    var keepAreas = { "20260104008": true };
    var keepCubes = { "20260104006": true };
    if (Array.isArray(body.areaList)) {
      var before = body.areaList.length;
      body.areaList = body.areaList.filter(function (area) {
        return !!keepAreas[String(area && area.areaId)];
      });
      if (body.areaList.length !== before) changed = true;
    }
    if (Array.isArray(body.cubeList)) {
      var cubeBefore = body.cubeList.length;
      body.cubeList = body.cubeList.filter(function (cube) {
        return !!keepCubes[String(cube && cube.areaId)];
      });
      if (body.cubeList.length !== cubeBefore) changed = true;
    }
    return changed;
  }

  function filterServicePages(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.areaList)) return false;
    var isRemainingPage = String(body.pageCode) === "00028";
    var isBalancePage = String(body.pageCode) === "00040";

    var waterfallAreas = {
      "20260320004": true,
      "20260320008": true,
      "20260320012": true,
      "20260320016": true,
      "20260320020": true
    };
    var waterfallFloors = {
      "20260320006": true,
      "20260320010": true,
      "20260320014": true,
      "20260320018": true,
      "20260320022": true
    };
    var clearWaterfall = !!(
      body.waterfall &&
      waterfallFloors[String(body.waterfall.floorCode)]
    );
    if (!clearWaterfall) {
      for (var areaIndex = 0; areaIndex < body.areaList.length; areaIndex += 1) {
        var areaId = String(
          body.areaList[areaIndex] && body.areaList[areaIndex].areaId
        );
        if (waterfallAreas[areaId]) {
          clearWaterfall = true;
          break;
        }
      }
    }

    var removedAreas = {
      "20230515006": true,
      "20230609002": true,
      "20230515007": true,
      "20230621006": true,
      "20230621022": true,
      "20230621026": true,
      "20230621030": true,
      "20230515017": true,
      "20230515018": true,
      "20230719002": true,
      "20240513002": true,
      "20230719004": true,
      "20260320004": true,
      "20260320008": true,
      "20260320012": true,
      "20260320016": true,
      "20260320020": true
    };
    if (enabled("MineClean")) {
      removedAreas["20230621010"] = true;
      removedAreas["20230621014"] = true;
    }
    if (isRemainingPage) {
      removedAreas["20230515019"] = true;
      removedAreas["20230612004"] = true;
    }
    if (isBalancePage) removedAreas["20230719010"] = true;

    var before = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      return !removedAreas[String(area && area.areaId)];
    });
    var changed = body.areaList.length !== before;

    if (
      clearWaterfall &&
      body.waterfall !== null &&
      body.waterfall !== undefined
    ) {
      body.waterfall = null;
      changed = true;
    }

    body.areaList.forEach(function (area) {
      if (!Array.isArray(area && area.moduleList)) return;
      var areaId = String(area.areaId);

      if (isRemainingPage && areaId === "20230510013") {
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module && module.adverList)) return;
          var adCount = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            var markId = String(adver && adver.markId);
            return markId !== "1392480007" && markId !== "1392480008" && markId !== "1065770457";
          });
          if (module.adverList.length !== adCount) changed = true;
        });
      }

      if (areaId === "20230515002") {
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module && module.adverList)) return;
          var adCount = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            return (
              String(adver && adver.markId) !== "1066197397" &&
              String(adver && adver.vSubject2) !== "领取本月红包"
            );
          });
          if (module.adverList.length !== adCount) changed = true;
        });
      }

      if (areaId === "20230515008") {
        var moduleCount = area.moduleList.length;
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module && module.adverList)) return;
          var adCount = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            return String(adver && adver.markId) !== "1535899052";
          });
          if (module.adverList.length !== adCount) changed = true;
        });
        area.moduleList = area.moduleList.filter(function (module) {
          return (
            String(module && module.moduleId) !== "market-banner-1-001" &&
            (!Array.isArray(module && module.adverList) || module.adverList.length > 0)
          );
        });
        if (area.moduleList.length !== moduleCount) changed = true;
      }
    });

    return changed;
  }

  function filterMessageRecommendations(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = false;

    for (var category in body) {
      if (!Object.prototype.hasOwnProperty.call(body, category) || !Array.isArray(body[category])) continue;
      var before = body[category].length;
      body[category] = body[category].filter(function (message) {
        return String(message && message.messageId) !== "1541887004";
      });
      if (body[category].length !== before) changed = true;
    }

    return changed;
  }

  function filterCouponRecommendations(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.adverList) || body.adverList.length === 0) return false;
    body.adverList = [];
    return true;
  }

  function filterRechargeCommonBoard(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.commonBoardDbList)) return false;
    var before = body.commonBoardDbList.length;
    body.commonBoardDbList = body.commonBoardDbList.filter(function (item) {
      return String(item && item.advLocation) !== "1";
    });
    return body.commonBoardDbList.length !== before;
  }

  function filterRechargePage(url, payload) {
    if (/\/i\/v1\/cust\/aiMainQry\//.test(url)) {
      if (!payload || String(payload.showFlag) === "0") return false;
      payload.showFlag = "0";
      return true;
    }

    if (/\/i\/v1\/cust\/iopBatchQry\//.test(url)) {
      if (
        !payload ||
        !Array.isArray(payload.specialOfferZone) ||
        payload.specialOfferZone.length === 0
      ) return false;
      payload.specialOfferZone = [];
      return true;
    }

    return false;
  }

  function filterStartInit(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = false;

    var topClearKeys = [
      "startImgurl",
      "actionUrl",
      "marketId",
      "videoUrl",
      "videoMarketId",
      "splitScreenUrl",
      "mZoneActionUrl"
    ];
    for (var i = 0; i < topClearKeys.length; i += 1) {
      var key = topClearKeys[i];
      if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== "") {
        body[key] = "";
        changed = true;
      }
    }

    if (
      Object.prototype.hasOwnProperty.call(body, "sdkAdWaitTime") &&
      Number(body.sdkAdWaitTime) !== 0
    ) {
      body.sdkAdWaitTime = 0;
      changed = true;
    }

    if (Object.prototype.hasOwnProperty.call(body, "msgOpenFlag") && String(body.msgOpenFlag) !== "0") {
      body.msgOpenFlag = "0";
      changed = true;
    }

    ["isSearchShow", "isT3SearchShow", "isT4SearchShow", "isOnlineServiceShow"].forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(body, key) && String(body[key]) !== "0") {
        body[key] = "0";
        changed = true;
      }
    });

    if (Object.prototype.hasOwnProperty.call(body, "startImgInfo")) {
      delete body.startImgInfo;
      changed = true;
    }

    var info = body.startImgInfo;
    if (info && typeof info === "object") {
      var infoClearKeys = [
        "startImgurl",
        "actionUrl",
        "marketId",
        "videoUrl",
        "videoActionUrl",
        "videoJumpText",
        "videoMarketId",
        "markTittle",
        "jumpText",
        "fullScreenJumpText"
      ];
      for (var j = 0; j < infoClearKeys.length; j += 1) {
        var infoKey = infoClearKeys[j];
        if (Object.prototype.hasOwnProperty.call(info, infoKey) && info[infoKey] !== "") {
          info[infoKey] = "";
          changed = true;
        }
      }
      if (Object.prototype.hasOwnProperty.call(info, "isOrFrequency") && String(info.isOrFrequency) !== "0") {
        info.isOrFrequency = "0";
        changed = true;
      }
      if (String(info.showSeconds || "") !== "0") {
        info.showSeconds = "0";
        changed = true;
      }

      var elementMap = info.elementMap;
      if (elementMap && typeof elementMap === "object") {
        var mapClearKeys = [
          "mobileImage",
          "ipadImage",
          "vLinkUrl",
          "imgId",
          "activityName",
          "vSubject",
          "activityJumpText"
        ];
        for (var k = 0; k < mapClearKeys.length; k += 1) {
          var mapKey = mapClearKeys[k];
          if (
            Object.prototype.hasOwnProperty.call(elementMap, mapKey) &&
            elementMap[mapKey] !== ""
          ) {
            elementMap[mapKey] = "";
            changed = true;
          }
        }
        if (
          Object.prototype.hasOwnProperty.call(elementMap, "showType") &&
          String(elementMap.showType) !== "0"
        ) {
          elementMap.showType = "0";
          changed = true;
        }
      }
    }

    return changed;
  }

  function filterAggregationData(payload) {
    var body = payload && payload.rspBody;
    if (!body) return false;
    var changed = false;

    var deleteKeys = [
      "topPullSecond",
      "notSufficientFundsAdver",
      "suspensionAdver",
      "iopBirthdayPopup",
      "iopBridalGiftPopup",
      "cardPopup",
      "cardReminderPopup",
      "esimPopup",
      "lingxiEpiphany",
      "maskedInfoDbList",
      "drawerOpens",
      "englishPop",
      "uighurDrop",
      "cardAdvers"
    ];
    for (var i = 0; i < deleteKeys.length; i += 1) {
      var key = deleteKeys[i];
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        delete body[key];
        changed = true;
      }
    }

    if (Array.isArray(body.popUpList)) {
      var popupCount = body.popUpList.length;
      body.popUpList = body.popUpList.filter(function (item) {
        return String(item && item.isAdvert) !== "1";
      });
      if (body.popUpList.length !== popupCount) changed = true;
    }

    var provinceConfig = body.provinceCodeChanage;
    if (provinceConfig && Array.isArray(provinceConfig.areaList)) {
      provinceConfig.areaList.forEach(function (area) {
        if (!Array.isArray(area.moduleList)) return;
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module.adverList)) return;
          var before = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            return JSON.stringify(adver).indexOf("签到") < 0;
          });
          if (module.adverList.length !== before) changed = true;
        });
      });
    }

    return changed;
  }

  try {
    if (isSearchSdk) {
      var searchEnv = JSON.parse(responseBody);
      if (!searchEnv || typeof searchEnv.data !== "string") { $done({}); return; }
      var searchPlain;
      try {
        searchPlain = JSON.parse(utf8Decode(aesCbcDecrypt(base64Decode(searchEnv.data), utf8Encode(H5_AES_KEY), utf8Encode(H5_AES_IV))));
      } catch (e) { $done({}); return; }
      var searchChanged = false;
      if (Array.isArray(searchPlain)) {
        if (searchPlain.length > 0) { searchPlain = []; searchChanged = true; }
      } else if (searchPlain && typeof searchPlain === "object") {
        ["searchDiscoveryData", "hotSearchData", "guessLike1Data", "guessLike2Data", "searchBoxData"].forEach(function (k) {
          if (Array.isArray(searchPlain[k]) && searchPlain[k].length > 0) { searchPlain[k] = []; searchChanged = true; }
        });
      }
      if (!searchChanged) { $done({}); return; }
      searchEnv.data = base64Encode(aesCbcEncrypt(utf8Encode(JSON.stringify(searchPlain)), utf8Encode(H5_AES_KEY), utf8Encode(H5_AES_IV)));
      $done({ body: JSON.stringify(searchEnv) });
      return;
    }

    if (isRechargeRequest) {
      var rechargeEnvelope = JSON.parse(responseBody);
      var rechargeOutParam =
        rechargeEnvelope &&
        rechargeEnvelope.data &&
        rechargeEnvelope.data.outParam;
      if (typeof rechargeOutParam !== "string" || rechargeOutParam === "") {
        $done({});
        return;
      }

      var rechargeCiphertext = utf8Decode(
        base64Decode(rechargeOutParam.replace(/\s/g, ""))
      ).replace(/\s/g, "");
      var rechargePayload = decryptJson(
        rechargeCiphertext,
        RECHARGE_AES_KEY,
        RECHARGE_AES_KEY
      );
      if (!filterRechargePage(url, rechargePayload)) {
        $done({});
        return;
      }

      rechargeEnvelope.data.outParam = base64Encode(
        utf8Encode(
          encryptJson(
            rechargePayload,
            RECHARGE_AES_KEY,
            RECHARGE_AES_KEY
          )
        )
      );
      $done({ body: JSON.stringify(rechargeEnvelope) });
      return;
    }

    if (isH5Request) {
      var messageEnvelope = JSON.parse(responseBody);
      if (!messageEnvelope || typeof messageEnvelope.body !== "string") {
        $done({});
        return;
      }

      var messagePayload = decryptJson(
        messageEnvelope.body,
        H5_AES_KEY,
        H5_AES_IV
      );
      var h5Changed = isH5ServicePageRequest
        ? filterServicePages(messagePayload)
        : /\/DH\/myCardVoucher\/getBannerList(?:\?|$)/.test(url)
          ? filterCouponRecommendations(messagePayload)
          : /\/DA\/commonBoard\/getCommonBoard(?:\?|$)/.test(url)
            ? filterRechargeCommonBoard(messagePayload)
            : filterMessageRecommendations(messagePayload);
      if (!h5Changed) {
        $done({});
        return;
      }

      messageEnvelope.body = encryptJson(
        messagePayload,
        H5_AES_KEY,
        H5_AES_IV
      );
      var messageBody = JSON.stringify(messageEnvelope);
      $done(signedResult(messageBody));
      return;
    }

    var declaredLength = parseInt(getHeader($response.headers, "content-length"), 10);
    if (declaredLength > 0 && declaredLength < responseBody.length) {
      responseBody = responseBody.slice(0, declaredLength);
    }

    var payload = decryptJson(responseBody, AES_KEY, AES_IV);

    if (/\/DH\/toast\/august\/getToast(?:\?|$)/.test(url)) {
      var toastBody = payload && payload.rspBody;
      var toastChanged = false;
      if (toastBody && Array.isArray(toastBody.activity) && toastBody.activity.length > 0) {
        toastBody.activity = [];
        toastChanged = true;
      }
      if (toastBody && Array.isArray(toastBody.service) && toastBody.service.length > 0) {
        toastBody.service = [];
        toastChanged = true;
      }
      if (toastChanged) {
        $done(signedResult(encryptJson(payload, AES_KEY, AES_IV)));
        return;
      }
      $done({});
      return;
    }

    if (/\/DN\/homepagePopup\/getSortInfo(?:\?|$)/.test(url)) {
      var popBody = payload && payload.rspBody;
      var popChanged = false;
      if (popBody && Array.isArray(popBody.popupSort) && popBody.popupSort.length > 0) {
        popBody.popupSort = [];
        popChanged = true;
      }
      if (popBody && Array.isArray(popBody.sortList) && popBody.sortList.length > 0) {
        popBody.sortList = [];
        popChanged = true;
      }
      if (popChanged) {
        $done(signedResult(encryptJson(payload, AES_KEY, AES_IV)));
        return;
      }
      $done({});
      return;
    }

    if (/\/DH\/message_query\/index\/getLatestPushMsg(?:\?|$)/.test(url)) {
      var pm = payload && payload.rspBody;
      if (pm && Array.isArray(pm.msgList) && pm.msgList.length > 0) {
        pm.msgList = [];
        $done(signedResult(encryptJson(payload, AES_KEY, AES_IV)));
        return;
      }
      $done({});
      return;
    }

    if (/\/DH\/msg\/ph\/unReadTotal(?:\?|$)/.test(url)) {
      var pu = payload && payload.rspBody;
      if (pu && (Number(pu.msgunread) !== 0 || Number(pu.actunread) !== 0)) {
        pu.msgunread = 0;
        pu.actunread = 0;
        $done(signedResult(encryptJson(payload, AES_KEY, AES_IV)));
        return;
      }
      $done({});
      return;
    }

    if (/\/DN\/searchWord\/getSearchWordInfo(?:\?|$)/.test(url)) {
      var ps = payload && payload.rspBody;
      if (ps && Array.isArray(ps.searchWordList) && ps.searchWordList.length > 0) {
        ps.searchWordList = [];
        $done(signedResult(encryptJson(payload, AES_KEY, AES_IV)));
        return;
      }
      $done({});
      return;
    }

    var changed = false;

    if (/\/DN\/titleBar\/getMetaverse(?:\?|$)/.test(url)) {
      changed = filterMetaverse(payload);
    } else if (/\/DN\/init\/startInit(?:\?|$)/.test(url)) {
      changed = filterStartInit(payload);
    } else if (/\/DN\/homePage\/getTopAreaList(?:\?|$)/.test(url)) {
      changed = filterHomePage(payload);
    } else if (/\/DN\/myPageNew\/getMyPageNew(?:\?|$)/.test(url)) {
      changed = filterMyPage(payload);
    } else if (/\/DN\/multipleInterfaces\/aggregationData(?:\?|$)/.test(url)) {
      changed = filterAggregationData(payload);
    } else if (isNavigationRequest || isBottomNavigationRequest) {
      changed = filterNavigation(payload);
    } else if (/\/DN\/searchWord\/getSearchWordInfo(?:\?|$)/.test(url)) {
      changed = filterSearchWords(payload);
    } else if (/\/DA\/baseServiceFunction\/getAdverList(?:\?|$)/.test(url)) {
      changed = filterServicePages(payload);
    }

    if (!changed) {
      $done({});
      return;
    }

    $done(signedResult(encryptJson(payload, AES_KEY, AES_IV)));
  } catch (error) {
    $done({});
  }
})();
