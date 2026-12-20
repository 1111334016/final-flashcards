import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base 必須和 GitHub repository 名稱一致
export default defineConfig({
  base: '/final-flashcards/',
  plugins: [react()],
})
