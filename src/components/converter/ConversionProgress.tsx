'use client';
import React from 'react';
import { CheckCircle, XCircle, Loader2, Download, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConversionTask, ConversionResult, TaskStatus } from '@/types';
import { formatFileSize, formatDuration, downloadFile } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ConversionProgressProps {
  task: ConversionTask;
  className?: string;
  onDownload?: (result: ConversionResult) => void;
  onRetry?: (fileIds: string[]) => void;
}

export function ConversionProgress({
  task,
  className,
  onDownload,
  onRetry,
}: ConversionProgressProps) {
  const isProcessing = task.status === TaskStatus.PROCESSING;
  const isCompleted = task.status === TaskStatus.COMPLETED;
  const isFailed = task.status === TaskStatus.FAILED;
  const isCancelled = task.status === TaskStatus.CANCELLED;

  const successfulResults = task.results.filter(r => r.success);
  const failedResults = task.results.filter(r => !r.success);

  const handleDownload = (result: ConversionResult) => {
    if (result.success && result.convertedData) {
      downloadFile(result.convertedData, result.filename);
      onDownload?.(result);
    }
  };

  const handleDownloadAll = () => {
    successfulResults.forEach(result => {
      if (result.success && result.convertedData) {
        downloadFile(result.convertedData, result.filename);
      }
    });
  };

  const handleRetry = () => {
    const failedFileIds = failedResults.map(r => r.originalFile.id);
    onRetry?.(failedFileIds);
  };

  const getStatusIcon = () => {
    switch (task.status) {
      case TaskStatus.PROCESSING:
        return <Loader2 className="h-5 w-5 animate-spin text-primary" />;
      case TaskStatus.COMPLETED:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case TaskStatus.FAILED:
        return <XCircle className="h-5 w-5 text-destructive" />;
      case TaskStatus.CANCELLED:
        return <AlertCircle className="h-5 w-5 text-muted-foreground" />;
      default:
        return <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />;
    }
  };

  const getStatusText = () => {
    switch (task.status) {
      case TaskStatus.PROCESSING:
        return '正在转换...';
      case TaskStatus.COMPLETED:
        return '转换完成';
      case TaskStatus.FAILED:
        return '转换失败';
      case TaskStatus.CANCELLED:
        return '已取消';
      default:
        return '准备中...';
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* 任务状态概览 */}
      <div className="bg-card border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            {getStatusIcon()}
            <div>
              <h3 className="font-semibold">{getStatusText()}</h3>
              {isProcessing && (
                <p className="text-sm text-muted-foreground">
                  转换为 {task.targetFormat.name} 格式
                </p>
              )}
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold">
              {Math.round(task.progress)}%
            </div>
            <div className="text-sm text-muted-foreground">
              {successfulResults.length}/{task.files.length} 文件
            </div>
          </div>
        </div>

        {/* 进度条 */}
        {isProcessing && (
          <div className="space-y-2">
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${task.progress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              正在处理文件... ({successfulResults.length}/{task.files.length})
            </p>
          </div>
        )}

        {/* 统计信息 */}
        {(isCompleted || isFailed) && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {successfulResults.length}
              </div>
              <div className="text-xs text-muted-foreground">成功</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-destructive">
                {failedResults.length}
              </div>
              <div className="text-xs text-muted-foreground">失败</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {formatFileSize(
                  successfulResults.reduce((sum, r) => sum + (r.convertedData?.size || 0), 0)
                )}
              </div>
              <div className="text-xs text-muted-foreground">输出大小</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {formatDuration(
                  task.completedAt && task.createdAt
                    ? task.completedAt.getTime() - task.createdAt.getTime()
                    : 0
                )}
              </div>
              <div className="text-xs text-muted-foreground">耗时</div>
            </div>
          </div>
        )}

        {/* 操作按钮 */}
        {(isCompleted || isFailed) && (
          <div className="flex gap-2 mt-4 pt-4 border-t">
            {successfulResults.length > 0 && (
              <Button onClick={handleDownloadAll} className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                下载全部 ({successfulResults.length})
              </Button>
            )}
            {failedResults.length > 0 && onRetry && (
              <Button
                variant="outline"
                onClick={handleRetry}
                className="flex-1"
              >
                重试失败项 ({failedResults.length})
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 详细结果列表 */}
      {task.results.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-sm">转换详情</h4>
          <div className="max-h-96 overflow-y-auto space-y-2">
            {task.results.map((result) => (
              <ResultItem
                key={result.id}
                result={result}
                onDownload={() => handleDownload(result)}
              />
            ))}
          </div>
        </div>
      )}

      {/* 错误信息 */}
      {isFailed && task.error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <XCircle className="h-4 w-4 text-destructive" />
            <h4 className="font-medium text-destructive">转换失败</h4>
          </div>
          <p className="text-sm text-destructive/80">
            {task.error}
          </p>
        </div>
      )}
    </div>
  );
}

interface ResultItemProps {
  result: ConversionResult;
  onDownload: () => void;
}

function ResultItem({ result, onDownload }: ResultItemProps) {
  const isSuccess = result.success;

  return (
    <div
      className={cn(
        'flex items-center justify-between p-3 rounded-lg border',
        {
          'bg-green-50 border-green-200': isSuccess,
          'bg-red-50 border-red-200': !isSuccess,
        }
      )}
    >
      <div className="flex items-center space-x-3 min-w-0 flex-1">
        {isSuccess ? (
          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
        ) : (
          <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
        )}

        <div className="min-w-0 flex-1">
          <p className="font-medium truncate">
            {result.originalFile.name}
          </p>
          <p className="text-sm text-muted-foreground">
            → {result.filename}
            {isSuccess && result.convertedData && (
              <span className="ml-2">
                ({formatFileSize(result.convertedData.size)})
              </span>
            )}
            <span className="ml-2">
              ({formatDuration(result.conversionTime)})
            </span>
          </p>
          {!isSuccess && result.error && (
            <p className="text-xs text-red-600 mt-1">
              {result.error}
            </p>
          )}
        </div>
      </div>

      {isSuccess && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onDownload}
          className="ml-2"
        >
          <Download className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}