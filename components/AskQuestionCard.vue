<script lang="ts" setup>
/**
 * 问答页里的「问题卡片」。
 * 数据来自 Worker 生成的前置元数据（question / asker / date），
 * 样式与站点玉卡保持一致：白底、1px 描边、左侧主色强调。
 */
import { useFrontmatter } from 'valaxy'
import { computed } from 'vue'

const frontmatter = useFrontmatter()

const question = computed(() => String(frontmatter.value.question || '').trim())
const asker = computed(() => String(frontmatter.value.asker || '匿名'))

function formatDate(value?: string | Date) {
  if (!value)
    return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime()))
    return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
</script>

<template>
  <aside v-if="question" class="qa-question">
    <div class="qa-question__head">
      <span class="qa-question__badge">提问</span>
      <span class="qa-question__meta">{{ asker }} · {{ formatDate(frontmatter.date) }}</span>
    </div>
    <p class="qa-question__text">
      {{ question }}
    </p>
  </aside>
</template>

<style lang="scss" scoped>
.qa-question {
  margin: 0 0 1.5rem;
  padding: 1rem 1.15rem;
  border: 1px solid var(--va-c-divider);
  border-left: 3px solid var(--va-c-primary);
  border-radius: 0 12px 12px 0;
  background: var(--va-c-bg-soft);

  &__head {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    margin-bottom: 0.6rem;
  }

  &__badge {
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    background: rgb(var(--va-c-primary-rgb) / 12%);
    color: var(--va-c-primary);
    font-size: 0.75rem;
  }

  &__meta {
    font-size: 0.75rem;
    color: var(--va-c-text-2);
  }

  &__text {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.8;
    color: var(--va-c-text-1);
    white-space: pre-wrap;
    word-break: break-word;
  }
}
</style>
