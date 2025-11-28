'use client';

import React, { useState, useCallback } from 'react';
import { Play, RotateCcw, History, Eye, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FileUpload } from './FileUpload';
import { FormatSelector } from './FormatSelector';
import { ConversionOptionsPanel } from './ConversionOptions';
import { ConversionProgress } from './ConversionProgress';
import { EnhancedModelPreview } from './ModelLoader';
import { useConversionStore } from '@/stores/conversion-store';
import { conversionService } from '@/lib/conversion-service';
import { ConversionTask, ConversionOptions, SupportedFormat, ConversionResult } from '@/types';
import { ALL_FORMATS } from '@/lib/formats';
import { cn, downloadFile, formatFileSize } from '@/lib/utils';

export function ModelConverter() {
  const {
    files,
    currentTask,
    createTask,
    startTask,
    updateTaskProgress,
    updateTaskStatus,
    addTaskResult,
    clearFiles,
    tasks,
  } = useConversionStore();

  const [selectedFormat, setSelectedFormat] = useState<SupportedFormat | undefined>();
  const [conversionOptions, setConversionOptions] = useState<ConversionOptions>({
    preserveTextures: true,
    mergeVertices: false,
    compressOutput: true,
    quality: 80,
    optimize: true,
    scale: 1,
    centerModel: false,
  });

  const [isConverting, setIsConverting] = useState(false);
  const [conversionResults, setConversionResults] = useState<ConversionResult[]>([]);
  const [showPreviews, setShowPreviews] = useState(false);

  // 获取源格式列表
  const sourceFormats = React.useMemo(() => {
    return files.map(file => file.format);
  }, [files]);

  // 检查是否可以开始转换
  const canStartConversion = files.length > 0 && selectedFormat && !isConverting;

  // 开始转换
  const handleStartConversion = useCallback(async () => {
    if (!canStartConversion || !selectedFormat) return;

    setIsConverting(true);

    try {
      // 创建转换任务
      const taskId = createTask(selectedFormat, conversionOptions);

      // 启动任务
      startTask(taskId);

      // 获取当前任务
      const currentState = useConversionStore.getState();
      const currentTask = currentState.tasks.find(t => t.id === taskId);

      if (!currentTask) {
        throw new Error('任务创建失败');
      }

      console.log('开始转换任务:', taskId);
      console.log('文件数量:', currentTask.files.length);

      // 执行转换
      const completedTask = await conversionService.executeTask(
        currentTask,
        (progress, currentFile) => {
          updateTaskProgress(taskId, progress);
        },
        (result) => {
          console.log('转换结果:', result);
          addTaskResult(taskId, result);

          // 存储转换结果用于预览
          if (result.success) {
            setConversionResults(prev => [...prev, result]);
          }

          // 如果转换成功，自动下载文件
          if (result.success && result.convertedData) {
            console.log('自动下载文件:', result.filename);
            downloadFile(result.convertedData, result.filename);
          }
        },
        (error, fileName) => {
          console.error(`转换文件 ${fileName} 失败:`, error);
          // Note: targetFormat is not available here, but we can access it from the outer scope
          console.error(`目标格式: ${selectedFormat?.name}`);
        }
      );

      console.log('任务完成:', completedTask.status);
      console.log('结果数量:', completedTask.results.length);

      // 更新任务状态
      updateTaskStatus(
        taskId,
        completedTask.status,
        completedTask.error
      );

    } catch (error) {
      console.error('转换失败:', error);
    } finally {
      setIsConverting(false);
    }
  }, [
    files,
    selectedFormat,
    conversionOptions,
    canStartConversion,
    createTask,
    startTask,
    updateTaskProgress,
    updateTaskStatus,
    addTaskResult,
  ]);

  // 重置转换器
  const handleReset = useCallback(() => {
    clearFiles();
    setSelectedFormat(undefined);
    setIsConverting(false);
    setConversionResults([]);
    setShowPreviews(false);
  }, [clearFiles]);

  // 处理重试失败的文件
  const handleRetry = useCallback((fileIds: string[]) => {
    // 这里可以实现重试逻辑
    console.log('重试文件:', fileIds);
  }, []);

  // 获取最近的转换任务
  const recentTasks = React.useMemo(() => {
    return tasks
      .filter(task => task.status !== 'queued')
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5);
  }, [tasks]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* 标题 */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          3D 模型格式转换器
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          支持 20+ 种格式的专业 3D 模型转换工具
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 左侧：文件上传和格式选择 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 文件上传 */}
          <FileUpload />

          {/* 格式选择 */}
          <FormatSelector
            selectedFormat={selectedFormat}
            onFormatSelect={setSelectedFormat}
            sourceFormats={sourceFormats}
          />

          {/* 转换选项 */}
          <ConversionOptionsPanel
            options={conversionOptions}
            onOptionsChange={setConversionOptions}
            targetFormat={selectedFormat}
          />

          {/* 转换按钮 */}
          <div className="flex gap-4">
            <Button
              onClick={handleStartConversion}
              disabled={!canStartConversion}
              loading={isConverting}
              size="lg"
              className="flex-1"
              icon={<Play className="h-5 w-5" />}
            >
              {isConverting ? '正在转换...' : '开始转换'}
            </Button>

            <Button
              variant="outline"
              onClick={() => setShowPreviews(!showPreviews)}
              disabled={files.length === 0}
              size="lg"
              icon={<Eye className="h-5 w-5" />}
            >
              {showPreviews ? '隐藏预览' : '显示预览'}
            </Button>

            <Button
              variant="outline"
              onClick={handleReset}
              disabled={isConverting}
              size="lg"
              icon={<RotateCcw className="h-5 w-5" />}
            >
              重置
            </Button>
          </div>

          {/* 3D 预览区域 */}
          {showPreviews && files.length > 0 && (
            <div className="bg-card border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Eye className="h-4 w-4 mr-2" />
                3D 模型预览
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 转换前预览 */}
                <div>
                  <h4 className="text-sm font-medium mb-3 text-muted-foreground">原始文件</h4>
                  <div className="space-y-3">
                    {files.slice(0, 3).map((file) => (
                      <div key={file.id} className="border rounded-lg overflow-hidden">
                        <EnhancedModelPreview
                          file={file.file}
                          width="100%"
                          height="200px"
                        />
                        <div className="p-2 bg-muted/30">
                          <p className="text-xs font-medium truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">{file.format.name}</p>
                        </div>
                      </div>
                    ))}
                    {files.length > 3 && (
                      <p className="text-xs text-muted-foreground text-center">
                        还有 {files.length - 3} 个文件未显示
                      </p>
                    )}
                  </div>
                </div>

                {/* 转换后预览 */}
                <div>
                  <h4 className="text-sm font-medium mb-3 text-muted-foreground">转换结果</h4>
                  <div className="space-y-3">
                    {conversionResults.slice(0, 3).map((result) => (
                      result.success && (
                        <div key={result.id} className="border rounded-lg overflow-hidden">
                          <EnhancedModelPreview
                            file={result.convertedData}
                            width="100%"
                            height="200px"
                          />
                          <div className="p-2 bg-muted/30">
                            <p className="text-xs font-medium truncate">{result.filename}</p>
                            <p className="text-xs text-muted-foreground">{result.targetFormat.name}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-green-600">
                                ({formatFileSize(result.convertedData.size)})
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => downloadFile(result.convertedData, result.filename)}
                                className="h-6 px-2 text-xs"
                              >
                                <Download className="h-3 w-3 mr-1" />
                                下载
                              </Button>
                            </div>
                          </div>
                        </div>
                      )
                    ))}
                    {conversionResults.length === 0 && (
                      <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
                        转换完成后将显示预览
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 当前转换进度 */}
          {currentTask && (
            <ConversionProgress
              task={currentTask}
              onRetry={handleRetry}
            />
          )}
        </div>

        {/* 右侧：信息面板 */}
        <div className="space-y-6">
          {/* 支持格式统计 */}
          <div className="bg-card border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">支持格式</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">3D 模型</span>
                <span className="text-sm font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {ALL_FORMATS.filter(f => f.fileType === 'model3d').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">图像格式</span>
                <span className="text-sm font-medium bg-green-100 text-green-800 px-2 py-1 rounded">
                  {ALL_FORMATS.filter(f => f.fileType === 'image').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">压缩格式</span>
                <span className="text-sm font-medium bg-purple-100 text-purple-800 px-2 py-1 rounded">
                  {ALL_FORMATS.filter(f => f.fileType === 'archive').length}
                </span>
              </div>
            </div>
          </div>

          {/* 最近转换历史 */}
          {recentTasks.length > 0 && (
            <div className="bg-card border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <History className="h-4 w-4 mr-2" />
                  最近转换
                </h3>
              </div>
              <div className="space-y-3">
                {recentTasks.slice(0, 3).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between text-sm p-2 rounded hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">
                        {task.files.length} 个文件
                      </div>
                      <div className="text-xs text-muted-foreground">
                        → {task.targetFormat.name}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={cn(
                        'px-2 py-1 rounded text-xs',
                        {
                          'bg-green-100 text-green-800': task.status === 'completed',
                          'bg-red-100 text-red-800': task.status === 'failed',
                          'bg-blue-100 text-blue-800': task.status === 'processing',
                        }
                      )}>
                        {task.status === 'completed' && '完成'}
                        {task.status === 'failed' && '失败'}
                        {task.status === 'processing' && '处理中'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 使用提示 */}
          <div className="bg-muted/50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">💡 使用提示</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div>• 支持批量转换多个文件</div>
              <div>• 目前支持格式: STL, OBJ, PLY, GLTF, GLB, STEP</div>
              <div>• 转换都在浏览器本地完成，保护隐私</div>
              <div>• 支持最大 100MB 文件大小</div>
              <div>• 更多格式转换器正在开发中...</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}