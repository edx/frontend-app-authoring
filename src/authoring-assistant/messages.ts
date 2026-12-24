import { defineMessages } from '@edx/frontend-platform/i18n';

const messages = defineMessages({
  buttonLabel: {
    id: 'course-authoring.authoring-assistant.button.label',
    defaultMessage: 'Chat with Xpert',
    description: 'Accessible label of the floating button for the Authoring Assistant chatbot. Xpert is a product name.',
  },
  buttonTooltip: {
    id: 'course-authoring.authoring-assistant.button.tooltip',
    defaultMessage: 'Ask Xpert',
    description: 'Tooltip of the floating button for the Authoring Assistant chatbot. Xpert is a product name.',
  },
  chatTitle: {
    id: 'course-authoring.authoring-assistant.chat.title',
    defaultMessage: 'Xpert',
    description: 'Title of the panel to chat with the Authoring Assistant. Xpert is a product name.',
  },
  chatClose: {
    id: 'course-authoring.authoring-assistant.chat.close',
    defaultMessage: 'Close',
    description: 'Accessible label of the button that closes the chat with the Authoring Assistant.',
  },
  chatIntro: {
    id: 'course-authoring.authoring-assistant.chat.intro',
    defaultMessage: 'Hi! Ask me anything about using Studio and I will walk you through the steps. My answers are AI generated, so mistakes are possible.',
    description: 'First message of the Authoring Assistant in every chat.',
  },
  chatInput: {
    id: 'course-authoring.authoring-assistant.chat.input',
    defaultMessage: 'Ask how to do anything in Studio',
    description: 'Label of the field for a question to the Authoring Assistant.',
  },
  chatSend: {
    id: 'course-authoring.authoring-assistant.chat.send',
    defaultMessage: 'Send',
    description: 'Accessible label of the button that sends a question to the Authoring Assistant.',
  },
  chatWaiting: {
    id: 'course-authoring.authoring-assistant.chat.waiting',
    defaultMessage: 'Xpert is thinking…',
    description: 'Text in the chat while the Authoring Assistant prepares an answer. Xpert is a product name.',
  },
  chatUnanswered: {
    id: 'course-authoring.authoring-assistant.chat.unanswered',
    defaultMessage: 'Xpert did not answer your last question.',
    description: 'Error in the chat, next to a "Try again" button. Xpert is a product name.',
  },
  chatTryAgain: {
    id: 'course-authoring.authoring-assistant.chat.try-again',
    defaultMessage: 'Try again',
    description: 'Label of the button that asks the last question again when the Authoring Assistant did not answer it.',
  },
});

export default messages;
