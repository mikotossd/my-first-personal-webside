<script lang="ts" setup>
/**
 * 提问箱页面布局：沿用 Yun 主题的标准页面结构
 * （左侧栏 + 卡片 + 页脚），标题走 YunPageHeader，
 * 避免 `layout: page` 在移动端/桌面端标题压住顶部导航的问题。
 */
import { useFrontmatter, usePostTitle } from 'valaxy'

const frontmatter = useFrontmatter()
const title = usePostTitle(frontmatter)
</script>

<template>
  <YunLayoutWrapper>
    <YunLayoutLeft />

    <RouterView v-slot="{ Component }">
      <component :is="Component">
        <template #main-header>
          <YunPageHeader
            :title="title || '提问箱'"
            :icon="frontmatter.icon || 'i-ri-mail-send-line'"
            :color="frontmatter.color"
          />
        </template>
      </component>
    </RouterView>
  </YunLayoutWrapper>

  <YunFooter />
</template>
