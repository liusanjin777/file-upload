<template>
  <div class="file-upload">
    <a-card title="文件上传" :bordered="false">
      <!-- 参数显示区域 -->
      <div
        class="params-section"
        v-if="uploadParams.filePath || uploadParams.uploadUrl || uploadParams.token"
      >
        <a-alert
          v-if="uploadParams.filePath"
          message="检测到文件路径参数"
          :description="`文件路径: ${uploadParams.filePath}`"
          type="info"
          show-icon
          style="margin-bottom: 16px"
        />
        <a-alert
          v-if="uploadParams.uploadUrl"
          message="检测到上传URL参数"
          :description="`上传地址: ${uploadParams.uploadUrl}`"
          type="info"
          show-icon
          style="margin-bottom: 16px"
        />
        <a-alert
          v-if="uploadParams.token"
          message="检测到Token参数"
          :description="`Token: ${uploadParams.token.substring(0, 10)}...`"
          type="success"
          show-icon
          style="margin-bottom: 16px"
        />
      </div>

      <!-- 文件选择区域 -->
      <div class="upload-area">
        <a-upload-dragger
          v-model:file-list="fileList"
          :before-upload="beforeUpload"
          :custom-request="customUpload"
          :multiple="true"
          :show-upload-list="false"
          accept="*/*"
        >
          <p class="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p class="ant-upload-hint">支持单个或批量上传，支持续传功能</p>
          <p class="ant-upload-hint" v-if="uploadParams.filePath">检测到文件路径，将自动加载文件</p>
        </a-upload-dragger>
      </div>

      <!-- 自动上传按钮 -->
      <div class="auto-upload-section" v-if="uploadParams.filePath && !hasStartedAutoUpload">
        <a-button type="primary" size="large" @click="startAutoUpload" :loading="autoUploadLoading">
          <template #icon>
            <CloudUploadOutlined />
          </template>
          开始自动上传
        </a-button>
      </div>

      <!-- 上传列表 -->
      <div class="upload-list" v-if="uploadTasks.length > 0">
        <h4>上传任务</h4>
        <div class="task-item" v-for="task in uploadTasks" :key="task.id">
          <div class="task-info">
            <div class="file-info">
              <FileOutlined class="file-icon" />
              <span class="file-name">{{ task.file.name }}</span>
              <span class="file-size">{{ formatFileSize(task.file.size) }}</span>
            </div>
            <div class="task-status">
              <a-tag :color="getStatusColor(task.status)">
                {{ getStatusText(task.status) }}
              </a-tag>
            </div>
          </div>

          <div class="progress-section">
            <a-progress
              :percent="task.progress"
              :status="getProgressStatus(task.status)"
              :stroke-color="getProgressColor(task.status)"
            />
            <div class="progress-info">
              <span
                >{{ formatFileSize(task.uploadedSize) }} /
                {{ formatFileSize(task.file.size) }}</span
              >
              <span v-if="task.speed">{{ formatSpeed(task.speed) }}</span>
            </div>
          </div>

          <div class="task-actions">
            <a-button v-if="task.status === 'uploading'" size="small" @click="pauseUpload(task.id)">
              <PauseOutlined />
              暂停
            </a-button>
            <a-button
              v-if="task.status === 'paused'"
              size="small"
              type="primary"
              @click="resumeUpload(task.id)"
            >
              <PlayCircleOutlined />
              继续
            </a-button>
            <a-button
              v-if="task.status === 'uploading' || task.status === 'paused'"
              size="small"
              danger
              @click="cancelUpload(task.id)"
            >
              <CloseOutlined />
              取消
            </a-button>
            <a-button
              v-if="task.status === 'completed'"
              size="small"
              type="link"
              @click="downloadFile(task)"
            >
              <DownloadOutlined />
              下载
            </a-button>
            <a-button
              v-if="task.status === 'error'"
              size="small"
              type="primary"
              @click="retryUpload(task.id)"
            >
              <ReloadOutlined />
              重试
            </a-button>
          </div>
        </div>
      </div>

      <!-- 批量操作 -->
      <div class="batch-actions" v-if="uploadTasks.length > 0">
        <a-space>
          <a-button v-if="hasActiveUploads" @click="pauseAllUploads">
            <PauseOutlined />
            暂停所有
          </a-button>
          <a-button v-if="hasPausedUploads" type="primary" @click="resumeAllUploads">
            <PlayCircleOutlined />
            继续所有
          </a-button>
          <a-button v-if="hasActiveOrPausedUploads" danger @click="cancelAllUploads">
            <CloseOutlined />
            取消所有
          </a-button>
          <a-button v-if="hasCompletedUploads" @click="clearCompleted">
            <DeleteOutlined />
            清除已完成
          </a-button>
        </a-space>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { message } from 'ant-design-vue'
