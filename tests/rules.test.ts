// Firestore security rules tests (pattern §6). Run with `npm run test:rules`,
// which starts the Firestore emulator.
import { readFileSync } from 'node:fs';
import {
  assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

let env: RulesTestEnvironment;
const DAY = 24 * 60 * 60 * 1000;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-work-ouch',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
afterAll(async () => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  // Paul owns group g1; bob is a stranger.
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'groups/g1'), {
      name: 'Personal', createdBy: 'paul', memberIds: ['paul'], members: { paul: { name: 'Paul' } },
    });
    await setDoc(doc(db, 'groups/g1/completions/c1'), { id: 'c1', title: 'HIIT' });
    await setDoc(doc(db, 'users/paul'), { groupId: 'g1' });
  });
});

const as = (uid: string) => env.authenticatedContext(uid).firestore();
const anon = () => env.unauthenticatedContext().firestore();

describe('personal group', () => {
  it('a member reads and writes subcollections', async () => {
    await assertSucceeds(getDoc(doc(as('paul'), 'groups/g1/completions/c1')));
    await assertSucceeds(setDoc(doc(as('paul'), 'groups/g1/completions/c2'), { id: 'c2', title: 'UAP' }));
  });

  it('Strength maxes, logs and settings are members-only', async () => {
    await assertSucceeds(setDoc(doc(as('paul'), 'groups/g1/strengthMaxes/U-PUSH-05'), { exerciseId: 'U-PUSH-05', lb: 40 }));
    await assertSucceeds(setDoc(doc(as('paul'), 'groups/g1/strengthLogs/l1'), { id: 'l1' }));
    await assertSucceeds(setDoc(doc(as('paul'), 'groups/g1/strength/settings'), { focus: 'upper' }));
    await assertFails(getDoc(doc(as('bob'), 'groups/g1/strengthMaxes/U-PUSH-05')));
    await assertFails(setDoc(doc(as('bob'), 'groups/g1/strengthLogs/x'), { id: 'x' }));
    await assertSucceeds(setDoc(doc(as('paul'), 'groups/g1/uapMaxes/cable-pull-through'), { exerciseId: 'cable-pull-through', lb: 50 }));
    await assertFails(getDoc(doc(as('bob'), 'groups/g1/uapMaxes/cable-pull-through')));
  });

  it('strangers and signed-out users cannot read or write', async () => {
    await assertFails(getDoc(doc(as('bob'), 'groups/g1')));
    await assertFails(getDoc(doc(as('bob'), 'groups/g1/completions/c1')));
    await assertFails(setDoc(doc(as('bob'), 'groups/g1/completions/x'), { id: 'x' }));
    await assertFails(getDoc(doc(anon(), 'groups/g1/completions/c1')));
  });

  it('you can create a group only with yourself as the sole member', async () => {
    await assertSucceeds(setDoc(doc(as('bob'), 'groups/g2'), {
      name: 'Personal', createdBy: 'bob', memberIds: ['bob'], members: {},
    }));
    await assertFails(setDoc(doc(as('bob'), 'groups/g3'), {
      name: 'x', createdBy: 'bob', memberIds: ['bob', 'paul'], members: {},
    }));
    await assertFails(setDoc(doc(as('bob'), 'groups/g4'), {
      name: 'x', createdBy: 'paul', memberIds: ['bob'], members: {},
    }));
  });

  it('members cannot add others or change createdBy', async () => {
    await assertFails(updateDoc(doc(as('paul'), 'groups/g1'), { memberIds: ['paul', 'bob'] }));
    await assertFails(updateDoc(doc(as('paul'), 'groups/g1'), { createdBy: 'bob' }));
  });

  it('a stranger cannot join without a valid invite', async () => {
    await assertFails(updateDoc(doc(as('bob'), 'groups/g1'), { memberIds: ['paul', 'bob'], joinCode: 'made-up' }));
  });
});

