import { getConfig } from '@edx/frontend-platform';
import { getAuthenticatedHttpClient } from '@edx/frontend-platform/auth';

/** The course is optional, because the chatbot is also shown outside of a course, e.g. on Studio home. */
export const getChatApiUrl = (courseId?: string) => `${getConfig().STUDIO_BASE_URL}/api/contentstore/v1/authoring_assistant_chat${courseId ? `/${courseId}` : ''}`;

/** The API refuses longer messages. */
export const MAX_MESSAGE_LENGTH = 20_000;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  courseId?: string;
  conversationId: string;
  /** The whole conversation. The last message is the new question. */
  messages: ChatMessage[];
}

/** Get the answer of the chatbot to the last message of a conversation. */
export async function getChatAnswer({ courseId, conversationId, messages }: ChatRequest): Promise<ChatMessage> {
  const { data } = await getAuthenticatedHttpClient().post(getChatApiUrl(courseId), {
    conversation_id: conversationId,
    messages,
  });
  return data;
}
