// Firestore document shapes. Tree (pattern §5):
//   users/{uid}                      → UserDoc (pointer to the person's group)
//   groups/{gid}                     → GroupDoc
//   groups/{gid}/completions/{id}    → WorkoutCompletion (from @work-ouch/core)
// v1: every person is a group of one ("personal" group), created on first sign-in.
export type { WorkoutCompletion } from '@work-ouch/core';

export interface UserDoc {
  groupId: string;
}

export interface GroupDoc {
  name: string;
  createdBy: string;
  memberIds: string[];
  members: Record<string, { name: string }>;
}
