/**
 * 모듈 중앙 등록부 (Module Registry Entry)
 * 모든 개별 기능 모듈을 가져와 FeatureRegistry에 등록합니다.
 * 향후 새로운 기능 추가 시 이 파일에 모듈을 import하고 register()만 호출하면 됩니다.
 */

import { featureRegistry } from '../core/featureRegistry.js';
import { memoModule } from './memo/memo.js';
import { rouletteModule } from './roulette/roulette.js';
import { ladderModule } from './ladder/ladder.js';
import { diceModule } from './dice/dice.js';
import { settingsModule } from './settings/settings.js';

export function registerAllModules() {
    featureRegistry.register(memoModule);
    featureRegistry.register(rouletteModule);
    featureRegistry.register(ladderModule);
    featureRegistry.register(diceModule);
    featureRegistry.register(settingsModule);
}
