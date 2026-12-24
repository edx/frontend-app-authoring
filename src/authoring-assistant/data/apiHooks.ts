import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { v4 as uuid } from 'uuid';

import { getChatAnswer, type ChatMessage } from './api';

/** One conversation with the chatbot. */
export const useChat = () => {
  const [conversationId] = useState(() => uuid());
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const { mutate, isPending: isWaiting } = useMutation({
    mutationFn: getChatAnswer,
    onSuccess: (answer) => setMessages((currentMessages) => [...currentMessages, answer]),
  });

  /** Ask a question. Without a question, it asks the last one again. */
  const ask = ({ question, courseId }: { question?: string; courseId?: string }) => {
    const newMessages: ChatMessage[] = question ? [...messages, { role: 'user', content: question }] : messages;
    setMessages(newMessages);
    mutate({ courseId, conversationId, messages: newMessages });
  };

  return {
    messages,
    isWaiting,
    /** True when there is no answer to the last question, e.g. because the chatbot is not available. */
    isUnanswered: !isWaiting && messages.at(-1)?.role === 'user',
    ask,
  };
};
