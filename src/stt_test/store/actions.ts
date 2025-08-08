// store/actions.ts

import { ActionContext } from "vuex";
import { SttState } from "./states";
import fastapiAxiosInst from "@/utility/axiosInstance";
import { REQUEST_AUIDO_TO_FASTAPI, SET_AVAILABLE_MODELS } from "./mutation-types";

// [수정] payload 타입에 modelName 추가
export interface ProcessAudioPayload {
  file: File;
  enableTranslation: boolean;
  modelName: string; 
}

export type SttActions = {
  // [추가] 모델 목록을 가져오는 새로운 액션 타입 정의
  fetchAvailableModels(context: ActionContext<SttState, any>): Promise<void>;

  processAudioFile(
    context: ActionContext<SttState, any>,
    payload: ProcessAudioPayload
  ): Promise<void>;
};

const actions: SttActions = {
  // [추가] 모델 목록을 가져와서 상태에 저장하는 액션 구현
  async fetchAvailableModels({ commit }) {
    try {
      // 백엔드의 /models API 호출
      const response = await fastapiAxiosInst.get("/models");
      // 성공 시 SET_AVAILABLE_MODELS 뮤테이션을 호출하여 상태 업데이트
      commit(SET_AVAILABLE_MODELS, response.data);
    } catch (error) {
      console.error("사용 가능한 모델 목록을 불러오는 데 실패했습니다:", error);
      // 에러 발생 시 빈 배열로 설정하여 앱 중단 방지
      commit(SET_AVAILABLE_MODELS, []);
    }
  },

  // [수정] 기존 processAudioFile 액션이 modelName을 받도록 수정
  async processAudioFile({ commit }, { file, enableTranslation, modelName }) {
    try {
      const formData = new FormData();
      formData.append("audio_file", file);

      // [수정] URLSearchParams를 사용하여 파라미터를 더 안전하고 깔끔하게 관리
      const params = new URLSearchParams();
      params.append("response_type", "json");
      params.append("model", modelName); // 선택된 모델 이름 추가
      if (enableTranslation) {
        params.append("enable_translation", "true");
      }
      
      const url = `/transcribe?${params.toString()}`;
      // console.log(`Requesting to: ${url}`); // 디버깅을 위한 로그

      const response = await fastapiAxiosInst.post(
        url,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      commit(REQUEST_AUIDO_TO_FASTAPI, response.data);

    } catch (error) {
      console.error("Error processing audio file:", error);
      throw error;
    }
  },
};

export default actions;