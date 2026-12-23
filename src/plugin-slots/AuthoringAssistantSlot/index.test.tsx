import { getApiWaffleFlagsUrl } from '@src/data/api';
import { initializeMocks, render, screen } from '@src/testUtils';
import AuthoringAssistantSlot from '.';

describe('<AuthoringAssistantSlot />', () => {
  it('has the Authoring Assistant button by default', async () => {
    const { axiosMock } = initializeMocks();
    axiosMock.onGet(getApiWaffleFlagsUrl()).reply(200, { enable_authoring_assistant_chatbot: true });
    render(<AuthoringAssistantSlot />);
    expect(await screen.findByRole('button', { name: 'Chat with Xpert' })).toBeInTheDocument();
  });
});
