import { mergeConfig } from '@edx/frontend-platform';
import { DIRECT_PLUGIN, PLUGIN_OPERATIONS } from '@openedx/frontend-plugin-framework';

import { initializeMocks, render, screen } from '@src/testUtils';
import Header from '.';

describe('<Header />', () => {
  it('adds the Authoring Assistant slot to every page that has the Studio header', async () => {
    initializeMocks();
    mergeConfig({
      pluginSlots: {
        'org.openedx.frontend.authoring.authoring_assistant.v1': {
          plugins: [{
            op: PLUGIN_OPERATIONS.Insert,
            widget: { id: 'test-plugin', type: DIRECT_PLUGIN, RenderWidget: () => <div>Test plugin</div> },
          }],
        },
      },
    });
    render(<Header isHiddenMainMenu />);
    expect(await screen.findByText('Test plugin')).toBeInTheDocument();
  });
});
