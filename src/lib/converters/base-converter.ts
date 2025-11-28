import {
  Converter,
  SupportedFormat,
  ConversionResult,
  ConversionOptions,
  ConversionMetadata,
  FileInfo,
} from '@/types';

export abstract class BaseConverter implements Converter {
  abstract id: string;
  abstract name: string;
  abstract supportedFormats: SupportedFormat[];

  /**
   * 执行转换的核心方法
   */
  abstract convert(
    file: File,
    options: ConversionOptions
  ): Promise<ConversionResult>;

  /**
   * 验证格式兼容性
   */
  validate(source: SupportedFormat, target: SupportedFormat): boolean {
    return this.supportedFormats.includes(source) &&
           this.supportedFormats.includes(target) &&
           source.id !== target.id; // 不允许转换到相同格式
  }

  /**
   * 获取转换元数据
   */
  protected async extractMetadata(
    file: File,
    convertedData: Blob
  ): Promise<ConversionMetadata> {
    return {
      originalSize: file.size,
      compressedSize: convertedData.size,
      compressionRatio: file.size > 0 ? convertedData.size / file.size : 1,
    };
  }

  /**
   * 创建转换结果
   */
  protected createResult(
    fileInfo: FileInfo,
    targetFormat: SupportedFormat,
    convertedData: Blob,
    conversionTime: number,
    metadata?: ConversionMetadata,
    error?: string
  ): ConversionResult {
    const baseName = fileInfo.name.replace(/\.[^/.]+$/, '');
    const extension = targetFormat.extensions[0];
    const filename = `${baseName}.${extension}`;

    return {
      id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      originalFile: fileInfo,
      targetFormat,
      convertedData,
      filename,
      success: !error,
      error,
      conversionTime,
      metadata,
    };
  }

  /**
   * 性能计时包装器
   */
  protected async withTiming<T>(
    operation: () => Promise<T>
  ): Promise<{ result: T; time: number }> {
    const startTime = performance.now();
    const result = await operation();
    const endTime = performance.now();
    return {
      result,
      time: endTime - startTime,
    };
  }

  /**
   * 验证输入文件
   */
  protected validateFile(file: File, expectedFormats: SupportedFormat[]): void {
    if (!file) {
      throw new Error('文件不存在');
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > 100) {
      throw new Error('文件大小超过100MB限制');
    }

    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    const isSupported = expectedFormats.some(format =>
      format.extensions.includes(fileExtension)
    );

    if (!isSupported) {
      throw new Error(`不支持的文件格式: ${fileExtension}`);
    }
  }

  /**
   * 应用转换选项
   */
  protected applyOptions(data: any, options: ConversionOptions): any {
    let result = data;

    if (options.scale && options.scale !== 1) {
      result = this.applyScale(result, options.scale);
    }

    if (options.centerModel) {
      result = this.centerModel(result);
    }

    if (options.optimize) {
      result = this.optimizeGeometry(result);
    }

    if (options.mergeVertices) {
      result = this.mergeVertices(result);
    }

    return result;
  }

  protected abstract applyScale(data: any, scale: number): any;
  protected abstract centerModel(data: any): any;
  protected abstract optimizeGeometry(data: any): any;
  protected abstract mergeVertices(data: any): any;
}