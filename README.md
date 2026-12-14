# Surge-Rules

四台设备（iMac / MacBook Air / iPhone / iPad）共用的 Surge 规则数据。**这里只放数据，不放配置**——
规则顺序、策略组、设备差异全在 `~/GitHub/surge/src/base.conf`。

被引用方式：`https://cdn.jsdelivr.net/gh/imhuhe/Surge-Rules@main/<文件名>.list`。

## 命名原则

**文件名 = 它喂的策略组。** 加新域名时先问"它属于哪个组"，组名就是文件名。

例外只有三类：喂 `DIRECT` 的（Apple、Apple-Push、Direct、Special）、喂 `REJECT` 的（Hijacking、HTTPDNS，
都走 `pre-matching`）、以及设备相关的 `Tailnet`。

一张 `.list` 只能喂一个策略组。需要给单个服务钉死地区时，别拆表——在 `base.conf` 里写一条精确规则，
排在对应 `RULE-SET` 之前（例：`DOMAIN,tv.apple.com,Media`）。

## 清单

| 文件 | 喂给 | 规则条数 |
|---|---|---|
| `Hijacking.list` | REJECT（pre-matching） | 228 |
| `HTTPDNS.list` | REJECT（pre-matching） | 54 |
| `Apple.list` | DIRECT | 102 |
| `Apple-Push.list` | DIRECT（9 条 `AND,(TCP,5223,IP-CIDR)`） | 9 |
| `Direct.list` | DIRECT（人工例外） | 8 |
| `Special.list` | DIRECT | 121 |
| `Tailnet.list` | Tailnet Route | 3 |
| `Claude.list` | Claude | 34 |
| `Media.list` | Media | 174 |
| `AI-Suite.list` | AI Suite | 241 |
| `Proxy.list` | Proxy | 1096 |
| `Microsoft.list` | Proxy | 869 |
| `Google.list` | Proxy | 12 |
| `Domestic.list` | Domestic | 367 |
| `ASN-China.list` | Domestic | 5076 |
| `AdBlock.list` | Ad Block | 8357 |

## 三条硬规矩

1. **加表前先查关键词。** `Proxy.list` 里有 `DOMAIN-KEYWORD,github`、`Google.list` 里有
   `DOMAIN-KEYWORD,google`。曾经有一张 26 行的 `GitHub.list`，其中 22 条被关键词挡住、从来没生效过。
2. **`ASN-China.list` 是外部副本**：来自 `VirgilClyne/GetSomeFries`，GPL-3.0，逐字节未改。
   改它要连带改许可证声明；上游最后更新 2025-06-06。
3. **别在表里手写 `# > 分区` 给人看**，除非这张表由人维护。从别处整表拷来的（Domestic、Microsoft、
   Proxy、AdBlock）分区一次，下次同步就错位。

## 发布

改完 `git push` 之后，jsDelivr 的 `@main` 缓存不会立刻更新：

```bash
curl https://purge.jsdelivr.net/gh/imhuhe/Surge-Rules@main/<文件名>
```

然后在四台设备上 `update_external_resource`，**最后**才跑 `~/GitHub/surge/bin/surge-deploy --apply`。
顺序反了，部署自带的断言会因设备还在用旧清单而假失败并自动回滚。

配置侧的操作手册在 `~/GitHub/surge/README.md`。
