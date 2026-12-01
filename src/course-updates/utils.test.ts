import { getConfig } from '@edx/frontend-platform';

import { getContentWithStudioAssetUrls } from './utils';

const courseId = 'course-v1:edX+DemoX+Demo_Course';
const assetPath = '/asset-v1:edX+DemoX+Demo_Course+type@asset+block/course_guide.pdf';

describe('getContentWithStudioAssetUrls', () => {
  const studioBaseUrl = getConfig().STUDIO_BASE_URL;

  it.each([undefined, null, ''])('returns %p unchanged', (html) => {
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(html);
  });

  it('returns the same string when there are no course file links', () => {
    const html = '<p>See <a href="https://example.com/guide.pdf">the guide</a> and <a href="/jump_to_id/abc">this unit</a>.</p>';
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(html);
  });

  it('leaves "/static/" and "/asset-v1:" alone when they are only text', () => {
    const html = '<p>Upload files to "/static/" or link to "/asset-v1:..."</p>';
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(html);
  });

  it('points "/asset-v1:" links at Studio', () => {
    const html = `<p><a href="${assetPath}">Course guide</a></p>`;
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(
      `<p><a href="${studioBaseUrl}${assetPath}">Course guide</a></p>`,
    );
  });

  it('points versioned "/assets/courseware/" links at Studio', () => {
    const versionedPath = `/assets/courseware/v1/49d2bfeb7ba91019ef4002e080abdf31${assetPath}`;
    const html = `<a href="${versionedPath}">Course guide</a>`;
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(
      `<a href="${studioBaseUrl}${versionedPath}">Course guide</a>`,
    );
  });

  it('points "/static/" links at the course file in Studio', () => {
    const html = '<a href="/static/course_guide.pdf">Course guide</a>';
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(
      `<a href="${studioBaseUrl}${assetPath}">Course guide</a>`,
    );
  });

  it('converts "/static/" links the same way Studio does', () => {
    const html = '<a href="/static/folder/guide.pdf?version=2#page=3">Guide</a>';
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(
      `<a href="${studioBaseUrl}/asset-v1:edX+DemoX+Demo_Course+type@asset+block/folder_guide.pdf?version=2#page=3">Guide</a>`,
    );
  });

  it('keeps a line break in a "/static/" link query instead of failing', () => {
    const html = '<a href="/static/guide.pdf?version=2\n&amp;page=3">Guide</a>';
    expect(getContentWithStudioAssetUrls(html, courseId)).toBe(
      `<a href="${studioBaseUrl}/asset-v1:edX+DemoX+Demo_Course+type@asset+block/guide.pdf?version=2\n&amp;page=3">Guide</a>`,
    );
  });

  it('rewrites src as well as href, with single or double quotes', () => {
    const html = `<img src='/static/logo.png' alt="Logo"><iframe src="${assetPath}"></iframe>`;
    const result = getContentWithStudioAssetUrls(html, courseId);

    expect(result).toContain(`src="${studioBaseUrl}/asset-v1:edX+DemoX+Demo_Course+type@asset+block/logo.png"`);
    expect(result).toContain(`src="${studioBaseUrl}${assetPath}"`);
  });

  it('keeps absolute, protocol-relative and other site-relative links unchanged', () => {
    const html = [
      `<a href="https://courses.edx.org${assetPath}">LMS</a>`,
      '<a href="//cdn.example.com/static/file.pdf">CDN</a>',
      '<a href="/courses/course-v1:edX+DemoX+Demo_Course/courseware">Course</a>',
      '<a href="/static/guide.pdf">Guide</a>',
    ].join('');
    const result = getContentWithStudioAssetUrls(html, courseId);

    expect(result).toContain(`href="https://courses.edx.org${assetPath}"`);
    expect(result).toContain('href="//cdn.example.com/static/file.pdf"');
    expect(result).toContain('href="/courses/course-v1:edX+DemoX+Demo_Course/courseware"');
    expect(result).toContain(`href="${studioBaseUrl}/asset-v1:edX+DemoX+Demo_Course+type@asset+block/guide.pdf"`);
  });

  it('leaves "/static/" links unchanged when the course key is not a "course-v1:" key', () => {
    const html = '<a href="/static/guide.pdf">Guide</a>';
    expect(getContentWithStudioAssetUrls(html, 'edX/DemoX/Demo_Course')).toBe(html);
  });

  it('changes nothing but the course file links in rich HTML', () => {
    const html = [
      '<h3>Guía</h3><!-- note --><p>&nbsp;&amp; &copy; 中文 😀 \\(x^2\\)</p>',
      '<table border="1"><tr><td><a href="/static/week1.pdf">Week 1</a></td></tr></table>',
      `<img src="${assetPath}" alt="Logo"><iframe src="/static/page.html" title="Page"></iframe>`,
      '<a href="https://example.com/a.pdf">External</a><a href="#top">Top</a><a href="mailto:a@example.com">Mail</a>',
      '<style>p { color: red; }</style><script>var x = 1;</script><p>Unclosed <b>bold',
    ].join('');
    const render = (content) => {
      const div = document.createElement('div');
      div.innerHTML = content;
      return div;
    };

    // A missing element leaves its link unchanged here, so the comparison below would fail.
    const expected = render(html);
    expected.querySelector('a[href="/static/week1.pdf"]')
      ?.setAttribute('href', `${studioBaseUrl}/asset-v1:edX+DemoX+Demo_Course+type@asset+block/week1.pdf`);
    expected.querySelector('img')?.setAttribute('src', `${studioBaseUrl}${assetPath}`);
    expected.querySelector('iframe')
      ?.setAttribute('src', `${studioBaseUrl}/asset-v1:edX+DemoX+Demo_Course+type@asset+block/page.html`);

    expect(render(getContentWithStudioAssetUrls(html, courseId)).innerHTML).toBe(expected.innerHTML);
  });
});
