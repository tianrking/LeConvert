import {
  ConversionTask,
  ConversionResult,
  ConversionOptions,
  TaskStatus,
  FileInfo,
  SupportedFormat,
  FileStatus,
} from '@/types';
import { converterRegistry, findConverter } from './converters/converter-registry';
import { getFormatByFilename } from './formats';

export class ConversionService {
  private static instance: ConversionService;
  private activeWorkers: Map<string, Worker> = new Map();

  private constructor() {}

  public static getInstance(): ConversionService {
    if (!ConversionService.instance) {
      ConversionService.instance = new ConversionService();
    }
    return ConversionService.instance;
  }

  /**
   * 创建转换任务
   */
  public async createTask(
    files: FileInfo[],
    targetFormat: SupportedFormat,
    options: ConversionOptions
  ): Promise<ConversionTask> {
    // 验证所有文件
    for (const file of files) {
      if (!this.canConvertFile(file, targetFormat)) {
        throw new Error(`无法转换文件 ${file.name}: 不支持的格式转换`);
      }
    }

    const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const task: ConversionTask = {
      id: taskId,
      files: files.map(file => ({ ...file, status: FileStatus.PENDING })),
      targetFormat,
      options,
      status: TaskStatus.QUEUED,
      progress: 0,
      results: [],
      createdAt: new Date(),
    };

    return task;
  }

  /**
   * 执行转换任务
   */
  public async executeTask(
    task: ConversionTask,
    onProgress?: (progress: number, currentFile: string) => void,
    onComplete?: (result: ConversionResult) => void,
    onError?: (error: string, fileName: string) => void
  ): Promise<ConversionTask> {
    try {
      task.status = TaskStatus.PROCESSING;
      task.progress = 0;

      const results: ConversionResult[] = [];

      for (let i = 0; i < task.files.length; i++) {
        const file = task.files[i];
        const progress = (i / task.files.length) * 100;

        task.progress = progress;

        if (onProgress) {
          onProgress(progress, file.name);
        }

        try {
          const result = await this.convertFile(file, task.targetFormat, task.options);
          results.push(result);

          if (onComplete) {
            onComplete(result);
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '未知错误';

          const failedResult: ConversionResult = {
            id: `result_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            originalFile: file,
            targetFormat: task.targetFormat,
            convertedData: new Blob(),
            filename: file.name,
            success: false,
            error: errorMessage,
            conversionTime: 0,
          };

          results.push(failedResult);

          if (onError) {
            onError(errorMessage, file.name);
          }
        }
      }

      task.results = results;
      task.progress = 100;
      task.status = TaskStatus.COMPLETED;
      task.completedAt = new Date();

      return task;
    } catch (error) {
      task.status = TaskStatus.FAILED;
      task.error = error instanceof Error ? error.message : '未知错误';
      task.completedAt = new Date();

      throw error;
    }
  }

  /**
   * 转换单个文件
   */
  public async convertFile(
    file: FileInfo,
    targetFormat: SupportedFormat,
    options: ConversionOptions
  ): Promise<ConversionResult> {
    const converter = findConverter(file.format, targetFormat);

    if (!converter) {
      throw new Error(`找不到支持 ${file.format.name} → ${targetFormat.name} 转换的转换器`);
    }

    const optionsWithTarget = { ...options, targetFormat };
    return await converter.convert(file.file, optionsWithTarget);
  }

  /**
   * 使用Web Worker进行后台转换
   */
  public async convertFileInWorker(
    file: FileInfo,
    targetFormat: SupportedFormat,
    options: ConversionOptions,
    workerId: string
  ): Promise<ConversionResult> {
    // 这里可以实现Web Worker逻辑
    // 由于Three.js在Worker中的复杂性，这里先使用主线程
    return this.convertFile(file, targetFormat, options);
  }

  /**
   * 验证文件是否可以转换
   */
  public canConvertFile(file: FileInfo, targetFormat: SupportedFormat): boolean {
    return converterRegistry.canConvert(file.format, targetFormat);
  }

  /**
   * 获取可转换的目标格式
   */
  public getCompatibleFormats(sourceFormat: SupportedFormat): SupportedFormat[] {
    return converterRegistry.getCompatibleFormats(sourceFormat);
  }

  /**
   * 预估转换时间
   */
  public estimateConversionTime(
    files: FileInfo[],
    targetFormat: SupportedFormat
  ): number {
    // 基于文件大小和转换复杂度的简单估算
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    const sizeMB = totalSize / (1024 * 1024);

    // 基础时间（秒）
    let baseTime = 2;

    // 根据文件大小调整
    if (sizeMB < 1) {
      baseTime = 1;
    } else if (sizeMB < 10) {
      baseTime = 5;
    } else if (sizeMB < 50) {
      baseTime = 15;
    } else {
      baseTime = 30 + Math.floor(sizeMB / 10) * 5;
    }

    // 根据目标格式复杂度调整
    const complexityMultiplier = {
      'high': 3,
      'medium': 2,
      'web': 1.5,
      'low': 1,
    };

    const multiplier = complexityMultiplier[targetFormat.complexity] || 1;

    return baseTime * multiplier * files.length;
  }

  /**
   * 批量验证文件
   */
  public validateFiles(files: File[]): {
    valid: FileInfo[];
    invalid: { file: File; error: string }[];
  } {
    const valid: FileInfo[] = [];
    const invalid: { file: File; error: string }[] = [];

    files.forEach(file => {
      try {
        const format = getFormatByFilename(file.name);
        if (!format) {
          invalid.push({ file, error: '不支持的文件格式' });
          return;
        }

        // 检查文件大小
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > 100) {
          invalid.push({ file, error: '文件大小超过100MB限制' });
          return;
        }

        valid.push({
          id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          file,
          name: file.name,
          size: file.size,
          format,
          uploadTime: new Date(),
          status: FileStatus.PENDING,
        });
      } catch (error) {
        invalid.push({
          file,
          error: error instanceof Error ? error.message : '文件验证失败',
        });
      }
    });

    return { valid, invalid };
  }

  /**
   * 取消转换任务
   */
  public cancelTask(taskId: string): void {
    // 清理相关的Worker
    if (this.activeWorkers.has(taskId)) {
      const worker = this.activeWorkers.get(taskId);
      worker?.terminate();
      this.activeWorkers.delete(taskId);
    }
  }

  /**
   * 清理资源
   */
  public cleanup(): void {
    // 终止所有Worker
    for (const [taskId, worker] of this.activeWorkers) {
      worker.terminate();
    }
    this.activeWorkers.clear();
  }

  /**
   * 获取转换统计信息
   */
  public getConversionStats(tasks: ConversionTask[]) {
    const allResults = tasks.flatMap(task => task.results);
    const successful = allResults.filter(r => r.success);
    const failed = allResults.filter(r => !r.success);

    const totalSize = allResults.reduce((sum, result) => sum + result.originalFile.size, 0);
    const averageTime = successful.length > 0
      ? successful.reduce((sum, r) => sum + r.conversionTime, 0) / successful.length
      : 0;

    return {
      totalConversions: allResults.length,
      successfulConversions: successful.length,
      failedConversions: failed.length,
      totalDataProcessed: totalSize,
      averageConversionTime: averageTime,
      successRate: allResults.length > 0 ? (successful.length / allResults.length) * 100 : 0,
    };
  }
}

// 导出单例实例
export const conversionService = ConversionService.getInstance();