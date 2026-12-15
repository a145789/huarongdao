## vue 版 华容道

基于 Vue 3 Vapor 模式（无虚拟 DOM）+ Pinia + UnoCSS 的华容道小游戏，支持暗黑模式。

## 技术栈

- [Vite+](https://viteplus.dev/)（`vp` 统一工具链：开发、构建、检查、格式化）
- [Vue 3.6 Vapor](https://vuejs.org/)（无虚拟 DOM 模式）
- [Pinia](https://pinia.vuejs.org/)
- [UnoCSS](https://unocss.dev/)

## 开发

```sh
vp install
vp dev
```

## 检查与构建

```sh
vp check # 格式与 Lint（Oxfmt + Oxlint）
vp run typecheck # TypeScript 7.1 + Vue Content Mapper，检查 .ts 与 .vue 模板类型
vp build
vp preview --port 5050
```

> `.vue` 类型检查使用 TypeScript 7.1 的 Content Mapper 协议，配置在 `tsconfig.json` 的 `contentMappers` 中，
> 通过 `tsc --runExternalCode --noEmit` 执行。

## 部署

```sh
pnpm deploy
```
