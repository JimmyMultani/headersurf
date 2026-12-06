// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { createHeaderRule, createProfile, createUrlFilter } from '@/lib/profiles/factories';
import type { HeaderRule, Profile } from '@/lib/profiles/types';
import ProfileTabs from './ProfileTabs';

function Harness({ initial }: { initial: Profile }) {
  const [profile, setProfile] = useState(initial);
  return (
    <ProfileTabs
      profile={profile}
      onEditList={(key, edit) => setProfile((p) => ({ ...p, [key]: edit(p[key]) }))}
    />
  );
}

function setup(
  requestHeaders: HeaderRule[] = [createHeaderRule()],
  overrides: Partial<Profile> = {},
) {
  const user = userEvent.setup();
  render(<Harness initial={createProfile(0, { requestHeaders, ...overrides })} />);
  return user;
}

const names = () =>
  screen.getAllByLabelText('Header name').map((el) => (el as HTMLInputElement).value);

async function openMenu(user: ReturnType<typeof userEvent.setup>, rowIndex: number) {
  await user.click(screen.getAllByRole('button', { name: 'Header options' })[rowIndex]!);
  return screen.findByRole('menu');
}

describe('ProfileTabs: headers', () => {
  afterEach(cleanup);

  it('edits a header name and value', async () => {
    const user = setup();
    await user.type(screen.getByLabelText('Header name'), 'X-Debug');
    await user.type(screen.getByLabelText('Header value'), 'true');

    expect(names()).toEqual(['X-Debug']);
    expect(screen.getByLabelText('Header value')).toHaveProperty('value', 'true');
    expect(screen.getByRole('tab', { name: /Request headers/ }).textContent).toContain('1');
  });

  it('adds a header and focuses its name field', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: '+ Add request header' }));

    expect(names()).toHaveLength(2);
    expect(document.activeElement).toBe(screen.getAllByLabelText('Header name')[1]);
  });

  it('labels an empty value as removing the header', async () => {
    const user = setup();
    await user.type(screen.getByLabelText('Header name'), 'Cookie');
    expect(screen.getByText('Removes header')).toBeTruthy();
  });

  it('flags invalid header names', async () => {
    const user = setup();
    await user.type(screen.getByLabelText('Header name'), 'Bad Name');

    expect(screen.getByLabelText('Header name').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Invalid name: row is ignored')).toBeTruthy();
  });

  it('disables a row with its switch', async () => {
    const user = setup([createHeaderRule({ name: 'X-A', value: '1' })]);
    await user.click(screen.getByRole('switch', { name: 'Enable X-A' }));

    expect(screen.getByRole('switch', { name: 'Enable X-A' }).getAttribute('aria-checked')).toBe(
      'false',
    );
    expect(screen.getByRole('tab', { name: /Request headers/ }).textContent).not.toContain('1');
  });

  it('deletes a row and restores it in place with undo', async () => {
    const user = setup([
      createHeaderRule({ name: 'X-A', value: '1' }),
      createHeaderRule({ name: 'X-B', value: '2' }),
      createHeaderRule({ name: 'X-C', value: '3' }),
    ]);

    const menu = await openMenu(user, 1);
    await user.click(within(menu).getByRole('menuitem', { name: 'Delete' }));
    expect(names()).toEqual(['X-A', 'X-C']);
    expect(screen.getByText('Deleted X-B')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(names()).toEqual(['X-A', 'X-B', 'X-C']);
    expect(screen.queryByText('Deleted X-B')).toBeNull();
  });

  it('duplicates and reorders rows from the menu', async () => {
    const user = setup([
      createHeaderRule({ name: 'X-A', value: '1' }),
      createHeaderRule({ name: 'X-B', value: '2' }),
    ]);

    let menu = await openMenu(user, 0);
    await user.click(within(menu).getByRole('menuitem', { name: 'Duplicate' }));
    expect(names()).toEqual(['X-A', 'X-A', 'X-B']);

    menu = await openMenu(user, 2);
    await user.click(within(menu).getByRole('menuitem', { name: 'Move up' }));
    expect(names()).toEqual(['X-A', 'X-B', 'X-A']);
  });

  it('gives each row a labelled drag handle for reordering', () => {
    setup([createHeaderRule({ name: 'X-A', value: '1' }), createHeaderRule()]);

    expect(screen.getByRole('button', { name: 'Reorder X-A' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reorder header' })).toBeTruthy();
  });

  it('disables moving past the ends of the list', async () => {
    const user = setup([createHeaderRule({ name: 'X-A', value: '1' })]);
    const menu = await openMenu(user, 0);

    expect(
      within(menu).getByRole('menuitem', { name: 'Move up' }).getAttribute('aria-disabled'),
    ).toBe('true');
    expect(
      within(menu).getByRole('menuitem', { name: 'Move down' }).getAttribute('aria-disabled'),
    ).toBe('true');
  });

  it("warns when a request header can't be appended to", async () => {
    const user = setup([createHeaderRule({ name: 'X-Custom', value: '1' })]);
    const menu = await openMenu(user, 0);
    await user.click(within(menu).getByRole('menuitemcheckbox', { name: /Append/ }));

    expect(screen.getByText("Replaces: can't append to this header")).toBeTruthy();
  });

  it('appends to allowlisted request headers', async () => {
    const user = setup([createHeaderRule({ name: 'Accept-Language', value: 'fr' })]);
    const menu = await openMenu(user, 0);
    await user.click(within(menu).getByRole('menuitemcheckbox', { name: /Append/ }));

    expect(screen.getByText('Appends')).toBeTruthy();
  });

  it('adds and removes a comment', async () => {
    const user = setup([createHeaderRule({ name: 'X-A', value: '1' })]);
    let menu = await openMenu(user, 0);
    await user.click(within(menu).getByRole('menuitem', { name: 'Add comment' }));
    await user.type(screen.getByLabelText('Comment'), 'for QA');
    expect(screen.getByLabelText('Comment')).toHaveProperty('value', 'for QA');

    menu = await openMenu(user, 0);
    await user.click(within(menu).getByRole('menuitem', { name: 'Remove comment' }));
    expect(screen.queryByLabelText('Comment')).toBeNull();
  });

  it('switches to response headers', async () => {
    const user = setup();
    await user.click(screen.getByRole('tab', { name: /Response headers/ }));

    expect(screen.getByText('No response headers in this profile yet.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: '+ Add response header' }));
    expect(names()).toHaveLength(1);
  });
});

describe('ProfileTabs: URL filters', () => {
  afterEach(cleanup);

  const openFilters = async (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole('tab', { name: /URL filters/ }));

  it('adds include and exclude filters and focuses them', async () => {
    const user = setup();
    await openFilters(user);

    await user.click(screen.getByRole('button', { name: '+ Add include pattern' }));
    expect(document.activeElement).toBe(screen.getByLabelText('Include pattern'));
    await user.type(screen.getByLabelText('Include pattern'), '*://localhost:3000/*');

    await user.click(screen.getByRole('button', { name: '+ Add exclude regex' }));
    expect(document.activeElement).toBe(screen.getByLabelText('Exclude regex'));
    await user.type(screen.getByLabelText('Exclude regex'), '/health$');

    expect(screen.getByLabelText('Include pattern')).toHaveProperty(
      'value',
      '*://localhost:3000/*',
    );
    expect(screen.getByLabelText('Exclude regex')).toHaveProperty('value', '/health$');
    expect(screen.getByRole('tab', { name: /URL filters/ }).textContent).toContain('2');
  });

  it('keeps includes and excludes in their own sections', async () => {
    const user = setup([], {
      urlFilters: [
        createUrlFilter('exclude', { pattern: 'x$' }),
        createUrlFilter('include', { pattern: 'a.test' }),
      ],
    });
    await openFilters(user);

    const include = screen.getByRole('region', { name: 'Only apply to' });
    const exclude = screen.getByRole('region', { name: 'Never apply to' });
    expect(within(include).getByLabelText('Include pattern')).toHaveProperty('value', 'a.test');
    expect(within(exclude).getByLabelText('Exclude regex')).toHaveProperty('value', 'x$');
  });

  it('flags invalid patterns and unsupported regexes', async () => {
    const user = setup([], {
      urlFilters: [
        createUrlFilter('include', { pattern: 'has space' }),
        createUrlFilter('exclude', { pattern: '^(?!https)' }),
      ],
    });
    await openFilters(user);

    expect(screen.getByLabelText('Include pattern').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText('Exclude regex').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText(/Invalid pattern/)).toBeTruthy();
    expect(screen.getByText(/Unsupported regex/)).toBeTruthy();
    expect(screen.getByRole('tab', { name: /URL filters/ }).textContent).not.toMatch(/\d/);
  });

  it('disables and removes filters', async () => {
    const user = setup([], { urlFilters: [createUrlFilter('include', { pattern: 'a.test' })] });
    await openFilters(user);

    await user.click(screen.getByRole('switch', { name: 'Enable include filter a.test' }));
    expect(screen.getByRole('tab', { name: /URL filters/ }).textContent).not.toContain('1');

    await user.click(screen.getByRole('button', { name: 'Remove filter' }));
    expect(screen.queryByLabelText('Include pattern')).toBeNull();
  });
});
