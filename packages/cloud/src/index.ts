// @work-ouch/cloud: the ONLY code that touches storage (pattern §4 rule 2), shared by
// the hub and every module app so data is the same wherever a module runs.
export { firebaseConfigured } from './firebase';
export * from './repo';
export { complete } from './completionService';
export { healthUploadUrl } from './config';
export type { GroupDoc, UserDoc } from './model';
