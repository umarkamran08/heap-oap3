/**
 * Pages of https://docs.copilotkit.ai/angular/openai-agents-python under test, one per assignment.json page and
 * in the same order, so the clip names match: OAP-angular-<NN>-<videoName>.
 * Demo routes are `<route>/demo` (frontend/src/app/app.routes.ts).
 * Statuses and findings: assignment.json / FINDINGS.md. ❌/⚠️ pages end with doc evidence and a
 * Notepad note (actions/oap.actions.ts).
 */
import { definePages } from '../core/types';
import { expectUiFor } from '../core/ui-log';

export const SKIP_RECORDING: Record<string, string> = {};

const PKG = { filePath: 'frontend/package.json', startLine: 20, endLine: 40 };
/** Installed versions (scripts/write-versions.mjs, written after the final install in each CI job). */
const VERSIONS = { filePath: 'frontend/VERSIONS.md', startLine: 6, endLine: 20 };
const RUNTIME = { filePath: 'frontend/server.ts', startLine: 1, endLine: 50 };
/** The docs site's persisted framework tab (localStorage), so the doc opens on Angular. */
const ANGULAR_TAB = { 'shell-docs.tab.frontend_framework': 'angular' };
const AGENT = { filePath: 'backend/agent_server.py', startLine: 1, endLine: 30 };
const COMMON = { filePath: 'backend/_common.py', startLine: 1, endLine: 70 };

