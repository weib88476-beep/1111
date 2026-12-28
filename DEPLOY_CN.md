# 洞见龙宫 · 国内纯静态部署指南

本项目已完成国内网络友好化适配：
- **零海外外链**：已移除 Google Fonts 外部字体依赖，改用国内设备秒开的原生中文字体栈。
- **相对路径打包**：已配置 `base: './'` 并通过模块打包洞穴图片，兼容**根域名**及**二级子目录**托管。
- **双模式兼容**：存在服务端接口（`/api/ai/vision`、`/api/ai/chat`）时优先调用实时 AI；纯静态托管无后端时自动无缝切换为**本地知识库**并清晰标注来源。

## 一、构建纯静态产物

在项目根目录执行：

```bash
npm install
npm run build
```

构建完成后，全部可部署文件位于 `dist/` 目录中。

## 二、常见国内静态托管部署方式

### 1. 腾讯云 EdgeOne Pages / 阿里云 ESA Pages
- 关联 GitHub 仓库或直接上传 `dist/` 文件夹。
- 构建命令：`npm run build`
- 输出目录：`dist`
- 无需配置 Rewrite 规则（本应用使用查询参数路由，直接访问 `index.html?spot=MG-A01` 即可）。

### 2. 阿里云 OSS / 腾讯云 COS 静态网站托管
- 将 `dist/` 内全部文件上传至存储桶根目录（或任意子目录，如 `/longgong/`）。
- 开启静态网站托管，默认首页设为 `index.html`。
- 绑定已备案域名并开启 HTTPS（手机调用摄像头扫码需要 HTTPS 环境）。

### 3. Trae / 其他支持国内访问的网页托管平台
- 直接导入仓库或上传 `dist/` 构建产物即可生成大陆可直接访问的链接。

## 三、常用直达链接参数（适合二维码与 NFC）

假设您的国内域名为 `https://example.cn/`：

- 首页：`https://example.cn/`
- 直达探索点 `MG-A01`：`https://example.cn/?spot=MG-A01`
- 直达探索点 `MG-D02`：`https://example.cn/?spot=MG-D02`
- 直达六大景区地图：`https://example.cn/?view=map`
- 直达某个景区（如 B 区碧水莲宫）：`https://example.cn/?view=map&area=B`
- 直达扫码/编号入口：`https://example.cn/?view=scan`
- 直达 AI 助手（梅山文化模式）：`https://example.cn/?view=chat&chatMode=culture`
- 青年研学离线视角：`https://example.cn/?role=youth&mode=offline`

## 四、关于国内大模型接口（可选进阶）

纯静态部署模式下，全部六大景区、12 个探索点、语音讲解、双难度任务、六枚数字印记、离线包、纪念册生成以及本地知识库识景/问答均可完整使用。若日后需要在国内服务器上开启实时多模态 AI，只需部署 `server.ts` 并把其中的模型调用替换为国内可访问的服务接口即可。
