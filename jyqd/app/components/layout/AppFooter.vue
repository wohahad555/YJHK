<script setup>
import { SITE_PHONE, SITE_PHONE_TEL, SITE_WECHAT_QR } from '~/utils/siteContact'

const aboutLinks = [
  { label: '平台介绍', to: '/about' },
  { label: '合作机构', to: '/schools' },
  { label: '报考指南', to: '/news' },
  { label: '加入我们', to: '/partner' }
]

const serviceLinks = [
  { label: '报考指南', to: '/news' },
  { label: '课程咨询', to: '/courses' },
  { label: '证书查询', to: '/certificate' },
  { label: '投诉建议', to: '/feedback' }
]

const partnerLinks = [
  { label: '入驻流程', to: '/partner#process' },
  { label: '资质要求', to: '/partner#requirements' },
  { label: '机构主页', to: '/schools' },
  { label: '商务合作', to: '/partner#contact' }
]

const year = new Date().getFullYear()
</script>

<template>
  <footer
    id="footer"
    class="bg-brand-500"
  >
    <div class="container-page py-11">
      <div class="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-6">
        <div class="md:col-span-4">
          <div class="flex items-center">
            <AppLogo
              mark="full"
              :height="60"
            />
          </div>
          <p class="mt-3 max-w-[300px] text-[13px] leading-[1.7] text-white/60">
            连接学员与合作机构的课程展示平台，让每一次咨询都清晰、可信、可追踪。
          </p>
        </div>

        <div class="md:col-span-2">
          <p class="text-[14px] font-medium text-white">
            关于优进好课
          </p>
          <div class="mt-3 flex flex-col gap-2 text-[13px]">
            <NuxtLink
              v-for="link in aboutLinks"
              :key="link.label"
              :to="link.to"
              class="footer-link"
            >
              {{ link.label }}
            </NuxtLink>
          </div>
        </div>

        <div class="md:col-span-2">
          <p class="text-[14px] font-medium text-white">
            学员服务
          </p>
          <div class="mt-3 flex flex-col gap-2 text-[13px]">
            <NuxtLink
              v-for="link in serviceLinks"
              :key="link.label"
              :to="link.to"
              class="footer-link"
            >
              {{ link.label }}
            </NuxtLink>
          </div>
        </div>

        <div class="md:col-span-2">
          <p class="text-[14px] font-medium text-white">
            机构合作
          </p>
          <div class="mt-3 flex flex-col gap-2 text-[13px]">
            <NuxtLink
              v-for="link in partnerLinks"
              :key="link.label"
              :to="link.to"
              class="footer-link"
            >
              {{ link.label }}
            </NuxtLink>
          </div>
        </div>

        <div class="md:col-span-2">
          <p class="text-[14px] font-medium text-white">
            联系我们
          </p>
          <div class="mt-3 flex flex-col gap-2 text-[13px]">
            <a
              :href="SITE_PHONE_TEL"
              class="footer-link"
            >{{ SITE_PHONE }}</a>
            <span class="footer-link">微信扫码咨询</span>
            <span
              class="footer-qr-preview mt-1"
              tabindex="0"
              role="group"
              aria-label="微信咨询二维码，悬停或聚焦可放大"
            >
              <img
                :src="SITE_WECHAT_QR"
                alt="微信咨询二维码"
                width="88"
                height="88"
                class="size-[88px] rounded-[8px] bg-white p-1"
                loading="lazy"
              >
              <span
                class="footer-qr-popover"
                aria-hidden="true"
              >
                <img
                  :src="SITE_WECHAT_QR"
                  alt=""
                  width="176"
                  height="176"
                  class="footer-qr-large"
                  loading="lazy"
                >
              </span>
            </span>
            <span class="footer-link">周一至周日 9:00-21:00</span>
          </div>
        </div>
      </div>

      <div class="mt-9 flex flex-col gap-2 border-t border-white/10 pt-5 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
        <span>© {{ year }} 优进好课 · 课程与机构展示平台</span>
        <span>
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-white"
          >豫ICP备2023031714号-4</a>
          <!-- · 京公网安备 11010502001288号 -->
        </span>
      </div>
    </div>
  </footer>
</template>

<style>
.footer-qr-preview {
  position: relative;
  z-index: 1;
  display: block;
  width: fit-content;
  cursor: zoom-in;
}

.footer-qr-popover {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  z-index: 10;
  width: min(176px, calc(100vw - 48px));
  aspect-ratio: 1;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.2);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-4px) scale(0.96);
  transform-origin: bottom left;
  transition:
    opacity 0.16s ease,
    transform 0.16s ease,
    visibility 0.16s ease;
  pointer-events: none;
}

.footer-qr-large {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.footer-qr-preview:hover .footer-qr-popover,
.footer-qr-preview:focus-visible .footer-qr-popover {
  opacity: 1;
  visibility: visible;
  transform: translateY(0) scale(1);
}

.footer-qr-preview:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
  border-radius: 8px;
}

@media (min-width: 768px) {
  .footer-qr-popover {
    right: 0;
    left: auto;
    transform-origin: bottom right;
  }
}
</style>
