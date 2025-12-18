<template>
  <div class="stt-tool-container">
    <header class="app-header">
      <h2>STT & 교통 안내 서비스</h2>
      <p class="subtitle">음성 파일을 업로드하여 경로를 안내받으세요.</p>
    </header>

    <div class="panels-wrapper">
      <section class="io-panel">
        <h3 class="panel-title">입력</h3>
        <div class="panel-content">
          <div class="form-group">
            <label for="model-select">STT 모델 선택</label>
            <select id="model-select" v-model="selectedModel" class="custom-select">
              <option v-for="model in availableModels" :key="model" :value="model">
                {{ model }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="audio-file-input" class="file-label">오디오 파일</label>
            <div class="file-upload-box" :class="{ 'has-file': selectedFile }">
              <input
                type="file"
                id="audio-file-input"
                @change="handleFileSelection"
                accept="audio/*"
                :disabled="isLoading"
              />
              <span v-if="!selectedFile" class="file-placeholder">파일을 드래그하거나 여기를 클릭하세요.</span>
              <span v-if="selectedFile" class="file-name">{{ selectedFile.name }}</span>
            </div>
          </div>

          <div class="checkbox-wrapper">
            <input
              type="checkbox"
              id="enable-translation-checkbox"
              v-model="enableTranslation"
              :disabled="isLoading"
            />
            <label for="enable-translation-checkbox">한국어 번역 및 음성 안내</label>
          </div>

          <button @click="processAudio" :disabled="!selectedFile || isLoading" class="action-button">
            <span v-if="isLoading">처리 중...</span>
            <span v-else>안내받기</span>
          </button>
        </div>
      </section>

      <section class="io-panel">
        <h3 class="panel-title">출력</h3>
        <div class="panel-content">
          <div v-if="isLoading" class="loading-indicator">
            <div class="spinner"></div>
            <span>경로를 탐색하고 있습니다...</span>
          </div>

          <div v-if="error" class="error-message-box">
            <strong>오류:</strong> {{ error }}
          </div>

          <div v-if="result && !isLoading && !error" class="result-display-section">
            
            <div class="result-group">
              <label>인식된 질문</label>
              <pre>{{ result.original_query }}</pre>

              <div v-if="enableTranslation && result.language_code !== 'ko'">
                <pre class="korean-translation-box">{{ result.korean_query }}</pre>
              </div>
            </div>
            <div class="result-group">
              <label>안내 내용</label>
              <pre>{{ result.original_language_answer }}</pre>
              <audio v-if="result.original_language_answer_audio_base64" controls :src="audioPlayerSrc"></audio>
            </div>

            <div v-if="result.korean_answer && result.korean_answer !== '번역 비활성화됨'" class="result-group">
              <label>안내 내용 (한국어)</label>
              <pre>{{ result.korean_answer }}</pre>
              
              <!-- [수정됨] "Coming soon" div를 실제 audio 태그로 변경 -->
              <audio v-if="result.korean_answer_audio_base64" controls :src="koreanAudioPlayerSrc"></audio>
            </div>
          </div>
            
          <div v-if="!result && !isLoading && !error" class="output-placeholder">
            결과가 여기에 표시됩니다.
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useStore } from "vuex";
const store = useStore();

const selectedFile = ref<File | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);
const enableTranslation = ref(false); 

const result = computed(() => store.state.sttModule.SttTranscription);
const availableModels = computed(() => store.state.sttModule.availableModels);

const selectedModel = computed({
  get: () => store.state.sttModule.selectedModel,
  set: (value) => store.commit("sttModule/SET_SELECTED_MODEL", value),
});

onMounted(() => {
  if (availableModels.value.length === 0) {
    store.dispatch("sttModule/fetchAvailableModels");
  }
});

const audioPlayerSrc = computed(() => {
  if (result.value?.original_language_answer_audio_base64) {
    return `data:audio/wav;base64,${result.value.original_language_answer_audio_base64}`;
  }
  return "";
});

const koreanAudioPlayerSrc = computed(() => {
  if (result.value?.korean_answer_audio_base64) {
    return `data:audio/wav;base64,${result.value.korean_answer_audio_base64}`;
  }
  return "";
});

const handleFileSelection = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    selectedFile.value = target.files[0];
    error.value = null;
  } else {
    selectedFile.value = null;
  }
};

