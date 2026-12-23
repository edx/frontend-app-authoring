import { useIntl } from '@edx/frontend-platform/i18n';
import { Icon, IconButtonWithTooltip } from '@openedx/paragon';
import { useParams } from 'react-router-dom';

import { useWaffleFlags } from '@src/data/apiHooks';
import messages from './messages';
import XpertIcon from './XpertIcon';

/** Floating button, at the bottom right of the page, for the Authoring Assistant chatbot. */
const AuthoringAssistantButton = () => {
  const intl = useIntl();
  // There is no courseId outside of a course (e.g. Studio home, libraries), so the Studio-wide flag is used there.
  const { courseId } = useParams();
  const { enableAuthoringAssistantChatbot } = useWaffleFlags(courseId);

  if (!enableAuthoringAssistantChatbot) {
    return null;
  }

  return (
    <IconButtonWithTooltip
      className="authoring-assistant-button fixed-bottom ml-auto mr-4 mb-4 shadow-lg"
      alt={intl.formatMessage(messages.buttonLabel)}
      tooltipContent={intl.formatMessage(messages.buttonTooltip)}
      src={XpertIcon}
      iconAs={Icon}
      isActive
    />
  );
};

export default AuthoringAssistantButton;
