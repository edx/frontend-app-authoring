import { useRef } from 'react';
import { useIntl } from '@edx/frontend-platform/i18n';
import {
  Fade, Icon, IconButton, OverlayTrigger, Tooltip, useToggle,
} from '@openedx/paragon';
import { useParams } from 'react-router-dom';

import { useWaffleFlags } from '@src/data/apiHooks';
import AuthoringAssistantChat from './AuthoringAssistantChat';
import { useChat } from './data/apiHooks';
import messages from './messages';
import XpertIcon from './XpertIcon';

/** Floating button, at the bottom right of the page, that opens the Authoring Assistant chatbot. */
const AuthoringAssistantButton = () => {
  const intl = useIntl();
  // There is no courseId outside of a course (e.g. Studio home, libraries), so the Studio-wide flag is used there.
  const { courseId } = useParams();
  const { enableAuthoringAssistantChatbot } = useWaffleFlags(courseId);
  const chat = useChat();
  const [isOpen, open, close] = useToggle(false);
  const wasOpened = useRef(false);

  if (!enableAuthoringAssistantChatbot) {
    return null;
  }

  return (
    <>
      {!isOpen && (
        // Not IconButtonWithTooltip: its tooltip scrolls with the page, away from this fixed button.
        <OverlayTrigger
          placement="top"
          popperConfig={{ strategy: 'fixed' }}
          overlay={(
            <Tooltip id="authoring-assistant-tooltip">
              {intl.formatMessage(messages.buttonTooltip)}
            </Tooltip>
          )}
        >
          <IconButton
            className="authoring-assistant-button fixed-bottom ml-auto mr-4 mb-4 shadow-lg"
            alt={intl.formatMessage(messages.buttonLabel)}
            src={XpertIcon}
            iconAs={Icon}
            isActive
            // Moves the focus back to the button when the chat is closed.
            autoFocus={wasOpened.current}
            onClick={() => {
              wasOpened.current = true;
              open();
            }}
          />
        </OverlayTrigger>
      )}
      {/* After the button, so that the chat covers it while it slides out. */}
      <Fade
        in={isOpen}
        mountOnEnter
        unmountOnExit
        // Not autoFocus: it does nothing when the chat is opened again while it still slides out.
        onEnter={(panel) => panel.querySelector('input')!.focus()}
      >
        <AuthoringAssistantChat chat={chat} courseId={courseId} onClose={close} />
      </Fade>
    </>
  );
};

export default AuthoringAssistantButton;
