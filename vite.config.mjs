import { defineConfig } from 'vite'

// Reuse Three's geometry and WebGL bundles across edits to the world.
export default defineConfig({
  build:{
    rolldownOptions:{
      output:{
        codeSplitting:{
          groups:[
            {name:'three-core',test:/\/three\/build\/three\.core\.js$/,priority:2},
            {name:'three-webgl',test:/\/three\/build\/three\.module\.js$/,priority:1},
          ],
        },
      },
    },
  },
})
