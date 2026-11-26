<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import RichEditor from '@/components/RichEditor.vue'
import {
  createArticle,
  getArticleDetail,
  updateArticle,
} from '@/api/articles'
import { uploadImage } from '@/api/upload'
import { useDictOptions } from '@/composables/useDictOptions'

const { options, loadDictOptions } = useDictOptions()
const route = useRoute()
const router = useRouter()
const loading = ref(false)
const saving = ref(false)
const uploading = ref(false)
const articleId = ref(route.query.id ? String(route.query.id) : '')
const expandedSections = ref([])

const form = reactive({
  title: '',
  category: '',
  summary: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  cover: '',
  author: '',
  content: '',
  publishedAt: '',
})

async function loadDetail() {
  if (!articleId.value) return
  loading.value = true
  try {
    const data = await getArticleDetail(articleId.value)
    Object.assign(form, {
      title: data.title || '',
      category: data.category || '',
      summary: data.summary || '',
      seoTitle: data.seoTitle || '',
      seoDescription: data.seoDescription || '',
      seoKeywords: data.seoKeywords || '',
      cover: data.cover || '',
      author: data.author || '',
      content: data.content || '',
      publishedAt: data.publishedAt
        ? dayjs(data.publishedAt).format('YYYY-MM-DD HH:mm:ss')
        : '',
    })
  } finally {
    loading.value = false
  }
}

async function handleUpload({ file }) {
  uploading.value = true
  try {
    const data = await uploadImage(file, 'articles')
    form.cover = data.url
  } finally {
    uploading.value = false
  }
}

async function save(publish = false) {
  if (!form.title.trim()) {
    ElMessage.warning('请填写标题')
    return
  }
  saving.value = true
  try {
    const payload = {
      title: form.title,
      category: form.category || undefined,
      summary: form.summary || undefined,
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
      seoKeywords: form.seoKeywords.trim(),
      cover: form.cover || undefined,
      author: form.author || undefined,
      content: form.content || undefined,
    }

    if (publish) {
      payload.publishedAt =
        form.publishedAt || dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    if (articleId.value) {
      await updateArticle(articleId.value, payload)
      ElMessage.success(publish ? '已发布' : '已保存')
    } else {
      const created = await createArticle(payload)
      articleId.value = String(created?.id || '')
      ElMessage.success(publish ? '已发布' : '已保存')
      if (articleId.value) {
        router.replace({ path: '/admin/articles/edit', query: { id: articleId.value } })
      }
    }
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await loadDictOptions()
  await loadDetail()
})
</script>

<template>
  <div v-loading="loading">
    <div class="mb-5 flex items-center justify-between">
      <h1 class="page-title mb-0">{{ articleId ? '编辑文章' : '新增文章' }}</h1>
      <div class="flex gap-2">
        <el-button @click="router.push('/admin/articles')">返回列表</el-button>
        <el-button :loading="saving" @click="save(false)">保存草稿</el-button>
        <el-button type="primary" :loading="saving" @click="save(true)">发布</el-button>
      </div>
    </div>

    <div class="card-panel space-y-5">
      <el-form label-width="90px">
        <el-form-item label="标题" required>
          <el-input v-model="form.title" placeholder="请输入文章标题" maxlength="200" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" clearable placeholder="请选择分类" class="w-full max-w-sm">
            <el-option
              v-for="item in options.article_category"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="form.author" placeholder="如：优进好课编辑部" maxlength="50" class="max-w-sm" />
        </el-form-item>
        <el-form-item label="摘要">
          <el-input
            v-model="form.summary"
            type="textarea"
            :rows="3"
            maxlength="500"
            placeholder="请输入摘要"
          />
        </el-form-item>
        <el-collapse
          v-model="expandedSections"
          class="mb-4"
        >
          <el-collapse-item
            title="SEO 设置（选填）"
            name="seo"
          >
            <el-form-item label="SEO 标题">
              <el-input
                v-model="form.seoTitle"
                maxlength="60"
                show-word-limit
                placeholder="留空将自动使用：内容标题-优进好课"
              />
            </el-form-item>
            <el-form-item label="SEO 描述">
              <el-input
                v-model="form.seoDescription"
                type="textarea"
                :rows="3"
                maxlength="160"
                show-word-limit
                placeholder="留空将自动截取内容摘要"
              />
            </el-form-item>
            <el-form-item label="SEO 关键词">
              <el-input
                v-model="form.seoKeywords"
                maxlength="500"
                show-word-limit
                placeholder="留空将自动生成，多个关键词用逗号分隔"
              />
            </el-form-item>
          </el-collapse-item>
        </el-collapse>
        <el-form-item label="封面图">
          <div>
            <el-upload
              :show-file-list="false"
              :http-request="handleUpload"
              accept="image/*"
            >
              <el-button :loading="uploading">上传封面</el-button>
            </el-upload>
            <img
              v-if="form.cover"
              :src="form.cover"
              alt="cover"
              class="mt-3 h-28 rounded-lg object-cover"
            />
          </div>
        </el-form-item>
        <el-form-item label="发布时间">
          <el-date-picker
            v-model="form.publishedAt"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="发布时自动填充，也可手动指定"
          />
        </el-form-item>
        <el-form-item label="正文">
          <RichEditor v-model="form.content" folder="articles" placeholder="请输入文章正文" />
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