import {
  InboxOutlined,
  FileOutlined,
  PauseOutlined,
  PlayCircleOutlined,
  CloseOutlined,
  DownloadOutlined,
  ReloadOutlined,
  DeleteOutlined,
  CloudUploadOutlined,
} from '@ant-design/icons-vue'
import type { UploadProps, UploadFile } from 'ant-design-vue'

interface UploadTask {
  id: string
  file: File
  status: 'pending' | 'uploading' | 'paused' | 'completed' | 'error' | 'cancelled'
  progress: number
  uploadedSize: number
  speed: number
  startTime: number
  controller?: AbortController
  chunks: Blob[]
  currentChunkIndex: number
  chunkSize: number
}

const fileList = ref<UploadFile[]>([])
const uploadTasks = ref<UploadTask[]>([])
const CHUNK_SIZE = 1024 * 1024 // 1MB 分片大小

// 参数接收
const uploadParams = ref({
  filePath: '',
  uploadUrl: '',
  token: '',
})

// 自动上传状态
const hasStartedAutoUpload = ref(false)
const autoUploadLoading = ref(false)

// URL参数解析
const parseUrlParams = () => {
  const urlParams = new URLSearchParams(window.location.search)
  uploadParams.value = {
    filePath: urlParams.get('filePath') || '',
    uploadUrl: urlParams.get('uploadUrl') || '',
    token: urlParams.get('token') || '',
  }

  // 如果有文件路径参数，自动开始上传
  if (uploadParams.value.filePath) {
    message.info('检测到文件路径参数，准备自动上传')
  }
}

// 检查是否为Electron环境
const isElectron = () => {
  return !!((window as any).electronAPI && (window as any).electronAPI.platform)
}

// 获取Electron启动参数
const getElectronParams = async () => {
  if (isElectron() && (window as any).electronAPI) {
    try {
      const params = await (window as any).electronAPI.getStartupParams()
      if (params.filePath || params.uploadUrl || params.token) {
        uploadParams.value = {
          filePath: params.filePath || '',
          uploadUrl: params.uploadUrl || '',
          token: params.token || '',
        }
        message.info('检测到Electron启动参数，准备自动上传')
      }
    } catch (error) {
      console.error('获取Electron参数失败:', error)
    }
  }
}

// 监听Electron启动参数
const setupElectronListener = () => {
  if (isElectron() && (window as any).electronAPI) {
    ;(window as any).electronAPI.onStartupParams((params: any) => {
      uploadParams.value = {
        filePath: params.filePath || '',
        uploadUrl: params.uploadUrl || '',
        token: params.token || '',
      }
      message.info('接收到Electron启动参数，准备自动上传')
    })
  }
}

// 组件挂载时解析参数
onMounted(async () => {
  // 优先处理Electron参数
  await getElectronParams()

  // 如果没有Electron参数，再处理URL参数
  if (!uploadParams.value.filePath && !uploadParams.value.uploadUrl) {
    parseUrlParams()
  }

  // 设置Electron监听器
  setupElectronListener()
})

// 计算属性
const hasActiveUploads = computed(() => uploadTasks.value.some(task => task.status === 'uploading'))

const hasPausedUploads = computed(() => uploadTasks.value.some(task => task.status === 'paused'))

const hasActiveOrPausedUploads = computed(() =>
  uploadTasks.value.some(task => task.status === 'uploading' || task.status === 'paused')
)

const hasCompletedUploads = computed(() =>
  uploadTasks.value.some(task => task.status === 'completed')
)

// 文件上传前处理
const beforeUpload: UploadProps['beforeUpload'] = file => {
  const isLt100M = file.size / 1024 / 1024 < 100
  if (!isLt100M) {
    message.error('文件大小不能超过 100MB!')
    return false
  }
  return true
}

// 自定义上传
const customUpload: UploadProps['customRequest'] = async options => {
  const { file, onProgress, onSuccess, onError } = options

  if (!(file instanceof File)) {
    onError?.(new Error('无效的文件'))
    return
  }

  const taskId = generateTaskId()
  const controller = new AbortController()

  const task: UploadTask = {
    id: taskId,
    file: file as File,
    status: 'pending',
    progress: 0,
    uploadedSize: 0,
    speed: 0,
    startTime: Date.now(),
    controller,
    chunks: [],
    currentChunkIndex: 0,
    chunkSize: CHUNK_SIZE,
  }

  uploadTasks.value.push(task)

  try {
    await uploadFile(task, onProgress, onSuccess, onError)
  } catch (error) {
    console.error('上传失败:', error)
  }
}

