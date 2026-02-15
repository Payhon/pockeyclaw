export type CommandRiskLevel = "low" | "medium" | "high";
export type CommandStatus =
  | "queued"
  | "approval_required"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

export type WsEventName =
  | "agent.status.changed"
  | "chat.message.created"
  | "command.approval.required"
  | "command.progress"
  | "command.result"
  | "command.failed"
  | "task.report";

export interface CommandEnvelope {
  id: string;
  deviceId: string;
  riskLevel: CommandRiskLevel;
  status: CommandStatus;
  content: string;
  createdAt: string;
}
