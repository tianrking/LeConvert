'use client';

import React, { Suspense, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

interface ModelLoaderProps {
  url: string;
  fileExtension: string;
}

function Model({ url, fileExtension }: ModelLoaderProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // 旋转动画
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
    }
  });

  // 根据文件扩展名选择加载器
  const loadModel = () => {
    switch (fileExtension) {
      case '.stl':
        return useLoader(STLLoader, url);
      case '.obj':
        const objData = useLoader(OBJLoader, url);
        return objData as THREE.Object3D;
      case '.ply':
        return useLoader(PLYLoader, url);
      case '.gltf':
      case '.glb':
        const gltfData = useLoader(GLTFLoader, url);
        return gltfData.scene;
      default:
        // 默认显示一个立方体
        return new THREE.BoxGeometry(2, 2, 2);
    }
  };

  try {
    const model = loadModel();

    // 处理不同类型的模型
    if (model instanceof THREE.BufferGeometry) {
      return (
        <mesh ref={meshRef} geometry={model}>
          <meshStandardMaterial color="#3b82f6" metalness={0.3} roughness={0.4} />
        </mesh>
      );
    } else if (model instanceof THREE.Object3D) {
      return (
        <primitive
          ref={meshRef}
          object={model}
          scale={[1, 1, 1]}
        />
      );
    } else {
      return (
        <mesh ref={meshRef} geometry={model}>
          <meshStandardMaterial color="#3b82f6" metalness={0.3} roughness={0.4} />
        </mesh>
      );
    }
  } catch (error) {
    console.error('模型加载失败:', error);
    return (
      <mesh>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
    );
  }
}

interface EnhancedModelPreviewProps {
  file?: File;
  className?: string;
  title?: string;
}

export function EnhancedModelPreview({
  file,
  className,
  title = "3D模型预览"
}: EnhancedModelPreviewProps) {
  const [modelUrl, setModelUrl] = useState<string>('');
  const [fileExtension, setFileExtension] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // 处理文件加载
  useEffect(() => {
    if (!file) {
      setModelUrl('');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      setFileExtension(ext);

      const url = URL.createObjectURL(file);
      setModelUrl(url);
    } catch (err) {
      setError('文件加载失败');
      console.error('文件加载错误:', err);
    } finally {
      setIsLoading(false);
    }

    return () => {
      if (modelUrl) {
        URL.revokeObjectURL(modelUrl);
      }
    };
  }, [file]);

  if (!file) {
    return (
      <div className={cn('border-2 border-dashed rounded-lg p-8 text-center h-96 flex items-center justify-center', className)}>
        <div>
          <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m-9 1V7a3 3 0 013-3h13a3 3 0 013 3v6a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h13a3 3 0 013 3z" />
          </svg>
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">
            等待模型文件
          </h3>
          <p className="text-muted-foreground text-sm">
            上传文件后可以预览3D模型
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('border-2 border-red-200 rounded-lg p-8 text-center h-96 flex items-center justify-center', className)}>
        <div>
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13 7h8V3H9L7.732 5.732C7.354 6.293 6.892 7 6.343 7H4a1 1 0 01-1-1V4a1 1 0 011-1h1z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-red-500 mb-2">
            预览失败
          </h3>
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <p className="text-muted-foreground text-xs">
            文件格式可能不支持或文件已损坏
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('border rounded-lg overflow-hidden bg-card', className)}>
      {/* 标题栏 */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/50">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
            <span className="text-lg">🎯</span>
          </div>
          <div>
            <h3 className="font-medium">{title}</h3>
            <p className="text-sm text-muted-foreground">
              {file.name} • {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        </div>
      </div>

      {/* 3D预览区域 */}
      <div style={{ height: '500px' }} className="relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground font-medium">加载3D模型中...</p>
              <p className="text-xs text-muted-foreground mt-1">请稍候</p>
            </div>
          </div>
        )}

        <Canvas
          camera={{ position: [5, 5, 5], fov: 60 }}
          shadows
          className="w-full h-full"
        >
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={0.8}
            castShadow
          />
          <pointLight position={[-10, -10, -5]} intensity={0.5} color="#60a5fa" />
          <pointLight position={[10, -10, -5]} intensity={0.5} color="#f97316" />

          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={20}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 2}
          />

          <Suspense fallback={null}>
            {modelUrl && (
              <Model url={modelUrl} fileExtension={fileExtension} />
            )}
          </Suspense>

          <mesh
            receiveShadow
            position={[0, -2, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            args={[50, 50, 50]}
          >
            <shadowMaterial opacity={0.2} />
          </mesh>

          <Environment preset="sunset" />
        </Canvas>
      </div>

      {/* 控制提示 */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border-t">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">
            🎮 控制说明
          </p>
          <div className="flex space-x-4 text-xs text-muted-foreground">
            <span>🖱️ 左键旋转</span>
            <span>🔍 滚轮缩放</span>
            <span>🔄 自动旋转</span>
          </div>
        </div>
      </div>
    </div>
  );
}