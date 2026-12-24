import {
  useEffect, useRef, useState, type FormEvent, type ReactNode,
} from 'react';
import { useIntl } from '@edx/frontend-platform/i18n';
import {
  Alert, Button, Form, Hyperlink, Icon, IconButton,
} from '@openedx/paragon';
import { Close, Info, Send } from '@openedx/paragon/icons';
import classNames from 'classnames';
import ReactMarkdown from 'react-markdown';

import { safeGuidelineUrl } from '@src/optimizer-page/extended/components/FindingRow';
import { MAX_MESSAGE_LENGTH, type ChatMessage } from './data/api';
import type { useChat } from './data/apiHooks';
import messages from './messages';
import './AuthoringAssistantChat.scss';

interface AnswerLinkProps {
  href?: string;
  children?: ReactNode;
}

/** The answers come from an AI model, so a link is only a link when it goes to a web address. */
const AnswerLink = ({ href, children }: AnswerLinkProps) => {
  const url = safeGuidelineUrl(href ?? null);
  return url ? <Hyperlink destination={url} target="_blank">{children}</Hyperlink> : <span>{children}</span>;
};

const Message = ({ message: { role, content } }: { message: ChatMessage }) => (
  role === 'user' ? (
    <div className="align-self-end bg-primary-500 text-white rounded-lg small text-break ml-5 mb-3 px-3 py-2">
      {content}
    </div>
  ) : (
    <div className="authoring-assistant-chat__message align-self-start bg-light-300 rounded-lg small text-break mr-5 mb-3 px-3 py-2">
      {/* Images are left out: the address of an image can carry text of the conversation to another website. */}
      <ReactMarkdown components={{ a: AnswerLink }} disallowedElements={['img']}>{content}</ReactMarkdown>
    </div>
  )
);

interface AuthoringAssistantChatProps {
  chat: ReturnType<typeof useChat>;
  /** Not set on pages outside of a course. */
  courseId?: string;
  /** Set by the Fade component, for the animation. */
  className?: string;
  onClose: () => void;
}

/** Panel at the right side of the page to chat with the Authoring Assistant. */
const AuthoringAssistantChat = ({
  chat, courseId, className, onClose,
}: AuthoringAssistantChatProps) => {
  const intl = useIntl();
  const [question, setQuestion] = useState('');
  const canSend = !!question.trim() && !chat.isWaiting;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSend) {
      chat.ask({ question, courseId });
      setQuestion('');
    }
  };

  // Keep the newest message in view.
  const conversationRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    conversationRef.current!.scrollTop = conversationRef.current!.scrollHeight;
  }, [chat.messages.length, chat.isUnanswered]);

  return (
    <section
      className={classNames(
        'authoring-assistant-chat fixed-top vh-100 w-100 ml-auto d-flex flex-column bg-white shadow-lg',
        className,
      )}
      aria-label={intl.formatMessage(messages.chatTitle)}
    >
      <div className="d-flex align-items-center justify-content-between bg-primary-500 px-3 py-2">
        <h2 className="h4 text-white mb-0">{intl.formatMessage(messages.chatTitle)}</h2>
        <IconButton
          alt={intl.formatMessage(messages.chatClose)}
          src={Close}
          iconAs={Icon}
          invertColors
          onClick={onClose}
        />
      </div>
      <div
        ref={conversationRef}
        className="flex-grow-1 d-flex flex-column overflow-auto p-3"
        role="log"
        data-hj-suppress
      >
        <Message message={{ role: 'assistant', content: intl.formatMessage(messages.chatIntro) }} />
        {chat.messages.map((message, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <Message key={index} message={message} />
        ))}
        {chat.isWaiting && <p className="small text-gray-700">{intl.formatMessage(messages.chatWaiting)}</p>}
        {chat.isUnanswered && (
          <Alert
            variant="danger"
            icon={Info}
            actions={[
              <Button size="sm" onClick={() => chat.ask({ courseId })}>
                {intl.formatMessage(messages.chatTryAgain)}
              </Button>,
            ]}
          >
            {intl.formatMessage(messages.chatUnanswered)}
          </Alert>
        )}
      </div>
      <Form className="border-top p-3" onSubmit={handleSubmit}>
        <Form.Group className="m-0" controlId="authoring-assistant-question">
          <Form.Control
            autoComplete="off"
            data-hj-suppress
            floatingLabel={intl.formatMessage(messages.chatInput)}
            maxLength={MAX_MESSAGE_LENGTH}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            trailingElement={(
              <Button
                type="submit"
                variant="tertiary"
                size="inline"
                aria-label={intl.formatMessage(messages.chatSend)}
                disabled={!canSend}
              >
                <Icon src={Send} />
              </Button>
            )}
          />
        </Form.Group>
      </Form>
    </section>
  );
};

export default AuthoringAssistantChat;