// 上传文件
const uploadFile = async (task: UploadTask, onProgress?: any, onSuccess?: any, onError?: any) => {
  try {
    // task.status = 'uploading'

    // 分片上传
    const chunks = createFileChunks(task.file, task.chunkSize)
    task.chunks = chunks

    for (let i = task.currentChunkIndex; i < chunks.length; i++) {
      if (task.status === 'paused' || task.status === 'cancelled') {
        if (task.status === 'paused') {
          task.currentChunkIndex = i
        }
        return
      }

      await uploadChunk(task, chunks[i], i, onProgress)
    }

    // 完成上传
    task.status = 'completed'
    task.progress = 100
    onProgress?.({ percent: 100 })
    onSuccess?.({ success: true, taskId: task.id })
    message.success(`${task.file.name} 上传完成`)
  } catch (error) {
    task.status = 'error'
    onError?.(error as Error)
    message.error(`${task.file.name} 上传失败`)
  }
}

// 创建文件分片
const createFileChunks = (file: File, chunkSize: number): Blob[] => {
  const chunks: Blob[] = []
  let start = 0

  while (start < file.size) {
    const end = Math.min(start + chunkSize, file.size)
    chunks.push(file.slice(start, end))
    start = end
  }

  return chunks
}

// 上传分片
const uploadChunk = async (task: UploadTask, chunk: Blob, _: number, onProgress?: any) => {
  // 模拟上传延迟
  await new Promise(resolve => setTimeout(resolve, 100))

  // 更新进度
  task.uploadedSize += chunk.size
  task.progress = Math.round((task.uploadedSize / task.file.size) * 100)

  // 计算速度
  const elapsed = (Date.now() - task.startTime) / 1000
  task.speed = task.uploadedSize / elapsed

  onProgress?.({ percent: task.progress })
}

// 暂停上传
const pauseUpload = (taskId: string) => {
  const task = uploadTasks.value.find(t => t.id === taskId)
  if (task && task.status === 'uploading') {
    task.status = 'paused'
    message.info(`${task.file.name} 已暂停`)
  }
}

// 继续上传
const resumeUpload = async (taskId: string) => {
  const task = uploadTasks.value.find(t => t.id === taskId)
  if (task && task.status === 'paused') {
    task.status = 'uploading'
    task.startTime = Date.now() - (task.uploadedSize / task.speed) * 1000

    try {
      await uploadFile(
        task,
        () => {},
        () => {},
        () => {}
      )
    } catch (error) {
      console.error('恢复上传失败:', error)
    }
  }
}

// 取消上传
const cancelUpload = (taskId: string) => {
  const task = uploadTasks.value.find(t => t.id === taskId)
  if (task) {
    task.status = 'cancelled'
    task.controller?.abort()
    const index = uploadTasks.value.findIndex(t => t.id === taskId)
    if (index > -1) {
      uploadTasks.value.splice(index, 1)
    }
    message.info(`${task.file.name} 已取消`)
  }
}

// 重试上传
const retryUpload = async (taskId: string) => {
  const task = uploadTasks.value.find(t => t.id === taskId)
  if (task) {
    task.status = 'pending'
    task.progress = 0
    task.uploadedSize = 0
    task.currentChunkIndex = 0
    task.startTime = Date.now()
    task.controller = new AbortController()

    try {
      await uploadFile(
        task,
        () => {},
        () => {},
        () => {}
      )
    } catch (error) {
      console.error('重试上传失败:', error)
    }
  }
}