export const PAGES = definePages([
  {
    id: 'quickstart', look: 'b', shape: 'doc', findingFlow: 'v2' /* run 2 2026-12-08, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-03)
    name: 'Quickstart (Angular)',
    videoName: 'Quickstart',
    docPath: '',
    route: 'quickstart',
    ideFile: 'frontend/src/app/features/quickstart/quickstart-chat.ts',
    startLine: 1,
    endLine: 15,
    extraTabs: [
      VERSIONS,
      PKG,
      { filePath: 'frontend/src/app/app.config.ts', startLine: 1, endLine: 50 },
      COMMON,
      { ...AGENT, startLine: 1, endLine: 50 },
      RUNTIME,
    ],
    prompt: 'Hey, are you connected? Tell me a quick fun fact about kites.',
    waitAfterPromptMs: 3000,
    // The page promises a chat that answers through the agent server.
    expectUi: [{ name: 'assistant-reply', selector: 'copilot-chat-assistant-message' }],
  },
  // Chat UI, threads, inspector, auth (2026-11-18): actions in oap.actions.ts.
  {
    id: 'prebuilt-components',
    name: 'Prebuilt Components',
    videoName: 'PrebuiltComponents',
    docPath: 'prebuilt-components',
    route: 'prebuilt-components',
    ideFile: 'frontend/src/app/features/chat-ui/support-chat.component.ts',
    startLine: 1,
    endLine: 33,
    extraTabs: [{ filePath: 'frontend/src/app/features/chat-ui/popup-sidebar.component.ts', startLine: 1, endLine: 35 }],
    prompt: 'Hi! Give me one quick tip for writing good bug reports.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'multimodal-attachments',
    name: 'Multimodal Attachments',
    videoName: 'MultimodalAttachments',
    docPath: 'multimodal-attachments',
    route: 'multimodal-attachments',
    ideFile: 'frontend/src/app/features/attachments/media-chat.component.ts',
    startLine: 1,
    endLine: 29,
    prompt: 'What is the title of this chart, and which quarter has the highest value?',
    // Image turns through the pool's OpenAI fallback took ~60 s in CI (review 2026-11-18).
    timeouts: { replyStartMs: 120_000, replyStreamMs: 90_000 },
    waitAfterPromptMs: 3000,
  },
  {
    id: 'voice',
    name: 'Voice',
    videoName: 'Voice',
    docPath: 'voice',
    route: 'voice',
    ideFile: 'frontend/src/app/features/media/voice-chat.component.ts',
    startLine: 1,
    endLine: 39,
    // Spoken through the mic, not typed: the wav is the take's fake microphone (runVoicePageAction).
    prompt: 'What is the weather in Tokyo?',
    fakeMicWav: '../frontend/public/voice-sample.wav',
    timeouts: { replyStartMs: 120_000, replyStreamMs: 90_000 },
    waitAfterPromptMs: 3000,
  },
  {
    id: 'clf-css',
    name: 'CSS Customization',
    videoName: 'ClfCss',
    docPath: 'custom-look-and-feel/css',
    route: 'clf-css',
    ideFile: 'frontend/src/app/features/chat-ui/css-demo.component.ts',
    startLine: 1,
    endLine: 18,
    extraTabs: [{ filePath: 'frontend/src/styles.css', startLine: 288, endLine: 302 }],
    prompt: 'Hi! Give me one quick tip for naming variables.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'clf-slots',
    name: 'Slots',
    videoName: 'ClfSlots',
    docPath: 'custom-look-and-feel/slots',
    route: 'clf-slots',
    ideFile: 'frontend/src/app/features/chat-ui/custom-assistant-message.component.ts',
    startLine: 1,
    endLine: 29,
    extraTabs: [{ filePath: 'frontend/src/app/features/chat-ui/custom-message-chat.component.ts', startLine: 1, endLine: 29 }],
    prompt: 'Hi! Tell me a one-line fun fact about owls.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'clf-headless-ui',
    name: 'Headless UI',
    videoName: 'ClfHeadlessUi',
    docPath: 'custom-look-and-feel/headless-ui',
    route: 'clf-headless-ui',
    ideFile: 'frontend-headless/src/app/features/headless/headless-chat.component.ts', // HARNESS: isolated app (kept since #14; compiles on @copilotkit/angular 0.7.0)
    startLine: 1,
    endLine: 45,
    prompt: 'Hi! Tell me a one-line fun fact about the moon.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'threads-drawer',
    name: 'Threads Drawer',
    videoName: 'ThreadsDrawer',
    docPath: 'prebuilt-components/copilot-threads-drawer',
    route: 'threads-drawer',
    ideFile: 'frontend/src/app/features/threads/conversations.component.ts',
    startLine: 1,
    endLine: 25,
    extraTabs: [{ filePath: 'frontend/src/app/features/threads/threads-drawer-demo.component.ts', startLine: 1, endLine: 20, addedText: "    inject(CopilotKit).updateRuntime({ runtimeUrl: 'http://localhost:8290/threads/api/copilotkit' });" }],
    prompt: 'Hi! Give me a one-line tip for staying focused.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'headless-threads',
    name: 'Headless Threads',
    videoName: 'HeadlessThreads',
    docPath: 'headless-threads',
    route: 'headless-threads',
    ideFile: 'frontend/src/app/features/threads/thread-list.component.ts',
    startLine: 1,
    endLine: 48,
    ideAddedText: ['readonly threadSelected = output<string>();', 'this.threadSelected.emit(threadId);'],
    extraTabs: [{ filePath: 'frontend/src/app/features/headless-threads/headless-threads-demo.component.ts', startLine: 1, endLine: 32, addedText: ['(threadSelected)="selectedThreadId.set($event)"', 'readonly selectedThreadId = signal<string | undefined>(undefined);'] }],
    prompt: 'Tell me one short fact about otters.',
    waitAfterPromptMs: 3000,
  },
  // Frontend Tools + Generative UI (2026-11-18).
  {
    id: 'frontend-tools',
    name: 'Frontend Tools',
    videoName: 'FrontendTools',
    docPath: 'frontend-tools',
    route: 'frontend-tools',
    ideFile: 'frontend/src/app/features/tools/tool-feature-model.ts',
    startLine: 53,
    endLine: 71,
    extraTabs: [
      { filePath: 'frontend/src/app/features/tools/frontend-tools-chat.component.ts', startLine: 1, endLine: 36 },
    ],
    prompt: 'Change the background to a sunset gradient please.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'gen-ui-tool-based',
    name: 'Components as Tools',
    videoName: 'GenUiToolBased',
    docPath: 'generative-ui/tool-based',
    route: 'gen-ui-tool-based',
    ideFile: 'frontend/src/app/features/gen-ui-tool-based/incident-card.component.ts',
    startLine: 1,
    endLine: 30,
    extraTabs: [
      { filePath: 'frontend/src/app/features/gen-ui-tool-based/tool-based-chat.component.ts', startLine: 1, endLine: 32 },
    ],
    prompt: 'Show me incident INC-4711 please, it is a sev1.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'gen-ui-tool-rendering', look: 'b', shape: 'doc', findingFlow: 'v2' /* run 3 2026-12-08, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-21)
    name: 'Tool Call Rendering',
    videoName: 'GenUiToolRendering',
    docPath: 'generative-ui/tool-rendering',
    route: 'gen-ui-tool-rendering',
    ideFile: 'frontend/src/app/features/gen-ui-tool-rendering/tool-rendering-chat.component.ts',
    startLine: 1,
    endLine: 38,
    prompt: 'What is the weather in Paris right now?',
    waitAfterPromptMs: 3000,
    // The page promises a weather card with the city and the tool result.
    expectUi: expectUiFor('tool-card', { name: 'weather-card', selector: 'app-weather-card article' }),
  },
  {
    id: 'a2ui', look: 'b', shape: 'doc', findingFlow: 'v2' /* run 3 2026-12-08, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-21)
    name: 'A2UI',
    videoName: 'A2ui',
    docPath: 'generative-ui/a2ui',
    route: 'a2ui',
    ideFile: 'frontend/doc-verbatim/a2ui/app.config.ts',
    startLine: 1,
    endLine: 7,
    prompt: 'Show me a flight from SFO to JFK on United for $320 using one of your catalog components.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'mcp-apps', look: 'b', shape: 'doc', findingFlow: 'v2' /* run 2 2026-12-08, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-03)
    name: 'MCP Apps',
    videoName: 'McpApps',
    docPath: 'generative-ui/mcp-apps',
    route: 'mcp-apps',
    ideFile: 'frontend/src/app/features/mcp-apps/app.config.ts',
    startLine: 1,
    endLine: 14,
    extraTabs: [RUNTIME],
    prompt: 'Open an interactive app from your MCP server for me.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'open-generative-ui', look: 'b', shape: 'doc', findingFlow: 'v2' /* owner rollout 2026-12-07, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-21)
    name: 'Open Generative UI',
    videoName: 'OpenGenerativeUi',
    docPath: 'generative-ui/open-generative-ui',
    route: 'open-generative-ui',
    ideFile: 'frontend/src/app/features/open-generative-ui/app.config.ts',
    startLine: 27,
    endLine: 32,
    prompt: 'Generate a small interactive UI right here in the chat: three buttons All, Open and Closed. Clicking one should set the dashboard filter.',
    waitAfterPromptMs: 3000,
  },
  // PAGE GROUPS: one entry per assignment.json page, in the same order (added per group).
  // --- group: shared-state, agent-readonly, human-in-the-loop, use-interrupt, headless-interrupts, webmcp,
  //     multi-agent-subagents (keep after open-generative-ui, before auth) ---
  {
    id: 'shared-state', look: 'b', shape: 'doc', findingFlow: 'v2' /* owner rollout 2026-12-07, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-21)
    name: 'Shared State',
    videoName: 'SharedState',
    docPath: 'shared-state',
    route: 'shared-state',
    ideFile: 'frontend/src/app/features/shared-state/workspace.component.ts',
    startLine: 41,
    endLine: 45,
    prompt: 'What is the priority set to right now?',
  },
  {
    id: 'agent-readonly',
    name: 'Agent Read-Only Context',
    videoName: 'AgentReadonly',
    docPath: 'shared-state/agent-readonly',
    route: 'agent-readonly',
    ideFile: 'frontend/src/app/features/shared-state/account-context.component.ts',
    startLine: 1,
    endLine: 34,
    extraTabs: [{ filePath: 'frontend/src/app/features/shared-state/selection-context.component.ts', startLine: 1, endLine: 24 }],
    prompt: 'What is my name and timezone, and which record is selected?',
  },
  {
    id: 'human-in-the-loop',
    name: 'HITL Overview',
    videoName: 'HitlOverview',
    docPath: 'human-in-the-loop',
    route: 'human-in-the-loop',
    ideFile: 'frontend/src/app/features/hitl/approval-card.component.ts',
    startLine: 1,
    endLine: 43,
    extraTabs: [{ filePath: 'frontend/src/app/features/hitl/approval-tools.service.ts', startLine: 1, endLine: 32 }],
    prompt: 'Use the requestApproval tool to ask me before deleting the staging database. Then quote exactly the JSON result the tool returned.',
  },
  {
    id: 'use-interrupt', look: 'b', shape: 'doc', findingFlow: 'v2' /* run 2 2026-12-08, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-03)
    name: 'Pausing the Agent for Input',
    videoName: 'UseInterrupt',
    docPath: 'human-in-the-loop/useInterrupt',
    route: 'use-interrupt',
    ideFile: 'frontend/src/app/features/hitl/interrupt-panel.component.ts',
    startLine: 1,
    endLine: 90,
    extraTabs: [AGENT],
    prompt: 'Please ship the v2 release.',
  },
  {
    id: 'headless-interrupts', look: 'b', shape: 'doc', findingFlow: 'v2' /* run 2 2026-12-08, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-03)
    name: 'Headless Interrupts',
    videoName: 'HeadlessInterrupts',
    docPath: 'human-in-the-loop/headless',
    route: 'headless-interrupts',
    ideFile: 'frontend/src/app/features/hitl/ticket-approval.component.ts',
    startLine: 1,
    endLine: 34,
    extraTabs: [
      { ...RUNTIME, startLine: 15, endLine: 45, addedText: '    ticketing: new HttpAgent({ url: agentUrl }),' },
    ],
    prompt: 'Please ship ticket TCK-42 to production.',
  },
  {
    id: 'webmcp',
    name: 'WebMCP',
    videoName: 'WebMcp',
    docPath: 'webmcp',
    route: 'webmcp',
    ideFile: 'frontend/src/app/features/webmcp/order-search.component.ts',
    startLine: 1,
    endLine: 32,
    prompt: 'Search my orders that have shipped.',
  },
  {
    id: 'multi-agent-subagents', look: 'b', shape: 'doc', findingFlow: 'v2' /* run 2 2026-12-08, AUTORECORDER §2c */, // AUTORECORDER §2b A (owner 2026-12-03)
    name: 'Sub-Agents',
    videoName: 'SubAgents',
    docPath: 'multi-agent/subagents',
    route: 'multi-agent-subagents',
    ideFile: 'backend/demo_agents/subagents.py',
    startLine: 1,
    endLine: 60,
    extraTabs: [
      { filePath: 'frontend/doc-verbatim/multi-agent-subagents/agent-state-feature.component.ts', startLine: 1, endLine: 17 },
      { filePath: 'frontend/src/app/features/subagents/subagents-chat.component.ts', startLine: 1, endLine: 38, addedText: '  protected readonly delegations = computed( // HARNESS: the delegation log the page never shows (readDelegations is undefined)' },
      { filePath: 'backend/demo_agents/_common.py', startLine: 1, endLine: 10, addedText: 'MODEL = "gpt-4.1-mini"  # HARNESS: the doc never says which model MODEL is' },
    ],
    prompt: 'Write a short blog post about solar panels: research it, draft it, then critique it.',
  },
  // --- end group ---
  // Auth + Inspector (2026-11-18): the last two assignment pages.
  {
    id: 'auth',
    name: 'Authentication',
    videoName: 'Auth',
    docPath: 'auth',
    route: 'auth',
    ideFile: 'frontend/src/app/features/auth/auth-chat.component.ts',
    startLine: 1,
    endLine: 50,
    extraTabs: [{ filePath: 'frontend/auth-runtime.ts', startLine: 1, endLine: 39 }, { filePath: 'frontend/doc-verbatim/auth/app.config.ts', startLine: 1, endLine: 14 }],
    prompt: 'Hi! Are you there? Reply in one short sentence.',
    waitAfterPromptMs: 3000,
  },
  {
    id: 'inspector',
    name: 'Inspector',
    videoName: 'Inspector',
    docPath: 'inspector',
    route: 'inspector',
    ideFile: 'frontend/src/app/features/inspector/inspector-chat.component.ts',
    startLine: 1,
    endLine: 32,
    extraTabs: [{ filePath: 'frontend/src/styles.css', startLine: 375, endLine: 385 }],
    prompt: 'Hi! Tell me a one-line fun fact about bees.',
    waitAfterPromptMs: 3000,
  },
]);
