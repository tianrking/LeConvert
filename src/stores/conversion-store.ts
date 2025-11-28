import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  FileInfo,
  ConversionTask,
  ConversionOptions,
  TaskStatus,
  SupportedFormat,
  ConversionResult,
  FileStatus,
  ConversionStats,
  UserSettings,
  UIState,
} from '@/types';
import { getFormatByFilename } from '@/lib/formats';
import { converterRegistry } from '@/lib/converters/converter-registry';

interface ConversionStore {
  // 状态
  files: FileInfo[];
  currentTask: ConversionTask | null;
  tasks: ConversionTask[];
  stats: ConversionStats;
  userSettings: UserSettings;
  uiState: UIState;

  // 文件操作
  addFiles: (files: File[]) => void;
  removeFile: (fileId: string) => void;
  clearFiles: () => void;
  updateFileStatus: (fileId: string, status: FileStatus) => void;

  // 任务操作
  createTask: (targetFormat: SupportedFormat, options: ConversionOptions) => string;
  startTask: (taskId: string) => void;
  cancelTask: (taskId: string) => void;
  updateTaskProgress: (taskId: string, progress: number) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus, error?: string) => void;
  addTaskResult: (taskId: string, result: ConversionResult) => void;
  clearTasks: () => void;

  // 设置操作
  updateUserSettings: (settings: Partial<UserSettings>) => void;
  updateUIState: (state: Partial<UIState>) => void;

  // 统计操作
  updateStats: () => void;
  resetStats: () => void;

  // 工具方法
  canConvert: (sourceFormat: string, targetFormat: string) => boolean;
  getFilesByStatus: (status: FileStatus) => FileInfo[];
  getTasksByStatus: (status: TaskStatus) => ConversionTask[];
  getRecentConversions: (limit?: number) => ConversionResult[];
}

const defaultUserSettings: UserSettings = {
  defaultTargetFormat: 'obj',
  autoStartConversion: false,
  showPreview: true,
  preserveOriginalFiles: true,
  downloadLocation: 'local',
  notifications: {
    conversionComplete: true,
    conversionFailed: true,
    batchProgress: false,
  },
};

const defaultUIState: UIState = {
  sidebarOpen: true,
  theme: 'system',
  language: 'zh-CN',
  showAdvancedOptions: false,
};

const defaultStats: ConversionStats = {
  totalConversions: 0,
  successfulConversions: 0,
  failedConversions: 0,
  totalFilesProcessed: 0,
  totalDataProcessed: 0,
  averageConversionTime: 0,
  popularFormats: [],
};