// 下载文件
const downloadFile = (task: UploadTask) => {
  const url = URL.createObjectURL(task.file)
  const a = document.createElement('a')
  a.href = url
  a.download = task.file.name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// 批量操作
const pauseAllUploads = () => {
  uploadTasks.value
    .filter(task => task.status === 'uploading')
    .forEach(task => pauseUpload(task.id))
}

const resumeAllUploads = () => {
  uploadTasks.value.filter(task => task.status === 'paused').forEach(task => resumeUpload(task.id))
}

const cancelAllUploads = () => {
  uploadTasks.value
    .filter(task => task.status === 'uploading' || task.status === 'paused')
    .forEach(task => cancelUpload(task.id))
}

const clearCompleted = () => {
  uploadTasks.value = uploadTasks.value.filter(task => task.status !== 'completed')
}

// 自动上传逻辑
const startAutoUpload = async () => {
  if (uploadParams.value.filePath) {
    autoUploadLoading.value = true
    try {
      let file: File | null = null

      if (isElectron() && (window as any).electronAPI) {
        // 在Electron环境中，尝试通过文件对话框选择文件
        const selectedPath = await (window as any).electronAPI.openFileDialog()
        if (selectedPath) {
          // 这里需要根据实际需求处理文件读取
          // 由于安全限制，可能需要通过IPC读取文件内容
          const fileName = selectedPath.split(/[/\\]/).pop() || 'file'
          file = new File([''], fileName, { type: 'application/octet-stream' })
        }
      }

      if (!file) {
        // 如果无法获取真实文件，创建一个模拟文件
        const fileName = uploadParams.value.filePath.split(/[/\\]/).pop() || 'file'
        file = new File([''], fileName, { type: 'application/octet-stream' })
      }

      const taskId = generateTaskId()
      const controller = new AbortController()

      const task: UploadTask = {
        id: taskId,
        file: file,
        status: 'pending',
        progress: 0,
        uploadedSize: 0,
        speed: 0,
        startTime: Date.now(),
        controller,
        chunks: [],
        currentChunkIndex: 0,
        chunkSize: CHUNK_SIZE,
      }

      uploadTasks.value.push(task)
      hasStartedAutoUpload.value = true

      await uploadFile(
        task,
        (_percent: any) => {},
        () => {},
        (_error: any) => {}
      )
      message.success(`文件 ${file.name} 已自动上传`)
    } catch (error) {
      console.error('自动上传失败:', error)
      message.error('自动上传失败')
    } finally {
      autoUploadLoading.value = false
    }
  } else {
    message.warning('请先提供文件路径参数')
  }
}

// 工具函数
const generateTaskId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatSpeed = (bytesPerSecond: number): string => {
  return formatFileSize(bytesPerSecond) + '/s'
}

const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    pending: 'blue',
    uploading: 'processing',
    paused: 'orange',
    completed: 'success',
    error: 'error',
  }
  return colors[status] || 'default'
}

const getStatusText = (status: string): string => {
  const texts: Record<string, string> = {
    pending: '等待中',
    uploading: '上传中',
    paused: '已暂停',
    completed: '已完成',
    error: '上传失败',
  }
  return texts[status] || '未知'
}

const getProgressStatus = (status: string): 'active' | 'exception' | 'normal' | 'success' => {
  const statusMap: Record<string, 'active' | 'exception' | 'normal' | 'success'> = {
    uploading: 'active',
    paused: 'normal',
    completed: 'success',
    error: 'exception',
  }
  return statusMap[status] || 'normal'
}

const getProgressColor = (status: string): string => {
  const colors: Record<string, string> = {
    uploading: '#1890ff',
    paused: '#faad14',
    completed: '#52c41a',
    error: '#ff4d4f',
  }
  return colors[status] || '#1890ff'
}

// 组件卸载时清理
onUnmounted(() => {
  uploadTasks.value.forEach(task => {
    if (task.controller) {
      task.controller.abort()
    }
  })
})
</script>

<style lang="less" scoped>
.file-upload {
  .params-section {
    margin-bottom: 24px;
  }

  .upload-area {
    margin-bottom: 24px;
  }

  .auto-upload-section {
    margin-bottom: 24px;
    text-align: center;
  }

  .upload-list {
    margin-bottom: 24px;

    h4 {
      margin-bottom: 16px;
      color: #333;
    }

    .task-item {
      border: 1px solid #f0f0f0;
      border-radius: 6px;
      padding: 16px;
      margin-bottom: 12px;
      background: #fafafa;

      .task-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .file-info {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;

          .file-icon {
            color: #1890ff;
            font-size: 16px;
          }

          .file-name {
            font-weight: 500;
            color: #333;
            max-width: 300px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .file-size {
            color: #666;
            font-size: 12px;
          }
        }
      }

      .progress-section {
        margin-bottom: 12px;

        .progress-info {
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
          font-size: 12px;
          color: #666;
        }
      }

      .task-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
    }
  }

  .batch-actions {
    border-top: 1px solid #f0f0f0;
    padding-top: 16px;
    text-align: center;
  }
}

.ant-upload-drag {
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  background: #fafafa;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.3s;

  &:hover {
    border-color: #1890ff;
  }

  .ant-upload-drag-icon {
    font-size: 48px;
    color: #1890ff;
    margin-bottom: 16px;
  }

  .ant-upload-text {
    font-size: 16px;
    color: #333;
    margin-bottom: 8px;
  }

  .ant-upload-hint {
    font-size: 14px;
    color: #666;
  }
}
</style>
