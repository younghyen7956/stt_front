import { ActionContext } from "vuex";
import { SttState } from "./states";
import fastapiAxiosInst from "@/utility/axiosInstance";
import { REQUEST_AUIDO_TO_FASTAPI, SET_AVAILABLE_MODELS } from "./mutation-types";

export interface ProcessAudioPayload {
  file: File;
  enableTranslation: boolean;
  modelName: string;
}

export type SttActions = {
  fetchAvailableModels(context: ActionContext<SttState, any>): Promise<void>;
  processAudioFile(
    context: ActionContext<SttState, any>,
    payload: ProcessAudioPayload
  ): Promise<void>;
};

const actions: SttActions = {
  async fetchAvailableModels({ commit }) {
    try {
      const response = await fastapiAxiosInst.get("/models");
      commit(SET_AVAILABLE_MODELS, response.data);
    } catch (error) {
      console.error("사용 가능한 모델 목록을 불러오는 데 실패했습니다:", error);
      commit(SET_AVAILABLE_MODELS, []);
    }
  },

  async processAudioFile({ commit }, { file, enableTranslation, modelName }) {
    try {
      const formData = new FormData();
      formData.append("audio_file", file);

      const params = new URLSearchParams();
      params.append("response_type", "json");
      params.append("model", modelName);

      // ✅ 수정된 핵심 로직
      // "한국어 번역" 체크박스가 true일 때, 서버에 enable_translation=true 파라미터를 추가합니다.
      if (enableTranslation) {
        params.append("enable_translation", "true");
      }

      const url = `/transcribe?${params.toString()}`;

      const response = await fastapiAxiosInst.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      commit(REQUEST_AUIDO_TO_FASTAPI, response.data);
    } catch (error) {
      console.error("Error processing audio file:", error);
      throw error;
    }
  },
};

export default actions;