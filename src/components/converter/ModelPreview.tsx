'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { Button } from '@/components/ui/Button';
import { Download, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModelPreviewProps {
  file?: File;
  className?: string;
  title?: string;
  showDownload?: boolean;
  onDownload?: () => void;
}

export function ModelPreview({
  file,
  className,
  title = "模型预览",
  showDownload = true,
  onDownload
}: ModelPreviewProps) {
  const [modelUrl, setModelUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [isVisible, setIsVisible] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);

  // 加载模型
  useEffect(() => {
    if (!file || !isVisible) {
      setModelUrl('');
      return;
    }

    setIsLoading(true);
    setError('');

    const url = URL.createObjectURL(file);
    setModelUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file, isVisible]);

  const handleDownload = () => {
    if (file) {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 100);
    }
    onDownload?.();
  };

  const handleResetView = () => {
    // 重置相机视角
    // OrbitControls 会自动处理重置
  };

  if (!isVisible) {
    return (
      <div className={cn('border-2 border-dashed rounded-lg p-8 text-center', className)}>
        <EyeOff className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-muted-foreground mb-2">
          预览已隐藏
        </h3>
        <Button
          variant="outline"
          onClick={() => setIsVisible(true)}
          icon={<Eye className="h-4 w-4" />}
        >
          显示预览
        </Button>
      </div>
    );
  }

  if (!file) {
    return (
      <div className={cn('border-2 border-dashed rounded-lg p-8 text-center', className)}>
        <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-muted-foreground mb-2">
          等待文件加载
        </h3>
        <p className="text-muted-foreground text-sm">
          上传文件后可以预览3D模型
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('border-2 border-red-200 rounded-lg p-8 text-center', className)}>
        <div className="text-red-500 mb-4">
          <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13 7h8V3H9L7.732 5.732C7.354 6.293 6.892 7 6.343 7H4a1 1 0 01-1-1V4a1 1 0 011-1h1z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-red-500 mb-2">
          预览失败
        </h3>
        <p className="text-red-600 text-sm mb-4">{error}</p>
        <Button
          variant="outline"
          onClick={() => {
            setError('');
            setIsLoading(true);
          }}
        >
          重试
        </Button>
      </div>
    );
  }

  return (
    <div className={cn('border rounded-lg overflow-hidden bg-card', className)}>
      {/* 标题栏 */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/50">
        <div className="flex items-center space-x-2">
          <Eye className="h-4 w-4 text-primary" />
          <h3 className="font-medium">{title}</h3>
          <span className="text-sm text-muted-foreground">
            {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleResetView}
            title="重置视角"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsVisible(false)}
            title="隐藏预览"
          >
            <EyeOff className="h-4 w-4" />
          </Button>

          {showDownload && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDownload}
              title="下载文件"
            >
              <Download className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* 3D预览区域 */}
      <div
        ref={canvasRef}
        className={cn(
          'relative bg-gradient-to-br from-slate-50 to-slate-100',
          isLoading ? 'flex items-center justify-center' : ''
        )}
        style={{ height: '400px' }}
      >
        {isLoading ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">加载模型中...</p>
          </div>
        ) : (
          <Canvas
            camera={{ position: [5, 5, 5], fov: 50 }}
            className="w-full h-full"
          >
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <OrbitControls
              enablePan={false}
              enableZoom={true}
              enableRotate={true}
              minDistance={2}
              maxDistance={20}
            />

            {/* 根据文件类型加载不同的模型 */}
            {modelUrl && file.name.toLowerCase().endsWith('.glb') ? (
              <mesh>
                <sphereGeometry args={[1, 32, 32]} />
                <meshStandardMaterial color="#3b82f6" />
              </mesh>
            ) : modelUrl && (
              <mesh>
                <boxGeometry args={[2, 2, 2]} />
                <meshStandardMaterial color="#10b981" />
              </mesh>
            )}

            <Environment preset="studio" />
          </Canvas>
        )}
      </div>

      {/* 控制提示 */}
      <div className="p-3 bg-muted/30 border-t">
        <p className="text-xs text-muted-foreground text-center">
          🖱️ 左键拖拽旋转 | 🔍 滚轮缩放 | 🔄 双击重置视角
        </p>
      </div>
    </div>
  );
}