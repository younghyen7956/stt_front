import { MutationTree } from "vuex";
import { SttState, SttTranscription } from "./states";
import { 
  REQUEST_AUIDO_TO_FASTAPI,
  SET_AVAILABLE_MODELS,
  SET_SELECTED_MODEL,
  CLEAR_STT_TRANSCRIPTION // [추가] import
} from "./mutation-types";

export interface SttMutations extends MutationTree<SttState> {
  [REQUEST_AUIDO_TO_FASTAPI](state: SttState, payload: SttTranscription): void;
  [SET_AVAILABLE_MODELS](state: SttState, models: string[]): void;
  [SET_SELECTED_MODEL](state: SttState, model: string): void;
  // [수정] clearResult -> CLEAR_STT_TRANSCRIPTION
  [CLEAR_STT_TRANSCRIPTION](state: SttState): void;
}

const mutations: SttMutations = {
  [REQUEST_AUIDO_TO_FASTAPI](state, payload) {
    state.SttTranscription = payload;
  },
  [SET_AVAILABLE_MODELS](state, models) {
    state.availableModels = models;
    if (models.length > 1) {
      state.selectedModel = models[1];
    } else if (models.length === 1) {
      state.selectedModel = models[0];
    }
  },
  [SET_SELECTED_MODEL](state, model) {
    state.selectedModel = model;
  },
  // [수정] 상수를 사용하여 뮤테이션 구현
  [CLEAR_STT_TRANSCRIPTION](state) {
    state.SttTranscription = null;
  },
};

export default mutations;