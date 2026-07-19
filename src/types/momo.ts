export type MomoConversationMessage = {
  role: "assistant" | "user";
  text: string;
};

export type MomoChatRequest = {
  message: string;
  history: MomoConversationMessage[];
  currentPath: string;
};

export type MomoChatResponse = {
  message: string;
  suggestedRoute?: string | null;
  suggestedRouteLabel?: string | null;
  suggestedPrompts: string[];
  isSmartResponse: boolean;
  generatedAt: string;
};