const processAudio = async () => {
  if (!selectedFile.value) return;
  
  store.commit("sttModule/CLEAR_STT_TRANSCRIPTION");
  isLoading.value = true;
  error.value = null;

  try {
    const payload = {
      file: selectedFile.value,
      enableTranslation: enableTranslation.value,
      modelName: selectedModel.value,
    };
    await store.dispatch("sttModule/processAudioFile", payload);

  } catch (err: any) {
    console.error("오디오 처리 실패:", err);
    if (err.response?.data?.detail) {
      error.value = err.response.data.detail;
    } else {
      error.value = err.message || "오디오 처리 중 알 수 없는 오류가 발생했습니다.";
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* Gradio 스타일을 반영한 CSS 변수 */
:root {
  --primary-color: #ff7c00;
  --body-text-color: #2d3748;
  --background-fill-primary: #f7fafc;
  --background-fill-secondary: #ffffff;
  --border-color-accent: #e2e8f0;
  --border-color-primary: #d1d5db;
  --shadow-drop: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --radius: 0.5rem;
  --error-text: #c53030;
  --error-background: #fff5f5;
  --error-border: #fed7d7;
}

.coming-soon-notice {
  margin-top: 0.75rem;
  padding: 0.5rem 0.75rem;
  background-color: #e2e8f0;
  color: #718096;
  border-radius: var(--radius);
  font-size: 0.875rem;
  text-align: center;
}

.stt-tool-container {
  max-width: 90%;
  margin: 2rem auto;
  padding: 2rem;
  background-color: var(--background-fill-primary);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.app-header {
  text-align: center;
  margin-bottom: 2rem;
}

h2 {
  font-size: 2rem;
  font-weight: 600;
  color: var(--body-text-color);
}

.subtitle {
  font-size: 1.1rem;
  color: #718096;
  margin-top: 0.5rem;
}

.panels-wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  /* [추가] 패널들이 같은 높이를 가지도록 정렬 */
  align-items: start;
}

.io-panel {
  background-color: var(--background-fill-secondary);
  border: 1px solid var(--border-color-accent);
  border-radius: var(--radius);
  box-shadow: var(--shadow-drop);
  /* [추가] 패널 내부 레이아웃을 flex로 설정하여 높이 관리 */
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel-title {
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: uppercase;
  color: #a0aec0;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid var(--border-color-accent);
  /* [수정] flex 아이템이 수축하지 않도록 설정 */
  flex-shrink: 0;
}

.panel-content {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  /* [추가] 내용이 많아지면 스크롤되도록 설정 */
  flex-grow: 1;
  overflow-y: auto;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.form-group label {
  font-weight: 500;
  color: var(--body-text-color);
}
.custom-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color-primary);
  border-radius: var(--radius);
  background-color: var(--background-fill-secondary);
  font-size: 1rem;
  cursor: pointer;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a0aec0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1.2em 1.2em;
}
.custom-select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(255, 124, 0, 0.2);
}

.file-upload-box {
  border: 2px dashed var(--border-color-primary);
  border-radius: var(--radius);
  padding: 2rem;
  text-align: center;
  position: relative;
  cursor: pointer;
  background-color: var(--background-fill-primary);
  transition: background-color 0.2s;
}

.file-upload-box:hover {
  background-color: #edf2f7;
}

.file-upload-box.has-file {
  border-style: solid;
  border-color: var(--primary-color);
}

#audio-file-input {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  opacity: 0;
  cursor: pointer;
}

.file-placeholder, .file-name {
  color: #718096;
}
.file-name {
  font-weight: 500;
  color: var(--primary-color);
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
}
.checkbox-wrapper input[type="checkbox"] {
  height: 1rem;
  width: 1rem;
  accent-color: var(--primary-color);
  cursor: pointer;
}
.checkbox-wrapper label {
  cursor: pointer;
  color: var(--body-text-color);
}

.action-button {
  background-color: #e66f00;
  color: white;
  border: none;
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: background-color 0.2s;
  box-shadow: var(--shadow-drop);
}

.action-button:hover:not(:disabled) {
  background-color: #e66f00;
}

.action-button:disabled {
  cursor: not-allowed;
}

/* 출력 패널 스타일 */
.loading-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: #718096;
  min-height: 200px;
}
.spinner {
  width: 2rem;
  height: 2rem;
  border: 4px solid var(--border-color-primary);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

.output-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a0aec0;
  min-height: 200px;
}

.result-display-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.result-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.result-group label {
  font-weight: 500;
  color: var(--body-text-color);
}
.result-group pre {
  background-color: var(--background-fill-primary);
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  border: 1px solid var(--border-color-accent);
  white-space: pre-wrap;
  word-wrap: break-word;
  font-size: 0.9rem;
  color: var(--body-text-color);
  max-height: 200px;
  overflow-y: auto;
}
.result-group audio {
  width: 100%;
  margin-top: 0.5rem;
}
.error-message-box {
  background-color: var(--error-background);
  color: var(--error-text);
  border: 1px solid var(--error-border);
  padding: 1rem;
  border-radius: var(--radius);
}
.korean-translation-box {
  margin-top: 0.5rem;
  background-color: #f0f9ff !important; /* 밝은 파란색 배경 */
  border: 1px solid #bae6fd !important; /* 파란색 계열 테두리 */
  color: #0c4a6e !important; /* 어두운 파란색 글씨 */
}
.korean-translation-box::before {
  content: '한국어 번역';
  display: block;
  font-size: 0.75rem;
  font-weight: bold;
  color: #0369a1;
  margin-bottom: 0.25rem;
}
</style>

