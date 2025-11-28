# 🔄 3D 模型格式转换器

一个现代化的、功能强大的 3D 模型格式转换工具，基于 Next.js 15 和 TypeScript 构建。

## ✨ 特性

- 🎯 **多格式支持**: 支持 20+ 种 3D 模型格式（STEP、OBJ、STL、GLTF、FBX等）
- 📉 **智能转换**: 严格遵循维度转换规则（高精度→低精度）
- 🖱️ **拖拽上传**: 支持拖拽和批量文件上传
- 📊 **实时进度**: 详细的转换进度和状态跟踪
- 🌙 **现代UI**: 基于Tailwind CSS的响应式设计
- ⚡ **高性能**: 客户端转换，保护隐私
- 🔧 **可扩展**: 模块化架构，易于添加新格式

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建生产版本

```bash
npm run build
npm start
```

## 📋 支持的格式

### 3D 模型格式
- **高精度**: STEP (.step, .stp), IGES (.iges, .igs)
- **中等精度**: FBX (.fbx), OBJ (.obj), DAE (.dae), 3DS (.3ds), X3D (.x3d)
- **Web 优化**: GLTF (.gltf), GLB (.glb)
- **网格格式**: STL (.stl), PLY (.ply), OFF (.off)

### 图像格式 (即将支持)
- PNG, JPEG, WebP, SVG, GIF, BMP, TIFF, AVIF

### 压缩格式 (即将支持)
- ZIP, RAR, 7Z, TAR, GZ

## 🔄 转换规则

转换器严格遵循以下维度规则：

- ✅ **高精度 → 中等精度**: STEP → OBJ, FBX
- ✅ **中等精度 → Web 格式**: OBJ → GLTF, GLB
- ✅ **Web 格式 → 网格式**: GLTF → STL, PLY
- ❌ **网格 → 高精度**: STL → STEP (不支持)

## 🏗️ 项目架构

```
src/
├── app/                    # Next.js App Router
├── components/            # React 组件
│   ├── ui/               # 基础 UI 组件
│   └── converter/        # 转换器相关组件
├── lib/                   # 工具库
│   ├── converters/       # 格式转换器
│   └── formats.ts        # 格式定义
├── stores/               # Zustand 状态管理
├── types/                # TypeScript 类型定义
└── utils/                # 通用工具函数
```

## 🛠️ 技术栈

- **框架**: Next.js 15 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **3D 处理**: Three.js
- **文件上传**: react-dropzone
- **UI 组件**: Radix UI + 自定义组件
- **图标**: Lucide React

## 🔧 开发

### 添加新的转换格式

1. 在 `src/lib/formats.ts` 中定义新格式
2. 在 `src/lib/converters/` 中创建转换器
3. 在 `src/lib/converters/converter-registry.ts` 中注册转换器

### 项目结构

- **BaseConverter**: 转换器基类
- **ConverterRegistry**: 转换器注册中心
- **ConversionService**: 转换服务管理
- **useConversionStore**: 全局状态管理

## 📝 API 文档

### 转换器接口

```typescript
interface Converter {
  id: string;
  name: string;
  supportedFormats: SupportedFormat[];
  convert(file: File, options: ConversionOptions): Promise<ConversionResult>;
  validate(source: SupportedFormat, target: SupportedFormat): boolean;
}
```

### 转换选项

```typescript
interface ConversionOptions {
  preserveTextures?: boolean;
  mergeVertices?: boolean;
  compressOutput?: boolean;
  quality?: number;
  optimize?: boolean;
  scale?: number;
  centerModel?: boolean;
}
```

## 🎨 自定义

### 主题定制

在 `src/app/globals.css` 中修改 CSS 变量：

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96%;
  /* 更多变量... */
}
```

### 添加新组件

1. 在 `src/components/` 中创建组件
2. 使用 `'use client'` 指令标记客户端组件
3. 遵循现有的设计规范

## 🚀 部署

### Vercel (推荐)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/3d-converter)

### 其他平台

```bash
npm run build
# 输出在 .next 目录
```

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📞 支持

如有问题或建议，请：

- 提交 [Issue](https://github.com/yourusername/3d-converter/issues)
- 发送邮件至 your-email@example.com
- 查看 [Wiki](https://github.com/yourusername/3d-converter/wiki)

---

⭐ 如果这个项目对您有帮助，请给它一个 Star！