export const useConversionStore = create<ConversionStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      files: [],
      currentTask: null,
      tasks: [],
      stats: defaultStats,
      userSettings: defaultUserSettings,
      uiState: defaultUIState,

      // 文件操作
      addFiles: (files: File[]) => {
        const newFiles: FileInfo[] = files.map(file => {
          const format = getFormatByFilename(file.name);
          if (!format) {
            throw new Error(`不支持的文件格式: ${file.name}`);
          }

          // 检查格式是否被转换器支持
          const supportedFormats = converterRegistry.getSupportedFormats();
          const isFormatSupported = supportedFormats.some(f => f.id === format.id);
          if (!isFormatSupported) {
            const supportedFormatNames = supportedFormats.map(f => f.name.toUpperCase()).join(', ');
            throw new Error(`格式 ${format.name.toUpperCase()} 暂不支持转换。目前支持的格式: ${supportedFormatNames}`);
          }

          return {
            id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            file,
            name: file.name,
            size: file.size,
            format,
            uploadTime: new Date(),
            status: FileStatus.PENDING,
          };
        });

        set(state => ({
          files: [...state.files, ...newFiles],
        }));
      },

      removeFile: (fileId: string) => {
        set(state => ({
          files: state.files.filter(file => file.id !== fileId),
        }));
      },

      clearFiles: () => {
        set({ files: [] });
      },

      updateFileStatus: (fileId: string, status: FileStatus) => {
        set(state => ({
          files: state.files.map(file =>
            file.id === fileId ? { ...file, status } : file
          ),
        }));
      },

      // 任务操作
      createTask: (targetFormat: SupportedFormat, options: ConversionOptions) => {
        const state = get();
        const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const newTask: ConversionTask = {
          id: taskId,
          files: [...state.files],
          targetFormat,
          options,
          status: TaskStatus.QUEUED,
          progress: 0,
          results: [],
          createdAt: new Date(),
        };

        set(state => ({
          tasks: [...state.tasks, newTask],
          currentTask: newTask,
        }));

        return taskId;
      },

      startTask: (taskId: string) => {
        set(state => ({
          currentTask: state.tasks.find(task => task.id === taskId) || null,
          tasks: state.tasks.map(task =>
            task.id === taskId ? { ...task, status: TaskStatus.PROCESSING } : task
          ),
        }));
      },

      cancelTask: (taskId: string) => {
        set(state => ({
          tasks: state.tasks.map(task =>
            task.id === taskId ? { ...task, status: TaskStatus.CANCELLED } : task
          ),
          currentTask: state.currentTask?.id === taskId ? null : state.currentTask,
        }));
      },

      updateTaskProgress: (taskId: string, progress: number) => {
        set(state => ({
          tasks: state.tasks.map(task =>
            task.id === taskId ? { ...task, progress } : task
          ),
          currentTask:
            state.currentTask?.id === taskId
              ? { ...state.currentTask, progress }
              : state.currentTask,
        }));
      },

      updateTaskStatus: (taskId: string, status: TaskStatus, error?: string) => {
        const completedAt = status === TaskStatus.COMPLETED || status === TaskStatus.FAILED
          ? new Date()
          : undefined;

        set(state => ({
          tasks: state.tasks.map(task =>
            task.id === taskId
              ? { ...task, status, error, completedAt }
              : task
          ),
          currentTask:
            state.currentTask?.id === taskId
              ? { ...state.currentTask, status, error, completedAt }
              : state.currentTask,
        }));

        // 更新统计
        get().updateStats();
      },

      addTaskResult: (taskId: string, result: ConversionResult) => {
        set(state => ({
          tasks: state.tasks.map(task =>
            task.id === taskId
              ? { ...task, results: [...task.results, result] }
              : task
          ),
        }));
      },

      clearTasks: () => {
        set({ tasks: [], currentTask: null });
      },

      // 设置操作
      updateUserSettings: (settings: Partial<UserSettings>) => {
        set(state => ({
          userSettings: { ...state.userSettings, ...settings },
        }));
      },

      updateUIState: (state: Partial<UIState>) => {
        set(prev => ({
          uiState: { ...prev.uiState, ...state },
        }));
      },

      // 统计操作
      updateStats: () => {
        const state = get();
        const allResults = state.tasks.flatMap(task => task.results);
        const successful = allResults.filter(r => r.success);
        const failed = allResults.filter(r => !r.success);

        const popularFormats = allResults.reduce((acc, result) => {
          const formatId = result.targetFormat.id;
          const existing = acc.find(item => item.format.id === formatId);
          if (existing) {
            existing.count++;
          } else {
            acc.push({ format: result.targetFormat, count: 1 });
          }
          return acc;
        }, [] as Array<{ format: SupportedFormat; count: number }>);

        popularFormats.sort((a, b) => b.count - a.count);

        const averageTime = successful.length > 0
          ? successful.reduce((sum, r) => sum + r.conversionTime, 0) / successful.length
          : 0;

        set({
          stats: {
            totalConversions: allResults.length,
            successfulConversions: successful.length,
            failedConversions: failed.length,
            totalFilesProcessed: state.files.length,
            totalDataProcessed: state.files.reduce((sum, file) => sum + file.size, 0),
            averageConversionTime: averageTime,
            popularFormats: popularFormats.slice(0, 10),
          },
        });
      },

      resetStats: () => {
        set({ stats: defaultStats });
      },

      // 工具方法
      canConvert: (sourceFormat: string, targetFormat: string) => {
        const sourceFile = get().files.find(f => f.format.id === sourceFormat);
        if (!sourceFile) return false;

        const compatibilityMatrix: { [key: string]: string[] } = {
          'high': ['medium', 'web', 'low'],
          'medium': ['medium', 'web', 'low'],
          'web': ['web', 'low'],
          'low': ['low'],
        };

        const allowedTargets = compatibilityMatrix[sourceFile.format.complexity];
        return allowedTargets?.includes(targetFormat) || false;
      },

      getFilesByStatus: (status: FileStatus) => {
        return get().files.filter(file => file.status === status);
      },

      getTasksByStatus: (status: TaskStatus) => {
        return get().tasks.filter(task => task.status === status);
      },

      getRecentConversions: (limit = 10) => {
        const allResults = get().tasks.flatMap(task => task.results);
        return allResults
          .sort((a, b) => b.id.localeCompare(a.id))
          .slice(0, limit);
      },
    }),
    {
      name: 'conversion-store',
      partialize: (state) => ({
        userSettings: state.userSettings,
        uiState: state.uiState,
        stats: state.stats,
      }),
    }
  )
);

// 选择器
export const useFiles = () => useConversionStore(state => state.files);
export const useCurrentTask = () => useConversionStore(state => state.currentTask);
export const useTasks = () => useConversionStore(state => state.tasks);
export const useUserSettings = () => useConversionStore(state => state.userSettings);
export const useUIState = () => useConversionStore(state => state.uiState);
export const useStats = () => useConversionStore(state => state.stats);

// 复合选择器
export const usePendingFiles = () => useConversionStore(state =>
  state.files.filter(file => file.status === FileStatus.PENDING)
);

export const useActiveTasks = () => useConversionStore(state =>
  state.tasks.filter(task => task.status === TaskStatus.PROCESSING)
);

export const useCompletedTasks = () => useConversionStore(state =>
  state.tasks.filter(task => task.status === TaskStatus.COMPLETED)
);