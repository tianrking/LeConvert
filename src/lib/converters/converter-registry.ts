import { Converter, SupportedFormat, FileType } from '@/types';
import { Model3DConverter } from './3d-model-converter';

export class ConverterRegistry {
  private static instance: ConverterRegistry;
  private converters: Map<string, Converter> = new Map();

  private constructor() {
    this.registerDefaultConverters();
  }

  public static getInstance(): ConverterRegistry {
    if (!ConverterRegistry.instance) {
      ConverterRegistry.instance = new ConverterRegistry();
    }
    return ConverterRegistry.instance;
  }

  private registerDefaultConverters(): void {
    // 注册3D模型转换器
    this.register(new Model3DConverter());

    // TODO: 未来添加更多转换器
    // this.register(new ImageConverter());
    // this.register(new AudioConverter());
    // this.register(new VideoConverter());
    // this.register(new ArchiveConverter());
    // this.register(new DocumentConverter());
  }

  public register(converter: Converter): void {
    this.converters.set(converter.id, converter);
  }

  public unregister(converterId: string): void {
    this.converters.delete(converterId);
  }

  public getConverter(converterId: string): Converter | undefined {
    return this.converters.get(converterId);
  }

  public getAllConverters(): Converter[] {
    return Array.from(this.converters.values());
  }

  public getConvertersForFileType(fileType: FileType): Converter[] {
    return Array.from(this.converters.values()).filter(converter =>
      converter.supportedFormats.some(format => format.fileType === fileType)
    );
  }

  public getConvertersForFormat(sourceFormat: SupportedFormat): Converter[] {
    return Array.from(this.converters.values()).filter(converter =>
      converter.supportedFormats.some(format => format.id === sourceFormat.id)
    );
  }

  public findConverter(sourceFormat: SupportedFormat, targetFormat: SupportedFormat): Converter | undefined {
    return Array.from(this.converters.values()).find(converter =>
      converter.validate(sourceFormat, targetFormat)
    );
  }

  public canConvert(sourceFormat: SupportedFormat, targetFormat: SupportedFormat): boolean {
    return this.findConverter(sourceFormat, targetFormat) !== undefined;
  }

  public getCompatibleFormats(sourceFormat: SupportedFormat): SupportedFormat[] {
    const compatibleFormats: Set<SupportedFormat> = new Set();

    for (const converter of this.converters.values()) {
      const supportsSource = converter.supportedFormats.some(f => f.id === sourceFormat.id);
      if (supportsSource) {
        converter.supportedFormats.forEach(format => {
          if (format.id !== sourceFormat.id) {
            compatibleFormats.add(format);
          }
        });
      }
    }

    return Array.from(compatibleFormats);
  }

  public getSupportedFormats(): SupportedFormat[] {
    const formats: Set<SupportedFormat> = new Set();

    for (const converter of this.converters.values()) {
      converter.supportedFormats.forEach(format => formats.add(format));
    }

    return Array.from(formats);
  }

  public getFormatsByFileType(fileType: FileType): SupportedFormat[] {
    const formats: Set<SupportedFormat> = new Set();

    for (const converter of this.converters.values()) {
      converter.supportedFormats
        .filter(format => format.fileType === fileType)
        .forEach(format => formats.add(format));
    }

    return Array.from(formats);
  }
}

// 导出单例实例
export const converterRegistry = ConverterRegistry.getInstance();

// 便捷函数
export function getConverter(converterId: string): Converter | undefined {
  return converterRegistry.getConverter(converterId);
}

export function findConverter(sourceFormat: SupportedFormat, targetFormat: SupportedFormat): Converter | undefined {
  return converterRegistry.findConverter(sourceFormat, targetFormat);
}

export function canConvert(sourceFormat: SupportedFormat, targetFormat: SupportedFormat): boolean {
  return converterRegistry.canConvert(sourceFormat, targetFormat);
}

export function getCompatibleFormats(sourceFormat: SupportedFormat): SupportedFormat[] {
  return converterRegistry.getCompatibleFormats(sourceFormat);
}

export function getSupportedFormats(): SupportedFormat[] {
  return converterRegistry.getSupportedFormats();
}