describe('Apple Health inbox', () => {
  const KEY = 'a'.repeat(48);
  const upload = (key: string, id = 'u1') => `groups/g1/healthInbox/${key}/uploads/${id}`;
  beforeEach(async () => {
    await assertSucceeds(setDoc(doc(as('paul'), `groups/g1/healthKeys/${KEY}`), { id: KEY }));
  });

  it('the Shortcut (signed out) can add text with a live key, and Paul can read it', async () => {
    await assertSucceeds(setDoc(doc(anon(), upload(KEY)), { text: 'row' }));
    await assertSucceeds(getDoc(doc(as('paul'), upload(KEY))));
  });

  it('works through the plain REST call the Shortcut makes', async () => {
    const post = (key: string) => fetch(
      `http://127.0.0.1:8080/v1/projects/demo-work-ouch/databases/(default)/documents/groups/g1/healthInbox/${key}/uploads`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { text: { stringValue: 'a|b\nc|d' } } }) },
    );
    expect((await post(KEY)).status).toBe(200);
    expect((await post('b'.repeat(48))).status).toBe(403);
  });

  it('the key gives no reading, changing or deleting', async () => {
    await assertSucceeds(setDoc(doc(anon(), upload(KEY)), { text: 'row' }));
    await assertFails(getDoc(doc(anon(), upload(KEY))));
    await assertFails(setDoc(doc(anon(), upload(KEY)), { text: 'other' }));
    await assertFails(deleteDoc(doc(anon(), upload(KEY))));
    await assertFails(getDoc(doc(anon(), `groups/g1/healthKeys/${KEY}`)));
    await assertFails(getDoc(doc(as('bob'), upload(KEY))));
  });

  it('refuses wrong or stopped keys, extra fields and oversized text', async () => {
    await assertFails(setDoc(doc(anon(), upload('b'.repeat(48))), { text: 'row' }));
    await assertFails(setDoc(doc(anon(), upload(KEY)), { text: 'row', x: 1 }));
    await assertFails(setDoc(doc(anon(), upload(KEY)), { text: 'x'.repeat(20001) }));
    await assertFails(setDoc(doc(anon(), 'groups/g1/healthKeys/' + 'c'.repeat(48)), { id: 'c' }));
    await assertSucceeds(updateDoc(doc(as('paul'), `groups/g1/healthKeys/${KEY}`), { deletedAt: 1 }));
    await assertFails(setDoc(doc(anon(), upload(KEY, 'u2')), { text: 'row' }));
  });
});

describe('invites', () => {
  it('join works with a valid invite, and fails when expired or adding someone else', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'invites/good'), {
        groupId: 'g1', createdBy: 'paul', expiresAt: Timestamp.fromMillis(Date.now() + DAY),
      });
      await setDoc(doc(ctx.firestore(), 'invites/old'), {
        groupId: 'g1', createdBy: 'paul', expiresAt: Timestamp.fromMillis(Date.now() - DAY),
      });
    });
    await assertFails(updateDoc(doc(as('bob'), 'groups/g1'), { memberIds: ['paul', 'bob'], joinCode: 'old' }));
    await assertFails(updateDoc(doc(as('bob'), 'groups/g1'), { memberIds: ['paul', 'bob', 'eve'], joinCode: 'good' }));
    await assertSucceeds(updateDoc(doc(as('bob'), 'groups/g1'), { memberIds: ['paul', 'bob'], joinCode: 'good' }));
  });

  it('only members create invites, for at most 8 days', async () => {
    await assertSucceeds(setDoc(doc(as('paul'), 'invites/a'), {
      groupId: 'g1', createdBy: 'paul', expiresAt: Timestamp.fromMillis(Date.now() + 7 * DAY),
    }));
    await assertFails(setDoc(doc(as('paul'), 'invites/b'), {
      groupId: 'g1', createdBy: 'paul', expiresAt: Timestamp.fromMillis(Date.now() + 30 * DAY),
    }));
    await assertFails(setDoc(doc(as('bob'), 'invites/c'), {
      groupId: 'g1', createdBy: 'bob', expiresAt: Timestamp.fromMillis(Date.now() + DAY),
    }));
  });
});

describe('user docs', () => {
  it('are private to their owner', async () => {
    await assertSucceeds(getDoc(doc(as('paul'), 'users/paul')));
    await assertFails(getDoc(doc(as('bob'), 'users/paul')));
    await assertFails(setDoc(doc(as('bob'), 'users/paul'), { groupId: 'g2' }));
  });
});
