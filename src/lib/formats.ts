import { SupportedFormat, FileType, FormatComplexity, FormatCategory } from '@/types';

// 3D模型格式
export const MODEL_FORMATS: SupportedFormat[] = [
  // 高精度CAD格式
  {
    id: 'step',
    name: 'STEP',
    extensions: ['.step', '.stp'],
    mimeType: 'application/step',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.HIGH,
    description: '工业标准CAD格式，包含完整的参数化信息',
    icon: '🏭',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: 'iges',
    name: 'IGES',
    extensions: ['.iges', '.igs'],
    mimeType: 'application/iges',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.HIGH,
    description: '另一种CAD交换格式',
    icon: '⚙️',
    category: FormatCategory.THREE_D_MODEL,
  },

  // 中等精度格式
  {
    id: 'fbx',
    name: 'FBX',
    extensions: ['.fbx'],
    mimeType: 'application/octet-stream',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.MEDIUM,
    description: 'Autodesk 3D建模软件通用格式，支持动画和材质',
    icon: '🎬',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: 'obj',
    name: 'OBJ',
    extensions: ['.obj'],
    mimeType: 'text/plain',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.MEDIUM,
    description: 'Wavefront Object格式，支持材质和纹理',
    icon: '📦',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: 'dae',
    name: 'DAE',
    extensions: ['.dae'],
    mimeType: 'model/vnd.collada+xml',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.MEDIUM,
    description: 'COLLADA格式，支持动画和场景',
    icon: '🎭',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: '3ds',
    name: '3DS',
    extensions: ['.3ds'],
    mimeType: 'application/octet-stream',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.MEDIUM,
    description: '3D Studio Max格式',
    icon: '🏗️',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: 'x3d',
    name: 'X3D',
    extensions: ['.x3d'],
    mimeType: 'model/x3d+xml',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.MEDIUM,
    description: 'Web 3D标准格式',
    icon: '🌐',
    category: FormatCategory.THREE_D_MODEL,
  },

  // Web优化格式
  {
    id: 'gltf',
    name: 'GLTF',
    extensions: ['.gltf'],
    mimeType: 'model/gltf+json',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.WEB,
    description: 'GL Transmission Format，适合Web应用',
    icon: '🌍',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: 'glb',
    name: 'GLB',
    extensions: ['.glb'],
    mimeType: 'model/gltf-binary',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.WEB,
    description: '二进制GLTF格式，文件更小',
    icon: '🗜️',
    category: FormatCategory.THREE_D_MODEL,
  },

  // 网格格式
  {
    id: 'stl',
    name: 'STL',
    extensions: ['.stl'],
    mimeType: 'application/octet-stream',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.LOW,
    description: '3D打印标准格式，仅包含几何信息',
    icon: '🖨️',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: 'ply',
    name: 'PLY',
    extensions: ['.ply'],
    mimeType: 'application/octet-stream',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.LOW,
    description: 'Stanford Polygon Library格式',
    icon: '🔷',
    category: FormatCategory.THREE_D_MODEL,
  },
  {
    id: 'off',
    name: 'OFF',
    extensions: ['.off'],
    mimeType: 'text/plain',
    fileType: FileType.MODEL_3D,
    complexity: FormatComplexity.LOW,
    description: 'Object File Format',
    icon: '📐',
    category: FormatCategory.THREE_D_MODEL,
  },
];

