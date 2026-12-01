import { getConfig } from '@edx/frontend-platform';

import { getAssetUrlPrefix } from '@src/editors/sharedComponents/TinyMceWidget/utils';
import { isCourseKey } from '@src/generic/key-utils';

export const matchesAnyStatus = (statuses, status) => Object.values(statuses).some(s => s === status);

// Site-relative paths Studio serves course files from: "/asset-v1:..." and, when the file has a content
// hash, "/assets/courseware/v1/<hash>/asset-v1:...".
const STUDIO_ASSET_PATH_PREFIXES = ['/asset-v1:', '/assets/courseware/'];
const STATIC_PATH_PREFIX = '/static/';
const URL_ATTRIBUTES = ['href', 'src'];

/**
 * Returns the Studio URL of a course file link, or the link unchanged if it isn't one.
 * @param {string} url - e.g. "/static/guide.pdf" or "/asset-v1:org+course+run+type@asset+block/guide.pdf"
 * @param {string} courseId - e.g. "course-v1:org+course+run"
 * @returns {string}
 */
const getStudioAssetUrl = (url, courseId) => {
  const studioBaseUrl = getConfig().STUDIO_BASE_URL;

  if (STUDIO_ASSET_PATH_PREFIXES.some(prefix => url.startsWith(prefix))) {
    return `${studioBaseUrl}${url}`;
  }

  if (url.startsWith(STATIC_PATH_PREFIX) && isCourseKey(courseId)) {
    // Same conversion Studio applies to /static/ links: "/" in the file name becomes "_",
    // and any query string or fragment is kept. [\s\S] because a link can contain a line break.
    const [, fileName, queryAndFragment] = url.match(/^\/static\/([^?#]*)([\s\S]*)$/);
    return `${studioBaseUrl}${getAssetUrlPrefix(courseId)}/${fileName.replace(/\//g, '_')}${queryAndFragment}`;
  }

  return url;
};

/**
 * Points course file links in handouts or update HTML at Studio.
 *
 * Studio returns these links as site-relative paths: "/asset-v1:..." or "/assets/courseware/v1/<hash>/asset-v1:..."
 * for handouts, and "/static/..." for updates. This page is served from the authoring MFE's own domain, which
 * doesn't serve course files, so clicking one opened the MFE's "404 Not Found" error page.
 *
 * Use this only to display content. Content sent back to Studio must keep its original links.
 *
 * @param {string | null | undefined} html - handouts or update HTML
 * @param {string} courseId - e.g. "course-v1:org+course+run"
 * @returns {string | null | undefined} the HTML with course file links pointing at Studio,
 *   or the original value if it has none
 */
export const getContentWithStudioAssetUrls = (html, courseId) => {
  if (!html || ![...STUDIO_ASSET_PATH_PREFIXES, STATIC_PATH_PREFIX].some(prefix => html.includes(prefix))) {
    return html;
  }

  // A <template> parses the HTML without running scripts or loading images.
  const template = document.createElement('template');
  template.innerHTML = html;

  let hasChanges = false;
  template.content.querySelectorAll(URL_ATTRIBUTES.map(attribute => `[${attribute}]`).join(',')).forEach((element) => {
    URL_ATTRIBUTES.forEach((attribute) => {
      const url = element.getAttribute(attribute)?.trim();
      if (!url) {
        return;
      }
      const studioUrl = getStudioAssetUrl(url, courseId);
      if (studioUrl !== url) {
        element.setAttribute(attribute, studioUrl);
        hasChanges = true;
      }
    });
  });

  return hasChanges ? template.innerHTML : html;
};
