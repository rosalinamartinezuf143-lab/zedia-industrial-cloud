# 泽叠智造工业云

基于 React 19、TypeScript 与 Vite 构建的单页前端项目，包含采购商、供应商和平台运营三个可切换的演示工作台。

## 本地运行

需要 Node.js 20 或更高版本。

```bash
npm install
npm run dev
```

浏览器打开终端输出的本地地址。生产构建可用：

```bash
npm run build
npm run preview
```

## GitHub Pages 部署

推送到仓库的 `main` 分支后，`.github/workflows/deploy-pages.yml` 会自动构建并发布。首次在 GitHub 仓库的 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**。

## 腾讯云部署

项目为纯前端 SPA，构建产物位于 `dist/`。推荐部署到腾讯云轻量应用服务器 + Nginx：

1. 在服务器执行 `npm install && npm run build`，并将 `dist/` 上传到 `/var/www/zedia-industrial-cloud`。
2. 将 `deploy/nginx.conf` 放到 Nginx 的站点配置目录，替换域名并重载 Nginx。
3. 为正式国内域名完成 ICP 备案，并配置 HTTPS 证书。

注意：当前版本为高保真交互演示，订单、支付、账号与物流数据仅保存在浏览器内存中；正式上线前需要接入后端、身份认证、支付与持久化数据库。
