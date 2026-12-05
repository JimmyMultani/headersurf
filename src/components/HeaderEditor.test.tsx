// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { createHeaderRule, createProfile } from '@/lib/profiles/factories';
import type { HeaderRule, Profile } from '@/lib/profiles/types';
import HeaderEditor from './HeaderEditor';

function Harness({ initial }: { initial: Profile }) {
  const [profile, setProfile] = useState(initial);
  return (
    <HeaderEditor
      profile={profile}
      onEditList={(key, edit) => setProfile((p) => ({ ...p, [key]: edit(p[key]) }))}
    />
  );
}

function setup(requestHeaders: HeaderRule[] = [createHeaderRule()]) {
  const user = userEvent.setup();
  render(<Harness initial={createProfile(0, { requestHeaders })} />);
  return user;
}

const names = () =>
  screen.getAllByLabelText('Header name').map((el) => (el as HTMLInputElement).value);

async function openMenu(user: ReturnType<typeof userEvent.setup>, rowIndex: number) {
  await user.click(screen.getAllByRole('button', { name: 'Header options' })[rowIndex]!);
  return screen.findByRole('menu');
}

describe('HeaderEditor', () => {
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
