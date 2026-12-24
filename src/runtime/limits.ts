export const limits = Object.freeze({
  compositionDepth: 3,
  agentInvocations: 8,
  modelRequests: 4,
  concurrentRemoteCalls: 2,
  workflowTimeoutMs: 30000,
  modelTimeoutMs: 12000,
  approvalTtlMs: 90000,
  inputLength: 1000,
  maxQuotes: 5,
  uncertainWriteRetries: 0,
});
