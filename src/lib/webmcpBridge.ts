import type { LifecyclePhase, WebMcpToolDefinition } from './m2mShared';
import { browserM2m, isLocalDevServer } from './staticM2mAdapter';

interface NativeModelContext {
  provideContext?: (ctx: {
    tools: Array<{
      name: string;
      description: string;
      inputSchema: Record<string, unknown>;
      execute: (args: Record<string, unknown>) => Promise<unknown>;
    }>;
  }) => void;
  registerTool?: (tool: {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    execute: (args: Record<string, unknown>) => Promise<unknown>;
  }) => void;
  clearContext?: () => void;
}

declare global {
  interface Navigator {
    modelContext?: NativeModelContext;
  }
  interface Window {
    __VEKLOM_WEBMCP__?: {
      spec: string;
      activePhase: LifecyclePhase;
      registeredTools: WebMcpToolDefinition[];
      invoke: (name: string, args?: Record<string, unknown>) => Promise<unknown>;
    };
  }
}

export interface WebMcpRegistrationReport {
  nativeNavigatorModelContext: boolean;
  activePhase: LifecyclePhase;
  exposedToolNames: string[];
}

/**
 * Dynamically synchronizes the browser's W3C WebMCP surface (`navigator.modelContext`)
 * so ONLY the tools authorized for the active lifecycle phase are exposed—never ambient tools.
 */
export function syncBrowserWebMcpContext(
  activePhase: LifecyclePhase,
  grantedTools: WebMcpToolDefinition[],
  onServerSynced?: () => void
): WebMcpRegistrationReport {
  const invokeViaServer = async (name: string, args: Record<string, unknown> = {}) => {
    if (!isLocalDevServer()) {
      const data = await browserM2m.invokeTool(name, args);
      if (onServerSynced) onServerSynced();
      return data;
    }
    const res = await fetch('/api/webmcp/invoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, arguments: args }),
    });
    const data = await res.json();
    if (onServerSynced) onServerSynced();
    return data;
  };

  const nativeSupported =
    typeof navigator !== 'undefined' && typeof navigator.modelContext !== 'undefined';

  if (nativeSupported && navigator.modelContext) {
    const contextTools = grantedTools.map((t) => ({
      name: t.name,
      description: `${t.description} [Phase: ${activePhase} · Biscuit: ${t.biscuitScope}]`,
      inputSchema: t.inputSchema as unknown as Record<string, unknown>,
      execute: (args: Record<string, unknown>) => invokeViaServer(t.name, args),
    }));

    try {
      if (typeof navigator.modelContext.provideContext === 'function') {
        navigator.modelContext.provideContext({ tools: contextTools });
      } else {
        navigator.modelContext.clearContext?.();
        for (const tool of contextTools) {
          navigator.modelContext.registerTool?.(tool);
        }
      }
    } catch {
      // Gracefully fall back to window.__VEKLOM_WEBMCP__ if browser preview flags differ
    }
  }

  if (typeof window !== 'undefined') {
    window.__VEKLOM_WEBMCP__ = {
      spec: 'W3C WebMCP JIT Least-Privilege Bridge (Veklom Sovereign)',
      activePhase,
      registeredTools: grantedTools,
      invoke: invokeViaServer,
    };
  }

  return {
    nativeNavigatorModelContext: nativeSupported,
    activePhase,
    exposedToolNames: grantedTools.map((t) => t.name),
  };
}
