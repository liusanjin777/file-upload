<template>
  <div id="app">
    <a-layout>
      <a-layout-header class="header">
        <div class="header-content">
          <DesktopOutlined class="header-icon" />
          <h1 class="title">Vue3 + Electron + Ant Design Vue 桌面应用</h1>
        </div>
      </a-layout-header>

      <a-layout-content class="content">
        <div class="hello-section">
          <div class="hello-content">
            <CloudUploadOutlined class="hello-icon" />
            <h2>文件上传系统</h2>
            <p>支持大文件上传、断点续传、批量上传等功能的现代化文件上传系统</p>
            <a-button type="primary" @click="showMessage">
              <template #icon>
                <CheckOutlined />
              </template>
              开始使用
            </a-button>
          </div>
        </div>

        <!-- 文件上传组件 -->
        <FileUpload />
      </a-layout-content>
    </a-layout>
  </div>
</template>

<script setup lang="ts">
import { message } from 'ant-design-vue'
import { DesktopOutlined, CloudUploadOutlined, CheckOutlined } from '@ant-design/icons-vue'
import FileUpload from './components/FileUpload.vue'

const showMessage = () => {
  message.success('欢迎使用文件上传系统！')
}
</script>

<style lang="less" scoped>
#app {
  height: 100vh;
}

.header {
  background: #001529;
  padding: 0 24px;

  .header-content {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .header-icon {
    font-size: 24px;
    color: #1890ff;
  }

  .title {
    color: white;
    margin: 0;
    font-size: 18px;
    line-height: 64px;
  }
}

.content {
  padding: 24px;
  background: #f0f2f5;
  min-height: calc(100vh - 64px);
}

.hello-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 24px;
  text-align: center;

  .hello-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .hello-icon {
    font-size: 48px;
    color: #1890ff;
  }

  h2 {
    color: #1890ff;
    margin: 0;
    font-size: 28px;
  }

  p {
    color: #666;
    margin: 0;
    font-size: 16px;
    max-width: 600px;
  }
}
</style>
