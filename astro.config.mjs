// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import rehypeMermaid from 'rehype-mermaid';

export default defineConfig({
  site: 'https://sarhatabaot.net',
  integrations: [mdx()],
  markdown: {
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid', 'math'],
    },
    processor: unified({
      rehypePlugins: [[rehypeMermaid, {
        strategy: 'inline-svg',
        colorScheme: 'light',
        mermaidConfig: {
          theme: 'neutral',
          fontFamily: 'Arial, sans-serif',
          flowchart: {
            htmlLabels: false,
          },
        },
      }]],
    }),
  },
});
