function norm(p) {
  return p.replace(/\\/g, '/');
}

function checkImport(ruleId, check) {
  return {
    meta: { type: 'problem', schema: [] },
    create(context) {
      const file = norm(context.filename);
      const inspect = (node, source) => {
        if (!source) return;
        const msg = check(file, source);
        if (msg) context.report({ node, message: `${ruleId}: ${msg}` });
      };
      return {
        ImportDeclaration(node) {
          inspect(node, node.source.value);
        },
        CallExpression(node) {
          if (node.callee.type === 'Import' && node.arguments[0]?.type === 'Literal') {
            inspect(node, String(node.arguments[0].value));
          }
        },
      };
    },
  };
}

function featureName(file) {
  const m = file.match(/\/client\/src\/features\/([^/]+)\//);
  return m ? m[1] : null;
}

export default {
  rules: {
    'thin-page-boundary': checkImport('thin-page-boundary', (file, src) => {
      if (!file.includes('/client/src/pages/')) return null;
      if (src.includes('socket.io')) return 'Pages cannot import socket.io directly.';
      if (src.includes('/game/') && !src.endsWith('/CanvasStage') && !src.endsWith('/CanvasStage.tsx')) {
        return 'Pages may only import CanvasStage from game/.';
      }
      return null;
    }),
    'no-socket-in-renderer-or-ui': checkImport('no-socket-in-renderer-or-ui', (file, src) => {
      const restricted = ['/client/src/game/', '/client/src/components/', '/client/src/features/', '/client/src/pages/'];
      if (restricted.some((dir) => file.includes(dir)) && src.includes('socket.io')) {
        return 'Only client/src/services/socket/ may import socket.io-client.';
      }
      return null;
    }),
    'no-cross-feature-imports': checkImport('no-cross-feature-imports', (file, src) => {
      const current = featureName(file);
      if (!current) return null;
      const target = src.match(/features\/([^/]+)/)?.[1];
      if (target && target !== current) return `Cross-feature import (${current} -> ${target}) is forbidden.`;
      return null;
    }),
    'no-server-import-in-client': checkImport('no-server-import-in-client', (file, src) => {
      if (file.includes('/client/') && (src.includes('@tokka/server') || src.includes('/server/'))) {
        return 'Client code cannot import from server.';
      }
      return null;
    }),
    'no-client-import-in-server': checkImport('no-client-import-in-server', (file, src) => {
      if (file.includes('/server/') && (src.includes('@tokka/client') || src.includes('/client/'))) {
        return 'Server code cannot import from client.';
      }
      return null;
    }),
  },
};
