import * as os from 'os';
import * as path from 'path';

export const NOTIONDOC_DIR      = path.join(os.homedir(), '.config', 'notiondoc');
export const GLOBAL_CONFIG_PATH = path.join(NOTIONDOC_DIR, 'config.json');
export const TOKENS_PATH        = path.join(NOTIONDOC_DIR, 'tokens.json');
export const SYNC_STATE_PATH      = path.join(NOTIONDOC_DIR, 'sync-state.json');
export const SYNC_CHECKPOINT_PATH = path.join(NOTIONDOC_DIR, 'sync-checkpoint.json');
export const LOCAL_CONFIG_FILENAME = '.notiondoc.json';
