import { copyFileSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'

const srcRoot = 'C:/Users/swara/Projects/react-vite-app/src'
const destRoot = 'C:/Users/swara/Desktop/zivra/src'

const files = [
  'pages/ShopperDashboard.jsx',
  'pages/TenantDashboard.jsx',
  'pages/AdminDashboard.jsx',
]

for (const file of files) {
  const dest = join(destRoot, file)
  mkdirSync(dirname(dest), { recursive: true })
  copyFileSync(join(srcRoot, file), dest)
  console.log('copied', file)
}
