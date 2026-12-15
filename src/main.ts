import { createVaporApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import 'normalize.css'
import 'uno.css'

const app = createVaporApp(App)
app.use(createPinia())
app.mount('#app')
