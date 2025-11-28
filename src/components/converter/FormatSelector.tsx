'use client';
import React from 'react';
import { Check, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SupportedFormat, FormatComplexity } from '@/types';
import { getCompatibleFormats } from '@/lib/converters/converter-registry';
import { cn } from '@/lib/utils';

interface FormatSelectorProps {
  selectedFormat?: SupportedFormat;
  onFormatSelect: (format: SupportedFormat) => void;
  sourceFormats?: SupportedFormat[];
  className?: string;
}

export function FormatSelector({
  selectedFormat,
  onFormatSelect,
  sourceFormats = [],
  className,
}: FormatSelectorProps) {
  // 获取所有兼容的目标格式
  const compatibleFormats = React.useMemo(() => {
    if (sourceFormats.length === 0) return [];

    const allCompatible = new Set<SupportedFormat>();
    sourceFormats.forEach(sourceFormat => {
      const formats = getCompatibleFormats(sourceFormat);
      formats.forEach(format => allCompatible.add(format));
    });

    return Array.from(allCompatible);
  }, [sourceFormats]);

  // 按复杂度分组格式
  const groupedFormats = React.useMemo(() => {
    const groups = {
      high: [] as SupportedFormat[],
      medium: [] as SupportedFormat[],
      web: [] as SupportedFormat[],
      low: [] as SupportedFormat[],
    };

    compatibleFormats.forEach(format => {
      groups[format.complexity].push(format);
    });

    return groups;
  }, [compatibleFormats]);

  const getComplexityLabel = (complexity: FormatComplexity): string => {
    const labels = {
      high: '高精度格式',
      medium: '中等精度格式',
      web: 'Web格式',
      low: '网格格式',
    };
    return labels[complexity];
  };

  const getComplexityDescription = (complexity: FormatComplexity): string => {
    const descriptions = {
      high: '适用于CAD设计，包含完整参数化信息',
      medium: '适用于3D建模，支持材质和动画',
      web: '专为Web应用优化，文件小，加载快',
      low: '适用于3D打印，仅包含几何信息',
    };
    return descriptions[complexity];
  };

  const getComplexityColor = (complexity: FormatComplexity): string => {
    const colors = {
      high: 'bg-purple-100 text-purple-800 border-purple-200',
      medium: 'bg-blue-100 text-blue-800 border-blue-200',
      web: 'bg-green-100 text-green-800 border-green-200',
      low: 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return colors[complexity];
  };

  if (sourceFormats.length === 0) {
    return (
      <div className={cn('text-center py-8', className)}>
        <Info className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-muted-foreground mb-2">
          请先上传文件
        </h3>
        <p className="text-muted-foreground text-sm">
          上传文件后，将显示可转换的目标格式
        </p>
        <div className="mt-4 text-xs text-muted-foreground">
          <p>目前支持的格式: STL, OBJ, PLY, GLTF, GLB, STEP</p>
          <p>更多格式转换器正在开发中...</p>
        </div>
      </div>
    );
  }

  if (compatibleFormats.length === 0) {
    return (
      <div className={cn('text-center py-8', className)}>
        <Info className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-red-500 mb-2">
          不支持的文件格式
        </h3>
        <p className="text-muted-foreground text-sm mb-4">
          当前上传的文件格式暂不支持转换
        </p>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm">
          <p className="font-medium text-red-800 mb-2">目前支持的格式:</p>
          <p className="text-red-700">STL, OBJ, PLY, GLTF, GLB, STEP</p>
          <p className="text-red-600 text-xs mt-2">
            提示：其他格式(如IGES, FBX, 3DS等)的转换器正在开发中
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div>
        <h3 className="text-lg font-semibold mb-2">选择目标格式</h3>
        <p className="text-muted-foreground text-sm">
          从以下 {compatibleFormats.length} 种格式中选择转换目标
        </p>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedFormats).map(([complexity, formats]) => {
          if (formats.length === 0) return null;

          return (
            <div key={complexity}>
              <div className="flex items-center space-x-2 mb-3">
                <h4 className="text-sm font-medium">
                  {getComplexityLabel(complexity as FormatComplexity)}
                </h4>
                <span className={cn(
                  'px-2 py-1 text-xs rounded-full border',
                  getComplexityColor(complexity as FormatComplexity)
                )}>
                  {formats.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {formats.map((format) => (
                  <FormatCard
                    key={format.id}
                    format={format}
                    isSelected={selectedFormat?.id === format.id}
                    onClick={() => onFormatSelect(format)}
                  />
                ))}
              </div>

              <p className="text-xs text-muted-foreground mt-2 ml-4">
                {getComplexityDescription(complexity as FormatComplexity)}
              </p>
            </div>
          );
        })}
      </div>

      {/* 选中格式详情 */}
      {selectedFormat && (
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center">
            <Check className="h-4 w-4 text-green-500 mr-2" />
            已选择: {selectedFormat.name}
          </h4>
          <p className="text-sm text-muted-foreground">
            {selectedFormat.description}
          </p>
          <div className="mt-2 text-xs text-muted-foreground">
            支持的文件扩展名: {selectedFormat.extensions.join(', ')}
          </div>
        </div>
      )}
    </div>
  );
}

interface FormatCardProps {
  format: SupportedFormat;
  isSelected: boolean;
  onClick: () => void;
}

function FormatCard({ format, isSelected, onClick }: FormatCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'p-4 rounded-lg border-2 text-left transition-all hover:shadow-md',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
        {
          'border-primary bg-primary/5 shadow-md': isSelected,
          'border-border hover:border-primary/50': !isSelected,
        }
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{format.icon}</span>
          <h5 className="font-semibold">{format.name}</h5>
        </div>
        {isSelected && (
          <Check className="h-4 w-4 text-primary" />
        )}
      </div>

      <p className="text-xs text-muted-foreground mb-3">
        {format.description}
      </p>

      <div className="flex flex-wrap gap-1">
        {format.extensions.slice(0, 3).map((ext) => (
          <span
            key={ext}
            className="px-2 py-1 bg-background border rounded text-xs font-mono"
          >
            {ext}
          </span>
        ))}
        {format.extensions.length > 3 && (
          <span className="px-2 py-1 bg-muted text-xs">
            +{format.extensions.length - 3}
          </span>
        )}
      </div>
    </button>
  );
}