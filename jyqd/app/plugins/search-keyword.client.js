export default defineNuxtPlugin(() => {
  const { captureSearchKeyword } = useSearchKeyword()
  captureSearchKeyword()
})
