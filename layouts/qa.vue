<script lang="ts" setup>
/**
 * 问答页布局：页头固定「提问箱」。
 * 问题卡片由 markdown 正文里的 <AskQuestionCard /> 渲染，
 * 这样能继承 ValaxyMd 的排版，不依赖插槽转发。
 */
import { useFrontmatter } from 'valaxy'

const frontmatter = useFrontmatter()
</script>

<template>
  <YunLayoutWrapper>
    <YunLayoutLeft />

    <RouterView v-slot="{ Component }">
      <component :is="Component">
        <template #main-header>
          <YunPageHeader
            title="提问箱"
            icon="i-ri-mail-send-line"
            :color="frontmatter.color || '#3498db'"
          />
        </template>
      </component>
    </RouterView>
  </YunLayoutWrapper>

  <YunFooter />
</template>
