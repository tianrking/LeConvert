'use client';
import React from 'react';
import { Settings, Info } from 'lucide-react';
import { ConversionOptions, SupportedFormat } from '@/types';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface ConversionOptionsProps {
  options: ConversionOptions;
  onOptionsChange: (options: ConversionOptions) => void;
  targetFormat?: SupportedFormat;
  className?: string;
}

export function ConversionOptionsPanel({
  options,
  onOptionsChange,
  targetFormat,
  className,
}: ConversionOptionsProps) {
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const updateOption = <K extends keyof ConversionOptions>(
    key: K,
    value: ConversionOptions[K]
  ) => {
    onOptionsChange({
      ...options,
      [key]: value,
    });
  };

  const getOptionDescription = (option: string): string => {
    const descriptions: { [key: string]: string } = {
      preserveTextures: '尽可能保持原始材质和纹理信息',
      mergeVertices: '移除重复顶点以减小文件大小',
      compressOutput: '使用压缩算法减小输出文件大小',
      optimize: '优化几何体以提高性能',
      scale: '按指定比例缩放模型',
      centerModel: '将模型移动到坐标原点',
      quality: '输出质量（适用于支持压缩的格式）',
    };
    return descriptions[option] || '';
  };

  const isOptionAvailable = (option: string): boolean => {
    if (!targetFormat) return false;

    // 某些选项只对特定格式有效
    const formatSpecificOptions: { [key: string]: string[] } = {
      gltf: ['preserveTextures', 'compressOutput', 'optimize'],
      glb: ['preserveTextures', 'compressOutput', 'optimize'],
      png: ['quality'],
      jpeg: ['quality'],
      webp: ['quality'],
      avif: ['quality'],
    };

    // 对网格格式，某些选项不可用
    const meshFormats = ['stl', 'ply', 'off'];
    if (meshFormats.includes(targetFormat.id)) {
      return !['preserveTextures', 'quality'].includes(option);
    }

    // 对高精度格式，某些选项不可用
    const highPrecisionFormats = ['step', 'iges'];
    if (highPrecisionFormats.includes(targetFormat.id)) {
      return !['compressOutput', 'quality'].includes(option);
    }

    return true;
  };

  const resetToDefaults = () => {
    onOptionsChange({
      preserveTextures: true,
      mergeVertices: false,
      compressOutput: true,
      quality: 80,
      optimize: true,
      scale: 1,
      centerModel: false,
    });
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-semibold">转换选项</h3>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="h-6 w-6"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="ghost" size="sm" onClick={resetToDefaults}>
          重置默认
        </Button>
      </div>

      {/* 基础选项 */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted-foreground">基础选项</h4>

        {/* 保留纹理 */}
        {isOptionAvailable('preserveTextures') && (
          <OptionItem
            label="保留纹理"
            description={getOptionDescription('preserveTextures')}
            checked={options.preserveTextures}
            onChange={(checked) => updateOption('preserveTextures', checked)}
          />
        )}

        {/* 优化几何体 */}
        {isOptionAvailable('optimize') && (
          <OptionItem
            label="优化几何体"
            description={getOptionDescription('optimize')}
            checked={options.optimize}
            onChange={(checked) => updateOption('optimize', checked)}
          />
        )}

        {/* 合并顶点 */}
        {isOptionAvailable('mergeVertices') && (
          <OptionItem
            label="合并顶点"
            description={getOptionDescription('mergeVertices')}
            checked={options.mergeVertices}
            onChange={(checked) => updateOption('mergeVertices', checked)}
          />
        )}

        {/* 压缩输出 */}
        {isOptionAvailable('compressOutput') && (
          <OptionItem
            label="压缩输出"
            description={getOptionDescription('compressOutput')}
            checked={options.compressOutput}
            onChange={(checked) => updateOption('compressOutput', checked)}
          />
        )}
      </div>

      {/* 高级选项 */}
      {showAdvanced && (
        <div className="space-y-3 border-t pt-4">
          <h4 className="text-sm font-medium text-muted-foreground">高级选项</h4>

          {/* 缩放比例 */}
          {isOptionAvailable('scale') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">缩放比例</label>
                <span className="text-sm text-muted-foreground">
                  {options.scale}x
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="5"
                step="0.1"
                value={options.scale}
                onChange={(e) => updateOption('scale', parseFloat(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                {getOptionDescription('scale')}
              </p>
            </div>
          )}

          {/* 居中模型 */}
          {isOptionAvailable('centerModel') && (
            <OptionItem
              label="居中模型"
              description={getOptionDescription('centerModel')}
              checked={options.centerModel}
              onChange={(checked) => updateOption('centerModel', checked)}
            />
          )}

          {/* 质量设置 */}
          {isOptionAvailable('quality') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">输出质量</label>
                <span className="text-sm text-muted-foreground">
                  {options.quality}%
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={options.quality}
                onChange={(e) => updateOption('quality', parseInt(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                {getOptionDescription('quality')}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 格式特定提示 */}
      {targetFormat && (
        <div className="bg-muted/50 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <Info className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium mb-1">{targetFormat.name} 格式提示</p>
              <p className="text-muted-foreground">
                {targetFormat.description}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                支持的扩展名: {targetFormat.extensions.join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface OptionItemProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function OptionItem({ label, description, checked, onChange }: OptionItemProps) {
  return (
    <div className="flex items-start space-x-3 p-3 rounded-lg border bg-card">
      <input
        type="checkbox"
        id={label}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 text-primary rounded border-gray-300 focus:ring-primary"
      />
      <div className="flex-1">
        <label htmlFor={label} className="text-sm font-medium cursor-pointer">
          {label}
        </label>
        <p className="text-xs text-muted-foreground mt-1">
          {description}
        </p>
      </div>
    </div>
  );
}