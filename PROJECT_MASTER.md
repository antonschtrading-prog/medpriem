# МедПриём — единый источник требований

## Цель
Бесплатный статический сайт GitHub Pages для локальной расшифровки **русской** речи (разговор врача и пациента). Клиническое применение запрещено до верификации точности, безопасности и конфиденциальности.

## Архитектура
- site/: статический интерфейс JavaScript, браузерный Web Worker, локальное декодирование и сегментация 25 с
- model-options.js: реестр моделей и их семейств
- asr-worker.js: Transformers.js / ONNX WASM для Whisper и русской Wav2Vec2 XLSR
- hallucination.js: обнаружение повторов, единичная попытка нового декодирования, предупреждение
- quality.js: проверка медицинских чисел и терминов, WER/CER при наличии эталона
- checkpoint.js: ручной экспорт/импорт промежуточного результата
- tests/: регрессионные тесты; .github/workflows/pages.yml: CI и Pages

## Нефункциональные ограничения
Нет платных API, серверного хранения аудио, публикации записей в GitHub; запрещено загружать идентифицируемые медицинские записи до независимого аудита внешних зависимостей. Safari/iPhone и модели вне Whisper Base/Small не валидированы в работе с реальным аудио.

## Экспериментальная диаризация v0.5 (отдельная ветка)
- Движок: Sherpa-ONNX WASM через classic Web Worker, pyannote segmentation + speaker embeddings + clustering. Внешние runtime/веса требуют загрузки; информация о медицинских данных не отправляется на сервер намеренно, но третьесторонний runtime ещё не прошёл аудит.
- Временная шкала голосов вычисляется из аудио; привязка к тексту пока консервативная на уровне 25-секундных ASR-сегментов. Невозможно честно выдавать точный диалог до получения более точных временных меток ASR.
- Клиническая эксплуатация остаётся запрещённой до верификации точности, конфиденциальности и внешнего runtime.

## Preview 0.8
Последовательная независимая проверка подозрительных интервалов; Whisper → XLSR, XLSR → Small. Основной текст не заменяется; результаты и временные интервалы сохраняются в контрольной точке. Только обезличенные записи.

## Preview 0.9
Экспериментальный браузерный GigaAM v3 RNNT через onnx-asr-web 0.1.3 (MIT), ONNX WASM, закреплённая ревизия весов. Без вымышленных пословных меток. Используются внешние зависимости, только обезличенное аудио до аудита.

## 1.0 experimental
Separate site/preview-v10 preserves 0.9. Five selectable models: GigaAM RNNT/E2E RNNT/E2E CTC, Medium, Turbo Russian. Diarization-JS candidate. No clinical deployment.

Independent alignment: sequential browser CTC acoustic emissions + Viterbi trellis after recognition; no text substitution, reject unsupported alignment, preserve native fallback. Internal CTC aligner is not a selectable recognition model.

## 1.1 benchmark
Separate local-only preview with automatic sequential five-model comparison, common decoded PCM and VAD ranges, worker loading/inference timing, cached same-window review + ROVER suggestions, alignment and diarization, JSON/TXT export. No medical deployment. Normal workflow preserved.

1.1.1 benchmark local recovery: store de-identified transcript checkpoints, SHA-256 source identifier, timing and segmentation; never store the audio itself. Reselect original file for recovery; completed model runs are reused.

## 1.2
Cross-device one-button candidate, GigaAM RNNT primary, bounded E2E RNNT review; native times, no blanket acoustic alignment, conservative speaker labels. WASM baseline, adaptive thread selection only when isolated; GPU not guaranteed. Local checkpoints, no stored audio. Preserve raw words and clinical facts.

## 1.2.1 preview
Approved separate release: preserve 1.2 acoustic engine and checkpoint schema, add postprocessing page with optional pinned local punctuation, medical disagreement flags, evidence-linked protocol editor, manual roles and local DOCX. No overwrite of source checkpoint. No experimental 1.3 acceleration or runtime changes. Only de-identified/public data, not for clinical use.

## Next primary-app cycle: templates and laboratory audio
User approved audio files only; streaming dictation deferred. Separate labs mode uses same ASR, full second pass and no speaker diarization. Extract explicit analyte/value/unit candidates, preserve source and alternate, require confirmation. Generic evidence-linked template field contract; actual Word layout and field mappings await user templates. No guessing missing data or clinical interpretation.