// 图像格式
export const IMAGE_FORMATS: SupportedFormat[] = [
  {
    id: 'png',
    name: 'PNG',
    extensions: ['.png'],
    mimeType: 'image/png',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.MEDIUM,
    description: '无损压缩的图像格式，支持透明度',
    icon: '🖼️',
    category: FormatCategory.IMAGE,
  },
  {
    id: 'jpeg',
    name: 'JPEG',
    extensions: ['.jpg', '.jpeg'],
    mimeType: 'image/jpeg',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.LOW,
    description: '有损压缩的图像格式，适合照片',
    icon: '📷',
    category: FormatCategory.IMAGE,
  },
  {
    id: 'webp',
    name: 'WebP',
    extensions: ['.webp'],
    mimeType: 'image/webp',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.WEB,
    description: '现代Web图像格式，高压缩比',
    icon: '🌐',
    category: FormatCategory.IMAGE,
  },
  {
    id: 'gif',
    name: 'GIF',
    extensions: ['.gif'],
    mimeType: 'image/gif',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.LOW,
    description: '支持动画的图像格式',
    icon: '🎞️',
    category: FormatCategory.IMAGE,
  },
  {
    id: 'svg',
    name: 'SVG',
    extensions: ['.svg'],
    mimeType: 'image/svg+xml',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.HIGH,
    description: '矢量图形格式，可无限缩放',
    icon: '🎨',
    category: FormatCategory.IMAGE,
  },
  {
    id: 'bmp',
    name: 'BMP',
    extensions: ['.bmp'],
    mimeType: 'image/bmp',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.LOW,
    description: '未压缩的位图格式',
    icon: '📋',
    category: FormatCategory.IMAGE,
  },
  {
    id: 'tiff',
    name: 'TIFF',
    extensions: ['.tiff', '.tif'],
    mimeType: 'image/tiff',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.MEDIUM,
    description: '高质量图像格式，支持多页',
    icon: '📄',
    category: FormatCategory.IMAGE,
  },
  {
    id: 'avif',
    name: 'AVIF',
    extensions: ['.avif'],
    mimeType: 'image/avif',
    fileType: FileType.IMAGE,
    complexity: FormatComplexity.WEB,
    description: '新一代图像格式，高效率压缩',
    icon: '⚡',
    category: FormatCategory.IMAGE,
  },
];

// 压缩格式
export const ARCHIVE_FORMATS: SupportedFormat[] = [
  {
    id: 'zip',
    name: 'ZIP',
    extensions: ['.zip'],
    mimeType: 'application/zip',
    fileType: FileType.ARCHIVE,
    complexity: FormatComplexity.MEDIUM,
    description: '通用压缩格式',
    icon: '📦',
    category: FormatCategory.ARCHIVE,
  },
  {
    id: 'rar',
    name: 'RAR',
    extensions: ['.rar'],
    mimeType: 'application/x-rar-compressed',
    fileType: FileType.ARCHIVE,
    complexity: FormatComplexity.MEDIUM,
    description: '高压缩比格式',
    icon: '🗜️',
    category: FormatCategory.ARCHIVE,
  },
  {
    id: '7z',
    name: '7Z',
    extensions: ['.7z'],
    mimeType: 'application/x-7z-compressed',
    fileType: FileType.ARCHIVE,
    complexity: FormatComplexity.HIGH,
    description: '最高压缩比格式',
    icon: '💎',
    category: FormatCategory.ARCHIVE,
  },
  {
    id: 'tar',
    name: 'TAR',
    extensions: ['.tar'],
    mimeType: 'application/x-tar',
    fileType: FileType.ARCHIVE,
    complexity: FormatComplexity.LOW,
    description: 'Unix归档格式',
    icon: '📁',
    category: FormatCategory.ARCHIVE,
  },
  {
    id: 'gz',
    name: 'GZ',
    extensions: ['.gz', '.gzip'],
    mimeType: 'application/gzip',
    fileType: FileType.ARCHIVE,
    complexity: FormatComplexity.MEDIUM,
    description: 'Gzip压缩格式',
    icon: '🗜️',
    category: FormatCategory.ARCHIVE,
  },
];

// 所有支持的格式
export const ALL_FORMATS: SupportedFormat[] = [
  ...MODEL_FORMATS,
  ...IMAGE_FORMATS,
  ...ARCHIVE_FORMATS,
];

