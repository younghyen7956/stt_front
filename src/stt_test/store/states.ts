
// 개별 전사 결과의 인터페이스
export interface SttTranscription {
    filename: string;
    original_query: string;
    original_language_answer: string;
    korean_answer: string;
    korean_answer_audio_base64 : string | null;
    original_language_answer_audio_base64: string | null;
}

// STT 모듈의 전체 상태 인터페이스
export interface SttState {
    SttTranscription : SttTranscription | null; // 단일 전사 결과를 담거나 null
    availableModels: string[]; // [추가] 사용 가능한 모델 목록을 저장할 상태
    selectedModel: string;     // [추가] 현재 선택된 모델을 저장할 상태
}

const state: SttState = {
    SttTranscription: null,
    availableModels: [], // [추가] 초기값
    selectedModel: "",     // [추가] 초기값
};

export default state;