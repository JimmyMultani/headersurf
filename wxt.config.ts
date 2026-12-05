import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  manifestVersion: 3,
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: ({ browser }) => ({
    name: 'HeaderSurf',
    description: 'Modify HTTP request and response headers for local development.',
    permissions: ['declarativeNetRequest', 'storage', 'contextMenus'],
    host_permissions: ['<all_urls>'],
    action: {
      default_title: 'HeaderSurf',
    },
    commands: {
      _execute_action: {
        suggested_key: { default: 'Ctrl+Shift+H' },
      },
      'toggle-pause': {
        description: 'Pause or resume all header modifications',
        suggested_key: { default: 'Alt+Shift+P' },
      },
    },
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'headersurf@local',
          strict_min_version: '128.0',
          data_collection_permissions: { required: ['none'] },
        },
      },
    }),
  }),
});