// 格式兼容性矩阵
export const COMPATIBILITY_MATRIX: { [key: string]: string[] } = {
  // 高精度 CAD 格式
  'step': ['obj', 'fbx', 'dae', '3ds', 'stl', 'ply', 'off', 'gltf', 'glb'],
  'iges': ['obj', 'fbx', 'dae', '3ds', 'stl', 'ply', 'off', 'gltf', 'glb'],

  // 中等精度格式
  'fbx': ['obj', 'dae', '3ds', 'stl', 'ply', 'off', 'gltf', 'glb'],
  'obj': ['fbx', 'dae', '3ds', 'stl', 'ply', 'off', 'gltf', 'glb'],
  'dae': ['fbx', 'obj', '3ds', 'stl', 'ply', 'off', 'gltf', 'glb'],
  '3ds': ['fbx', 'obj', 'dae', 'stl', 'ply', 'off', 'gltf', 'glb'],
  'x3d': ['gltf', 'glb', 'obj', 'stl', 'ply'],

  // Web格式
  'gltf': ['glb', 'obj', 'stl', 'ply', 'off'],
  'glb': ['gltf', 'obj', 'stl', 'ply', 'off'],

  // 网格格式
  'stl': ['obj', 'ply', 'off'],
  'ply': ['obj', 'stl', 'off'],
  'off': ['obj', 'stl', 'ply'],

  // 图像格式
  'png': ['jpeg', 'webp', 'bmp', 'tiff', 'avif'],
  'jpeg': ['png', 'webp', 'bmp', 'tiff', 'avif'],
  'webp': ['png', 'jpeg', 'bmp', 'tiff'],
  'gif': ['png', 'webp', 'apng'],
  'svg': ['png', 'jpeg', 'webp'],
  'bmp': ['png', 'jpeg', 'webp', 'tiff'],
  'tiff': ['png', 'jpeg', 'webp', 'bmp'],
  'avif': ['png', 'jpeg', 'webp'],

  // 压缩格式
  'zip': ['7z', 'tar.gz'],
  'rar': ['zip', '7z', 'tar.gz'],
  '7z': ['zip', 'rar', 'tar.gz'],
  'tar': ['tar.gz', 'zip', '7z'],
  'gz': ['tar', 'zip', '7z'],
};

// 根据扩展名获取格式
export function getFormatByExtension(extension: string): SupportedFormat | null {
  const normalizedExt = extension.toLowerCase();
  return ALL_FORMATS.find(format =>
    format.extensions.includes(normalizedExt)
  ) || null;
}

// 根据MIME类型获取格式
export function getFormatByMimeType(mimeType: string): SupportedFormat | null {
  return ALL_FORMATS.find(format =>
    format.mimeType === mimeType
  ) || null;
}

// 根据文件名获取格式
export function getFormatByFilename(filename: string): SupportedFormat | null {
  const extension = filename.substring(filename.lastIndexOf('.'));
  return getFormatByExtension(extension);
}

// 检查格式兼容性
export function isFormatCompatible(sourceFormat: string, targetFormat: string): boolean {
  const compatibleTargets = COMPATIBILITY_MATRIX[sourceFormat];
  return compatibleTargets ? compatibleTargets.includes(targetFormat) : false;
}

// 按类别获取格式
export function getFormatsByCategory(category: FormatCategory): SupportedFormat[] {
  return ALL_FORMATS.filter(format => format.category === category);
}

// 按复杂度获取格式
export function getFormatsByComplexity(complexity: FormatComplexity): SupportedFormat[] {
  return ALL_FORMATS.filter(format => format.complexity === complexity);
}

// 获取推荐的转换目标格式
export function getRecommendedFormats(sourceFormat: string): SupportedFormat[] {
  const compatibleTargets = COMPATIBILITY_MATRIX[sourceFormat] || [];
  return compatibleTargets
    .map(formatId => ALL_FORMATS.find(f => f.id === formatId))
    .filter(Boolean) as SupportedFormat[];
}

// 格式配置
export const FORMAT_CONFIG = {
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
  SUPPORTED_EXTENSIONS: ALL_FORMATS.flatMap(format => format.extensions),
  DEFAULT_IMAGE_QUALITY: 80,
  DEFAULT_COMPRESSION_LEVEL: 6,
};