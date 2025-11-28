'use client';

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useConversionStore } from '@/stores/conversion-store';
import { FileInfo } from '@/types';
import { formatFileSize } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  className?: string;
  maxFiles?: number;
  maxSize?: number;
  acceptedFormats?: string[];
}

export function FileUpload({
  className,
  maxFiles = 50,
  maxSize = 100 * 1024 * 1024, // 100MB
  acceptedFormats = ['.stl', '.obj', '.ply', '.gltf', '.glb', '.step', '.stp'],
}: FileUploadProps) {
  const { files, addFiles, removeFile, clearFiles } = useConversionStore();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    try {
      addFiles(acceptedFiles);
    } catch (error) {
      console.error('文件上传失败:', error);
    }
  }, [addFiles]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject,
  } = useDropzone({
    onDrop,
    accept: {
      'application/octet-stream': ['.stl', '.ply'],
      'text/plain': ['.obj', '.step', '.stp'],
      'model/gltf+json': ['.gltf'],
      'model/gltf-binary': ['.glb'],
      'application/step': ['.step', '.stp'],
    },
    maxFiles,
    maxSize,
  });

  const handleRemoveFile = (fileId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    removeFile(fileId);
  };

  const handleClearAll = (event: React.MouseEvent) => {
    event.stopPropagation();
    clearFiles();
  };

  const getFileIcon = (fileName: string): string => {
    const extension = fileName.toLowerCase().split('.').pop();
    const iconMap: { [key: string]: string } = {
      stl: '🖨️',
      obj: '📦',
      ply: '🔷',
      gltf: '🌍',
      glb: '🗜️',
      step: '🏭',
      stp: '🏭',
    };
    return iconMap[extension || ''] || '📄';
  };

  return (
    <div className={cn('w-full space-y-4', className)}>
      {/* 拖拽上传区域 */}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
          'hover:border-primary hover:bg-primary/5',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
          {
            'border-destructive bg-destructive/5': isDragReject,
            'border-primary bg-primary/10': isDragActive,
            'border-muted-foreground/25': !isDragActive && !isDragReject,
          }
        )}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center space-y-4">
          <div className={cn(
            'p-4 rounded-full',
            {
              'bg-destructive/10 text-destructive': isDragReject,
              'bg-primary/10 text-primary': isDragActive,
              'bg-muted text-muted-foreground': !isDragActive && !isDragReject,
            }
          )}>
            {isDragReject ? (
              <AlertCircle className="h-8 w-8" />
            ) : (
              <Upload className="h-8 w-8" />
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">
              {isDragReject
                ? '不支持的文件格式'
                : isDragActive
                ? '释放文件到这里'
                : '拖拽文件到这里上传'}
            </h3>
            <p className="text-muted-foreground text-sm">
              {isDragReject
                ? '请检查文件格式和大小'
                : '或者点击选择文件'}
            </p>
            <p className="text-xs text-muted-foreground">
              支持格式: {acceptedFormats.join(', ')} (最大 {formatFileSize(maxSize)})
            </p>
          </div>

          {!isDragActive && !isDragReject && (
            <Button variant="outline" size="sm">
              选择文件
            </Button>
          )}
        </div>
      </div>

      {/* 文件列表 */}
      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">已选择文件 ({files.length})</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
              className="text-muted-foreground hover:text-destructive"
            >
              清空所有
            </Button>
          </div>

          <div className="max-h-64 overflow-y-auto space-y-2">
            {files.map((file: FileInfo) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg group hover:bg-muted transition-colors"
              >
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <span className="text-xl flex-shrink-0">
                    {getFileIcon(file.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)} • {file.format.name.toUpperCase()}
                    </p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => handleRemoveFile(file.id, e)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="text-xs text-muted-foreground text-center">
            总大小: {formatFileSize(files.reduce((sum, file) => sum + file.size, 0))}
          </div>
        </div>
      )}
    </div>
  );
}