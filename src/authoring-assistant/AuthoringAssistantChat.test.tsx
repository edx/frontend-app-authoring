import userEvent from '@testing-library/user-event';

import { getApiWaffleFlagsUrl } from '@src/data/api';
import {
  fireEvent, initializeMocks, render, screen, waitFor,
} from '@src/testUtils';
import AuthoringAssistantButton from './AuthoringAssistantButton';
import { getChatApiUrl } from './data/api';

const courseId = 'course-v1:edX+TestX+Test_Course';
const question = 'How do I publish my changes?';

let axiosMock;
let user;

/** Opens the chat of a course page, or of a page outside of a course. */
const openChat = async ({ inCourse = true } = {}) => {
  axiosMock
    .onGet(getApiWaffleFlagsUrl(inCourse ? courseId : undefined))
    .reply(200, { enable_authoring_assistant_chatbot: true });
  render(
    <AuthoringAssistantButton />,
    inCourse ? { path: '/course/:courseId/*', params: { courseId, '*': '' } } : {},
  );
  await user.click(await screen.findByRole('button', { name: 'Chat with Xpert' }));
};

const mockAnswer = (content: string) => axiosMock
  .onPost(getChatApiUrl(courseId))
  .reply(200, { role: 'assistant', content });

const getInput = () => screen.getByRole('textbox', { name: 'Ask how to do anything in Studio' });
const getRequest = (index: number) => JSON.parse(axiosMock.history.post[index].data);

describe('<AuthoringAssistantChat />', () => {
  beforeEach(() => {
    user = userEvent.setup();
    ({ axiosMock } = initializeMocks());
  });

  it('opens with the button and moves the focus to the input', async () => {
    await openChat();
    expect(screen.getByRole('region', { name: 'Xpert' })).toBeInTheDocument();
    expect(screen.getByText(/^Hi! Ask me anything about using Studio/)).toBeInTheDocument();
    expect(getInput()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Chat with Xpert' })).not.toBeInTheDocument();
  });

  it('slides out and moves the focus back to the button', async () => {
    await openChat();
    const panel = screen.getByRole('region', { name: 'Xpert' });
    expect(panel).toHaveClass('fade', 'show');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.getByRole('button', { name: 'Chat with Xpert' })).toHaveFocus();
    // The panel stays on the page until the animation is done.
    expect(panel).toBeInTheDocument();
    expect(panel).not.toHaveClass('show');
    await waitFor(() => expect(panel).not.toBeInTheDocument());
  });

  it('comes back when it is opened again while it slides out', async () => {
    await openChat();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.click(screen.getByRole('button', { name: 'Chat with Xpert' }));
    expect(screen.getByRole('region', { name: 'Xpert' })).toHaveClass('show');
    expect(getInput()).toHaveFocus();
  });

  it('shows the answer to a question', async () => {
    mockAnswer('Select Publish on the unit.');
    await openChat();
    await user.type(getInput(), `${question}{Enter}`);
    expect(await screen.findByText('Select Publish on the unit.')).toBeInTheDocument();
    expect(screen.getByText(question)).toBeInTheDocument();
    expect(getInput()).toHaveValue('');
    expect(getRequest(0)).toEqual({
      conversation_id: expect.stringMatching(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/),
      messages: [{ role: 'user', content: question }],
    });
  });

  it('sends the whole conversation with the next question, also after the chat was closed', async () => {
    mockAnswer('Select Publish on the unit.');
    await openChat();
    await user.type(getInput(), `${question}{Enter}`);
    await screen.findByText('Select Publish on the unit.');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await user.click(screen.getByRole('button', { name: 'Chat with Xpert' }));
    await user.type(getInput(), 'And a section?');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(axiosMock.history.post).toHaveLength(2));
    expect(getRequest(1)).toEqual({
      conversation_id: getRequest(0).conversation_id,
      messages: [
        { role: 'user', content: question },
        { role: 'assistant', content: 'Select Publish on the unit.' },
        { role: 'user', content: 'And a section?' },
      ],
    });
  });

  it('does not send a second question while it waits for the answer', async () => {
    let sendAnswer;
    axiosMock.onPost(getChatApiUrl(courseId)).reply(() => new Promise((resolve) => {
      sendAnswer = () => resolve([200, { role: 'assistant', content: 'Select Publish on the unit.' }]);
    }));
    await openChat();
    await user.type(getInput(), `${question}{Enter}`);
    expect(await screen.findByText('Xpert is thinking…')).toBeInTheDocument();
    expect(screen.getByText(question)).toBeInTheDocument();

    await user.type(getInput(), 'And a section?{Enter}');
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(axiosMock.history.post).toHaveLength(1);

    sendAnswer();
    expect(await screen.findByText('Select Publish on the unit.')).toBeInTheDocument();
    expect(screen.queryByText('Xpert is thinking…')).not.toBeInTheDocument();
    expect(getInput()).toHaveValue('And a section?');
  });

  it('does not send an empty question', async () => {
    await openChat();
    await user.type(getInput(), '  {Enter}');
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(axiosMock.history.post).toHaveLength(0);
  });

  it('does not take a question that is too long for the API', async () => {
    await openChat();
    await user.click(getInput());
    await user.paste('a'.repeat(20_001));
    expect(getInput()).toHaveValue('a'.repeat(20_000));
  });

  it('lets the author try again when there is no answer', async () => {
    let status = 502;
    axiosMock.onPost(getChatApiUrl(courseId)).reply(() => [status, { role: 'assistant', content: 'Here I am.' }]);
    await openChat();
    await user.type(getInput(), `${question}{Enter}`);
    expect(await screen.findByRole('alert')).toHaveTextContent('Xpert did not answer your last question.');
    expect(screen.getByText(question)).toBeInTheDocument();

    status = 200;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Here I am.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    // It is the same question, not a second one.
    expect(getRequest(1)).toEqual(getRequest(0));
    expect(screen.getAllByText(question)).toHaveLength(1);
  });

  it('works outside of a course', async () => {
    axiosMock.onPost(getChatApiUrl()).reply(200, { role: 'assistant', content: 'Select New course.' });
    await openChat({ inCourse: false });
    await user.type(getInput(), 'How do I add a course?{Enter}');
    expect(await screen.findByText('Select New course.')).toBeInTheDocument();
  });

  it('shows the steps and links of an answer', async () => {
    mockAnswer('1. Open the **unit**\n2. Select Publish\n\n[Units](https://docs.example.com/units)');
    await openChat();
    await user.type(getInput(), `${question}{Enter}`);
    expect(await screen.findAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('unit').tagName).toBe('STRONG');
    const link = screen.getByRole('link', { name: /^Units/ });
    expect(link).toHaveAttribute('href', 'https://docs.example.com/units');
    // The author stays on the page.
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('does not trust the content of an answer', async () => {
    // eslint-disable-next-line no-script-url
    mockAnswer('<b>bold</b> ![image](https://example.com/?text=secret) [link](javascript:alert(1))');
    await openChat();
    await user.type(getInput(), `${question}{Enter}`);
    expect(await screen.findByText(/<b>bold<\/b>/)).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
