import userEvent from '@testing-library/user-event';

import { getApiWaffleFlagsUrl } from '@src/data/api';
import {
  initializeMocks, render, screen, waitFor,
} from '@src/testUtils';
import AuthoringAssistantButton from './AuthoringAssistantButton';

const courseId = 'course-v1:edX+TestX+Test_Course';
const coursePage = { path: '/course/:courseId/*', params: { courseId, '*': '' } };

let axiosMock;

const mockFlag = (enabled: boolean, forCourseId?: string) => axiosMock
  .onGet(getApiWaffleFlagsUrl(forCourseId))
  .reply(200, { enable_authoring_assistant_chatbot: enabled });

const waitForFlags = () => waitFor(() => expect(axiosMock.history.get).toHaveLength(1));

describe('<AuthoringAssistantButton />', () => {
  beforeEach(() => {
    ({ axiosMock } = initializeMocks());
  });

  it('is hidden when the flag is off', async () => {
    mockFlag(false);
    render(<AuthoringAssistantButton />);
    await waitForFlags();
    expect(screen.queryByRole('button', { name: 'Chat with Xpert' })).not.toBeInTheDocument();
  });

  it('is shown outside of a course when the flag is on for all of Studio', async () => {
    mockFlag(true);
    render(<AuthoringAssistantButton />);
    expect(await screen.findByRole('button', { name: 'Chat with Xpert' })).toBeInTheDocument();
  });

  it('is shown in a course that has the flag turned on', async () => {
    mockFlag(true, courseId);
    render(<AuthoringAssistantButton />, coursePage);
    expect(await screen.findByRole('button', { name: 'Chat with Xpert' })).toBeInTheDocument();
  });

  it('has the class that index.scss uses to add space to the sidebars', async () => {
    mockFlag(true);
    render(<AuthoringAssistantButton />);
    expect(await screen.findByRole('button', { name: 'Chat with Xpert' })).toHaveClass('authoring-assistant-button');
  });

  it('shows a tooltip on hover', async () => {
    mockFlag(true);
    render(<AuthoringAssistantButton />);
    await userEvent.hover(await screen.findByRole('button', { name: 'Chat with Xpert' }));
    expect(await screen.findByRole('tooltip', { name: 'Ask Xpert' })).toBeInTheDocument();
  });

  it('keeps the tooltip at the button when the page scrolls', async () => {
    mockFlag(true);
    render(<AuthoringAssistantButton />);
    await userEvent.hover(await screen.findByRole('button', { name: 'Chat with Xpert' }));
    const tooltip = await screen.findByRole('tooltip', { name: 'Ask Xpert' });
    // The button does not scroll with the page, so the tooltip must not either.
    expect(tooltip.style.position).toBe('fixed');
  });
});
