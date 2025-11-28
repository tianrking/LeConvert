// 文件类型枚举
export enum FileType {
  MODEL_3D = 'model3d',
  IMAGE = 'image',
  ARCHIVE = 'archive',
  DOCUMENT = 'document',
  AUDIO = 'audio',
  VIDEO = 'video',
}

// 格式复杂度级别
export enum FormatComplexity {
  HIGH = 'high',      // 高精度：STEP, DWG 等
  MEDIUM = 'medium',  // 中等精度：FBX, OBJ, DAE 等
  LOW = 'low',        // 网格：STL, PLY 等
  WEB = 'web',        // Web优化：GLTF, GLB 等
}

// 支持的格式定义
export interface SupportedFormat {
  id: string;
  name: string;
  extensions: string[];
  mimeType: string;
  fileType: FileType;
  complexity: FormatComplexity;
  description: string;
  icon?: string;
  category?: string;
}

// 文件信息接口
export interface FileInfo {
  id: string;
  file: File;
  name: string;
  size: number;
  format: SupportedFormat;
  uploadTime: Date;
  status: FileStatus;
}

// 文件状态枚举
export enum FileStatus {
  PENDING = 'pending',
  UPLOADING = 'uploading',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

// 转换结果接口
export interface ConversionResult {
  id: string;
  originalFile: FileInfo;
  targetFormat: SupportedFormat;
  convertedData: Blob;
  filename: string;
  success: boolean;
  error?: string;
  conversionTime: number;
  metadata?: ConversionMetadata;
}

// 转换元数据
export interface ConversionMetadata {
  originalSize: number;
  compressedSize: number;
  compressionRatio?: number;
  vertices?: number;
  faces?: number;
  materials?: number;
  textures?: number;
  animations?: number;
}

// 转换选项接口
export interface ConversionOptions {
  preserveTextures?: boolean;
  mergeVertices?: boolean;
  compressOutput?: boolean;
  quality?: number; // 0-100
  optimize?: boolean;
  scale?: number;
  centerModel?: boolean;
}

// 转换任务接口
export interface ConversionTask {
  id: string;
  files: FileInfo[];
  targetFormat: SupportedFormat;
  options: ConversionOptions;
  status: TaskStatus;
  progress: number;
  results: ConversionResult[];
  createdAt: Date;
  completedAt?: Date;
  error?: string;
}

// 任务状态枚举
export enum TaskStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

// 转换器接口
export interface Converter {
  id: string;
  name: string;
  supportedFormats: SupportedFormat[];
  convert: (file: File, options: ConversionOptions) => Promise<ConversionResult>;
  validate: (source: SupportedFormat, target: SupportedFormat) => boolean;
}

// API 响应接口
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 统计信息接口
export interface ConversionStats {
  totalConversions: number;
  successfulConversions: number;
  failedConversions: number;
  totalFilesProcessed: number;
  totalDataProcessed: number;
  averageConversionTime: number;
  popularFormats: Array<{
    format: SupportedFormat;
    count: number;
  }>;
}

// UI 状态接口
export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  language: string;
  showAdvancedOptions: boolean;
}

// 错误类型枚举
export enum ErrorType {
  UNSUPPORTED_FORMAT = 'unsupported_format',
  INVALID_FILE = 'invalid_file',
  CONVERSION_FAILED = 'conversion_failed',
  NETWORK_ERROR = 'network_error',
  SERVER_ERROR = 'server_error',
  PERMISSION_DENIED = 'permission_denied',
  FILE_TOO_LARGE = 'file_too_large',
  INVALID_OPTIONS = 'invalid_options',
}

// 应用错误接口
export interface AppError {
  type: ErrorType;
  message: string;
  details?: any;
  code?: string;
}

// 配置接口
export interface AppConfig {
  maxFileSize: number;
  supportedFormats: SupportedFormat[];
  conversionTimeout: number;
  enableCompression: boolean;
  enablePreview: boolean;
  apiEndpoint: string;
}

// 用户设置接口
export interface UserSettings {
  defaultTargetFormat: string;
  autoStartConversion: boolean;
  showPreview: boolean;
  preserveOriginalFiles: boolean;
  downloadLocation: 'local' | 'cloud';
  notifications: {
    conversionComplete: boolean;
    conversionFailed: boolean;
    batchProgress: boolean;
  };
}

// 批量操作接口
export interface BatchOperation {
  id: string;
  type: 'convert' | 'compress' | 'resize';
  files: FileInfo[];
  options: any;
  status: TaskStatus;
  progress: number;
  results: ConversionResult[];
}

// 预览信息接口
export interface PreviewInfo {
  thumbnail?: string;
  dimensions?: {
    width: number;
    height: number;
    depth: number;
  };
  fileSize: number;
  format: SupportedFormat;
  metadata?: any;
}

// 拖拽状态接口
export interface DropzoneState {
  isDragActive: boolean;
  isDragReject: boolean;
  isDragAccept: boolean;
}

// 格式类别
export enum FormatCategory {
  THREE_D_MODEL = '3d_model',
  IMAGE = 'image',
  AUDIO = 'audio',
  VIDEO = 'video',
  DOCUMENT = 'document',
  ARCHIVE = 'archive',
}

// 格式兼容性矩阵
export interface CompatibilityMatrix {
  [key: string]: string[]; // 格式ID -> 可转换的目标格式ID数组
}