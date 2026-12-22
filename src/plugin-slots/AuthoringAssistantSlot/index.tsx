import { PluginSlot } from '@openedx/frontend-plugin-framework';
import AuthoringAssistantButton from '@src/authoring-assistant/AuthoringAssistantButton';

const AuthoringAssistantSlot = () => (
  <PluginSlot id="org.openedx.frontend.authoring.authoring_assistant.v1">
    <AuthoringAssistantButton />
  </PluginSlot>
);

export default AuthoringAssistantSlot;
