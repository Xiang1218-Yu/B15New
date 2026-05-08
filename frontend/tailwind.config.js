/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // Tailwind v4 的主题配置主要在 CSS 中使用 @theme 定义
  // 这里只保留 content 配置用于扫描文件
}
