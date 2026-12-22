# Authoring Assistant Slot

### Slot ID: `org.openedx.frontend.authoring.authoring_assistant.v1`

## Description

This slot is used to replace/modify/hide the Authoring Assistant on every page that has the Studio header.

By default, it contains a floating button at the bottom right of the page. The button is only shown when the
`contentstore.enable_authoring_assistant_chatbot` waffle flag is on. A plugin that replaces the button does not
depend on this flag.

## Example

### Replaced with a custom button

The following `env.config.jsx` replaces the default button with a custom one.

```js
import { DIRECT_PLUGIN, PLUGIN_OPERATIONS } from '@openedx/frontend-plugin-framework';
import { Button } from '@openedx/paragon';

const config = {
  pluginSlots: {
    'org.openedx.frontend.authoring.authoring_assistant.v1': {
      keepDefault: false,
      plugins: [
        {
          op: PLUGIN_OPERATIONS.Insert,
          widget: {
            id: 'custom-assistant',
            type: DIRECT_PLUGIN,
            RenderWidget: () => (
              <Button className="fixed-bottom mr-4 mb-4" style={{ left: 'auto' }}>Custom assistant</Button>
            ),
          },
        },
      ],
    },
  },
}

export default config;
```
