/* eslint-disable prefer-const -- 他ファイル(ui-controller.js / app-init.js)から再代入されるグローバル変数 */
let currentMode = 'normal';
let isGenerating = false;
let isCancelled = false;
let workflowEditorInitialized = false;
let i2iUploadedFileNames = [];
let i2iloopUploadedFileNames = [];
let i2iangleUploadedFileNames = [];
let i2ilayerUploadedFileNames = [];
let upscaleloopUploadedFileNames = [];
let rembgloopUploadedFileNames = [];
/* eslint-enable prefer-const */
function showCancelButton(mode) {
    const btnId = 'btnCancel' + mode.charAt(0).toUpperCase() + mode.slice(1);
    const btn = $(btnId);
    if (btn) btn.style.display = 'block';
}
function hideCancelButton(mode) {
    const btnId = 'btnCancel' + mode.charAt(0).toUpperCase() + mode.slice(1);
    const btn = $(btnId);
    if (btn) btn.style.display = 'none';
}
function setGenerateButtonGenerating(mode, generating) {
    const btnId = 'btnGenerate' + mode.charAt(0).toUpperCase() + mode.slice(1);
    const btn = $(btnId);
    if (!btn) return;
    if (generating) {
        btn.classList.add('generating');
        btn.dataset.originalText = btn.textContent;
        btn.textContent = I18nManager.t('status.generating');
    } else {
        btn.classList.remove('generating');
        btn.textContent = btn.dataset.originalText || I18nManager.t('config.generate');
    }
}
function cancelGeneration() {
    if (isGenerating) {
        isCancelled = true;
        $('generationStatus').textContent = I18nManager.t('status.cancelling');
        $('generationStatus').style.color = '#ff9800';
    }
}
function normalizeImageSize(inputElement) {
    let value = parseInt(inputElement.value) || 512;
    if (value < 512) value = 512;
    value = Math.round(value / 8) * 8;
    inputElement.value = value;
}
let generationTimes = [];
function updateGenerationTimeStats(timeMs) {
    generationTimes.push(timeMs);
    const avg = Math.round(generationTimes.reduce((a, b) => a + b, 0) / generationTimes.length);
    $('generationTimeStats').textContent = I18nManager.t('status.avgTime')
        .replace('{avg}', avg)
        .replace('{count}', generationTimes.length);
}
function resetGenerationTimeStats() {
    generationTimes = [];
    $('generationTimeStats').textContent = '-';
}
function generateImageNormal() {
    generateImage(parseInt($('normalGenerateCount').value) || 1);
}
async function generateImageLoop() {
    const positivePrompts = $('loopPositivePrompts')
        .value.trim()
        .split('\n')
        .filter((p) => p.trim());
    const negativePrompts = $('loopNegativePrompts').value.trim().split('\n');
    const position = document.querySelector('input[name="loopPromptPosition"]:checked').value;
    const basePositive = getRawPromptText();
    const baseNegative = getRawNegativePromptText();
    if (positivePrompts.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.enterPositivePrompt'));
        return;
    }
    generateImageLoopExec(positivePrompts, negativePrompts, position, basePositive, baseNegative);
}
function generateImageWildcard() {
    generateImageWildcardExec(parseInt($('wildcardGenerateCount').value) || 1);
}
function generateImageI2I() {
    generateImageI2IExec(parseInt($('i2iGenerateCount').value) || 1);
}
async function generateImageI2ILoop() {
    const positivePrompts = $('i2iloopPositivePrompts')
        .value.trim()
        .split('\n')
        .filter((p) => p.trim());
    const negativePrompts = $('i2iloopNegativePrompts').value.trim().split('\n');
    const position = document.querySelector('input[name="i2iloopPromptPosition"]:checked').value;
    const basePositive = getRawPromptText();
    const baseNegative = getRawNegativePromptText();
    if (positivePrompts.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.enterPositivePrompt'));
        return;
    }
    if (i2iloopUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    generateImageI2ILoopExec(positivePrompts, negativePrompts, position, basePositive, baseNegative);
}
async function loadObjectInfo() {
    try {
        const response = await fetch(comfyUIUrls.objectInfoOnly);
        if (!response.ok) return;
        const objectInfo = await response.json();
        comfyObjectInfoList = Object.keys(objectInfo);
        await objectInfoRepository.saveObjectInfo(objectInfo);
        refreshUpscalerModelOptions(objectInfo);
    } catch (error) {
        console.error('ObjectInfo load error:', error);
    }
}
async function generateImage(count) {
    if (isGenerating) return;
    isGenerating = true;
    isCancelled = false;
    count = count || 1;
    showCancelButton('normal');
    setGenerateButtonGenerating('normal', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('T2I');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'T2I' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const width = parseInt($('width').value);
        const height = parseInt($('height').value);
        const baseSeed = parseInt($('seed').value);
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 1)
            .replace('{total}', count);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        for (let i = 0; i < count; i++) {
            if (isCancelled) {
                $('generationStatus').textContent = I18nManager.t('status.cancelled');
                $('generationStatus').style.color = '#ff9800';
                break;
            }
            const prompt = await getProcessedPromptForGeneration();
            const negativePrompt = await getProcessedNegativePromptForGeneration();
            const currentSeed = baseSeed === -1 ? Math.floor(Math.random() * 0xffffffff) : baseSeed + i;
            $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
                .replace('{current}', i + 1)
                .replace('{total}', count);
            const requestData = {
                prompt: prompt,
                negative_prompt: negativePrompt,
                seed: currentSeed,
                width: width,
                height: height,
            };
            const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'T2I');
            generatorLogger.debug('Generated Workflow JSON:', JSON.stringify(workflow, null, 2));
            const startTime = performance.now();
            const result = await executeWorkflow(workflow);
            const endTime = performance.now();
            const genTime = Math.round(endTime - startTime);
            updateGenerationTimeStats(genTime);
            DashboardUI.recordGeneration('T2I', genTime, prompt);
            if (result && result.image) {
                const historyConfig = [
                    { fieldId: 'prompt', text: getRawPromptText() },
                    { fieldId: 'negative_prompt', text: getRawNegativePromptText() },
                ];
                displayGeneratedImage(result.image, i + 1, prompt, historyConfig);
            }
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('normal');
        setGenerateButtonGenerating('normal', false);
    }
}
async function generateImageLoopExec(positivePrompts, negativePrompts, position, basePositive, baseNegative) {
    if (isGenerating) return;
    isGenerating = true;
    isCancelled = false;
    showCancelButton('loop');
    setGenerateButtonGenerating('loop', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('T2I');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'T2I' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const width = parseInt($('width').value);
        const height = parseInt($('height').value);
        const baseSeed = parseInt($('seed').value);
        const total = Math.max(positivePrompts.length, negativePrompts.length);
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 0)
            .replace('{total}', total);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        for (let i = 0; i < total; i++) {
            if (isCancelled) {
                $('generationStatus').textContent = I18nManager.t('status.cancelled');
                $('generationStatus').style.color = '#ff9800';
                break;
            }
            const currentSeed = baseSeed === -1 ? Math.floor(Math.random() * 0xffffffff) : baseSeed + i;
            let positive = positivePrompts[i] || '';
            let negative = negativePrompts[i] || '';
            if (position === 'start' && basePositive) {
                positive = positive + '\n' + basePositive;
            } else if (position === 'end' && basePositive) {
                positive = basePositive + ', ' + positive;
            }
            if (position === 'start' && baseNegative) {
                negative = negative + '\n' + baseNegative;
            } else if (position === 'end' && baseNegative) {
                negative = baseNegative + ', ' + negative;
            }
            positive = await processPromptWithWildcard(positive.trim());
            negative = await processPromptWithWildcard(negative.trim());
            $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
                .replace('{current}', i + 1)
                .replace('{total}', total);
            const requestData = {
                prompt: positive,
                negative_prompt: negative,
                seed: currentSeed,
                width: width,
                height: height,
            };
            const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'T2I');
            generatorLogger.debug('Generated Workflow JSON:', JSON.stringify(workflow, null, 2));
            const startTime = performance.now();
            const result = await executeWorkflow(workflow);
            const endTime = performance.now();
            const genTime = Math.round(endTime - startTime);
            updateGenerationTimeStats(genTime);
            DashboardUI.recordGeneration('T2I_Loop', genTime, positive);
            if (result && result.image) {
                const historyConfig = [
                    { fieldId: 'loopPositivePrompts', text: $('loopPositivePrompts')?.value?.trim() },
                    { fieldId: 'loopNegativePrompts', text: $('loopNegativePrompts')?.value?.trim() },
                ];
                displayGeneratedImage(result.image, i + 1, positive, historyConfig);
            }
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('loop');
        setGenerateButtonGenerating('loop', false);
    }
}
async function generateImageWildcardExec(count) {
    if (isGenerating) return;
    isGenerating = true;
    isCancelled = false;
    showCancelButton('wildcard');
    setGenerateButtonGenerating('wildcard', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('T2I');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'T2I' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const width = parseInt($('width').value);
        const height = parseInt($('height').value);
        const baseSeed = parseInt($('seed').value);
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 1)
            .replace('{total}', count);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        for (let i = 0; i < count; i++) {
            if (isCancelled) {
                $('generationStatus').textContent = I18nManager.t('status.cancelled');
                $('generationStatus').style.color = '#ff9800';
                break;
            }
            const prompt = await getProcessedPromptForGeneration();
            const negativePrompt = await getProcessedNegativePromptForGeneration();
            const currentSeed = baseSeed === -1 ? Math.floor(Math.random() * 0xffffffff) : baseSeed + i;
            $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
                .replace('{current}', i + 1)
                .replace('{total}', count);
            const requestData = {
                prompt: prompt,
                negative_prompt: negativePrompt,
                seed: currentSeed,
                width: width,
                height: height,
            };
            const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'T2I');
            generatorLogger.debug('Generated Workflow JSON:', JSON.stringify(workflow, null, 2));
            const startTime = performance.now();
            const result = await executeWorkflow(workflow);
            const endTime = performance.now();
            const genTime = Math.round(endTime - startTime);
            updateGenerationTimeStats(genTime);
            DashboardUI.recordGeneration('T2I', genTime, prompt);
            if (result && result.image) {
                const historyConfig = [
                    { fieldId: 'prompt', text: getRawPromptText() },
                    { fieldId: 'negative_prompt', text: getRawNegativePromptText() },
                ];
                displayGeneratedImage(result.image, i + 1, prompt, historyConfig);
            }
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('wildcard');
        setGenerateButtonGenerating('wildcard', false);
    }
}
async function executeWorkflow(workflow) {
    const result = await comfyui_put_queue_v2(workflow);
    if (!result) throw new Error('No response from ComfyUI');
    if (result.error) {
        throw new Error(result.message || 'Unknown error');
    }
    return { image: result };
}
async function executeWorkflowAllImages(workflow) {
    const result = await comfyui_put_queue_all_images_v2(workflow);
    if (result.error) throw new Error(result.message || 'Unknown error');
    return { images: result.images };
}
async function uploadImageToComfyUI(file) {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('overwrite', 'true');
    const response = await fetch(comfyUIUrls.upload, {
        method: 'POST',
        body: formData,
    });
    if (!response.ok) throw new Error(I18nManager.t('toast.uploadFailed'));
    const result = await response.json();
    return result.name;
}
function setupI2IImageUpload(inputId, previewId, areaId, getFileNames, setFileNames, countId) {
    const input = $(inputId);
    const preview = $(previewId);
    const area = $(areaId);
    area.addEventListener('click', () => input.click());
    area.addEventListener('dragover', (e) => {
        e.preventDefault();
        preview.classList.add('dragover');
    });
    area.addEventListener('dragleave', () => preview.classList.remove('dragover'));
    area.addEventListener('drop', async (e) => {
        e.preventDefault();
        preview.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
        if (files.length > 0) await handleI2IImageFiles(files, preview, getFileNames, setFileNames, countId);
    });
    input.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) await handleI2IImageFiles(files, preview, getFileNames, setFileNames, countId);
    });
}
async function handleI2IImageFiles(files, preview, getFileNames, setFileNames, countId) {
    const currentNames = getFileNames();
    const uploadPromises = files.map(async (file) => {
        try {
            const uploadedName = await uploadImageToComfyUI(file);
            return { name: uploadedName, file: file };
        } catch (error) {
            createToastError(I18nManager.t('toast.uploadError'), I18nManager.t('toast.uploadFailed'));
            return null;
        }
    });
    const results = await Promise.all(uploadPromises);
    const successfulUploads = results.filter((r) => r !== null);
    if (successfulUploads.length === 0) {
        preview.innerHTML = '<div class="i2i-image-placeholder">' + I18nManager.t('status.uploadError') + '</div>';
        return;
    }
    const newNames = [...currentNames, ...successfulUploads.map((r) => r.name)];
    setFileNames(newNames);
    updateI2IPreview(
        preview,
        successfulUploads.map((r) => r.file),
        newNames,
        getFileNames,
        setFileNames,
        countId
    );
    updateI2IImageCount(countId, newNames.length);
}
function updateI2IPreview(preview, newFiles, allNames, getFileNames, setFileNames, countId) {
    if (allNames.length === 0) {
        preview.innerHTML = '<div class="i2i-image-placeholder">' + I18nManager.t('status.dropImageHint') + '</div>';
        preview.classList.remove('has-image');
        return;
    }
    const placeholder = preview.querySelector('.i2i-image-placeholder');
    if (placeholder) placeholder.remove();
    newFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'i2i-preview-item';
            itemDiv.innerHTML = `
<img src="${e.target.result}" alt="input image">
<button class="i2i-preview-remove" data-index="${allNames.length - newFiles.length + index}">&times;</button>
`;
            itemDiv.querySelector('.i2i-preview-remove').addEventListener('click', (ev) => {
                ev.stopPropagation();
                const idx = parseInt(ev.target.dataset.index);
                const names = getFileNames();
                names.splice(idx, 1);
                setFileNames(names);
                rebuildI2IPreview(preview, getFileNames, setFileNames, countId);
            });
            preview.appendChild(itemDiv);
        };
        reader.readAsDataURL(file);
    });
    preview.classList.add('has-image');
}
function rebuildI2IPreview(preview, getFileNames, setFileNames, countId) {
    const names = getFileNames();
    preview.innerHTML = '';
    if (names.length === 0) {
        preview.innerHTML = '<div class="i2i-image-placeholder">' + I18nManager.t('status.dropImageHint') + '</div>';
        preview.classList.remove('has-image');
    } else {
        names.forEach((name, idx) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'i2i-preview-item';
            const imgUrl = comfyUIUrls.view + '?filename=' + encodeURIComponent(name) + '&type=input';
            itemDiv.innerHTML = `
<img src="${imgUrl}" alt="input image">
<button class="i2i-preview-remove" data-index="${idx}">&times;</button>
`;
            itemDiv.querySelector('.i2i-preview-remove').addEventListener('click', (ev) => {
                ev.stopPropagation();
                const names = getFileNames();
                names.splice(idx, 1);
                setFileNames(names);
                rebuildI2IPreview(preview, getFileNames, setFileNames, countId);
            });
            preview.appendChild(itemDiv);
        });
        preview.classList.add('has-image');
    }
    updateI2IImageCount(countId, names.length);
}
function updateI2IImageCount(countId, count) {
    const countEl = $(countId);
    if (countEl) {
        countEl.textContent = count > 0 ? `(${count}${I18nManager.t('common.imageCount')})` : '';
    }
}
// I2IとI2Iレイヤーで違う部分だけをまとめたもの。生成の流れはgenerateImageI2IExecを共用する
const I2I_MODES = {
    normal: {
        workflowType: 'I2I',
        buttonKey: 'i2I',
        getFileNames: () => i2iUploadedFileNames,
        getPrompt: () => getProcessedPromptForGeneration(),
        execute: (workflow) => executeWorkflow(workflow),
        display: (result, index, prompt) => {
            displayGeneratedImage(result.image, index, prompt, [
                { fieldId: 'prompt', text: getRawPromptText() },
                { fieldId: 'negative_prompt', text: getRawNegativePromptText() },
            ]);
        },
    },
    layer: {
        workflowType: 'I2I_Layer',
        buttonKey: 'i2ILayer',
        getFileNames: () => i2ilayerUploadedFileNames,
        getPrompt: async () => buildLayerPrompt(await processPromptWithWildcard($('i2ilayerPrompt').value.trim())),
        getExtraRequestData: () => ({ layerMegapixels: parseFloat($('i2ilayerMegapixels').value) }),
        execute: (workflow) => executeWorkflowAllImages(workflow),
        display: (result, index, prompt) => {
            const historyConfig = [{ fieldId: 'i2ilayerPrompt', text: $('i2ilayerPrompt').value.trim() }];
            // 新しい画像ほど上に並ぶため、後ろのレイヤーから追加して「全体、レイヤー1、レイヤー2…」の順にする。
            // 透過を保つため、画像へのプロンプト書き込みはしない
            for (let layer = result.images.length - 1; layer >= 0; layer--) {
                const history = layer === 0 ? historyConfig : null;
                displayGeneratedImage(result.images[layer], `${index}-${layer}`, prompt, history, true);
            }
        },
    },
};
async function generateImageI2IExec(countPerImage, mode = I2I_MODES.normal) {
    if (isGenerating) return;
    const uploadedFileNames = mode.getFileNames();
    if (uploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    isGenerating = true;
    isCancelled = false;
    countPerImage = countPerImage || 1;
    showCancelButton(mode.buttonKey);
    setGenerateButtonGenerating(mode.buttonKey, true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType(mode.workflowType);
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: mode.workflowType });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const width = parseInt($('width').value);
        const height = parseInt($('height').value);
        const baseSeed = parseInt($('seed').value);
        const totalImages = uploadedFileNames.length;
        const totalGenerations = totalImages * countPerImage;
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 1)
            .replace('{total}', totalGenerations);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        let generationIndex = 0;
        for (let imgIdx = 0; imgIdx < totalImages; imgIdx++) {
            const uploadFileName = uploadedFileNames[imgIdx];
            for (let i = 0; i < countPerImage; i++) {
                if (isCancelled) {
                    $('generationStatus').textContent = I18nManager.t('status.cancelled');
                    $('generationStatus').style.color = '#ff9800';
                    break;
                }
                const prompt = await mode.getPrompt();
                const negativePrompt = await getProcessedNegativePromptForGeneration();
                const currentSeed =
                    baseSeed === -1 ? Math.floor(Math.random() * 0xffffffff) : baseSeed + generationIndex;
                generationIndex++;
                $('generationStatus').textContent = I18nManager.t('status.generatingWithImage')
                    .replace('{current}', generationIndex)
                    .replace('{total}', totalGenerations)
                    .replace('{imgCurrent}', imgIdx + 1)
                    .replace('{imgTotal}', totalImages);
                const requestData = {
                    prompt: prompt,
                    negative_prompt: negativePrompt,
                    seed: currentSeed,
                    width: width,
                    height: height,
                    uploadFileName: uploadFileName,
                    ...mode.getExtraRequestData?.(),
                };
                const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, mode.workflowType);
                generatorLogger.debug(
                    `Generated ${mode.workflowType} Workflow JSON:`,
                    JSON.stringify(workflow, null, 2)
                );
                const startTime = performance.now();
                const result = await mode.execute(workflow);
                const endTime = performance.now();
                const genTime = Math.round(endTime - startTime);
                updateGenerationTimeStats(genTime);
                DashboardUI.recordGeneration(mode.workflowType, genTime, prompt);
                if (result) mode.display(result, generationIndex, prompt);
            }
            if (isCancelled) break;
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton(mode.buttonKey);
        setGenerateButtonGenerating(mode.buttonKey, false);
    }
}
async function generateImageI2ILayer() {
    if (!buildLayerPrompt($('i2ilayerPrompt').value)) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.enterLayerPrompt'));
        return;
    }
    await generateImageI2IExec(1, I2I_MODES.layer);
}
async function generateImageI2ILoopExec(positivePrompts, negativePrompts, position, basePositive, baseNegative) {
    if (isGenerating) return;
    if (i2iloopUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    isGenerating = true;
    isCancelled = false;
    showCancelButton('i2ILoop');
    setGenerateButtonGenerating('i2ILoop', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('I2I');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'I2I' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const width = parseInt($('width').value);
        const height = parseInt($('height').value);
        const baseSeed = parseInt($('seed').value);
        const promptCount = Math.max(positivePrompts.length, negativePrompts.length);
        const imageCount = i2iloopUploadedFileNames.length;
        const total = imageCount * promptCount;
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 0)
            .replace('{total}', total);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        let generationIndex = 0;
        for (let imgIdx = 0; imgIdx < imageCount; imgIdx++) {
            const uploadFileName = i2iloopUploadedFileNames[imgIdx];
            for (let i = 0; i < promptCount; i++) {
                if (isCancelled) {
                    $('generationStatus').textContent = I18nManager.t('status.cancelled');
                    $('generationStatus').style.color = '#ff9800';
                    break;
                }
                const currentSeed =
                    baseSeed === -1 ? Math.floor(Math.random() * 0xffffffff) : baseSeed + generationIndex;
                let positive = positivePrompts[i] || '';
                let negative = negativePrompts[i] || '';
                if (position === 'start' && basePositive) {
                    positive = positive + '\n' + basePositive;
                } else if (position === 'end' && basePositive) {
                    positive = basePositive + ', ' + positive;
                }
                if (position === 'start' && baseNegative) {
                    negative = negative + '\n' + baseNegative;
                } else if (position === 'end' && baseNegative) {
                    negative = baseNegative + ', ' + negative;
                }
                positive = await processPromptWithWildcard(positive.trim());
                negative = await processPromptWithWildcard(negative.trim());
                generationIndex++;
                $('generationStatus').textContent = I18nManager.t('status.generatingWithImage')
                    .replace('{current}', generationIndex)
                    .replace('{total}', total)
                    .replace('{imgCurrent}', imgIdx + 1)
                    .replace('{imgTotal}', imageCount);
                const requestData = {
                    prompt: positive,
                    negative_prompt: negative,
                    seed: currentSeed,
                    width: width,
                    height: height,
                    uploadFileName: uploadFileName,
                };
                const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'I2I');
                generatorLogger.debug('Generated I2I Loop Workflow JSON:', JSON.stringify(workflow, null, 2));
                const startTime = performance.now();
                const result = await executeWorkflow(workflow);
                const endTime = performance.now();
                const genTime = Math.round(endTime - startTime);
                updateGenerationTimeStats(genTime);
                DashboardUI.recordGeneration('I2I_Loop', genTime, positive);
                if (result && result.image) {
                    const historyConfig = [
                        { fieldId: 'i2iloopPositivePrompts', text: $('i2iloopPositivePrompts')?.value?.trim() },
                        { fieldId: 'i2iloopNegativePrompts', text: $('i2iloopNegativePrompts')?.value?.trim() },
                    ];
                    displayGeneratedImage(result.image, generationIndex, positive, historyConfig);
                }
            }
            if (isCancelled) break;
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('i2ILoop');
        setGenerateButtonGenerating('i2ILoop', false);
    }
}
async function generateImageI2IAngle() {
    const anglePrompts = $('i2ianglePrompts')
        .value.trim()
        .split('\n')
        .filter((p) => p.trim());
    if (anglePrompts.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.enterAnglePrompt'));
        return;
    }
    if (i2iangleUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    generateImageI2IAngleExec(anglePrompts);
}
async function generateImageI2IAngleExec(anglePrompts) {
    if (isGenerating) return;
    if (i2iangleUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    isGenerating = true;
    isCancelled = false;
    showCancelButton('i2IAngle');
    setGenerateButtonGenerating('i2IAngle', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('I2I_Angle');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'I2I_Angle' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const width = parseInt($('width').value);
        const height = parseInt($('height').value);
        const baseSeed = parseInt($('seed').value);
        const imageCount = i2iangleUploadedFileNames.length;
        const angleCount = anglePrompts.length;
        const total = imageCount * angleCount;
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 0)
            .replace('{total}', total);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        let generationIndex = 0;
        for (let imgIdx = 0; imgIdx < imageCount; imgIdx++) {
            const uploadFileName = i2iangleUploadedFileNames[imgIdx];
            for (let i = 0; i < angleCount; i++) {
                if (isCancelled) {
                    $('generationStatus').textContent = I18nManager.t('status.cancelled');
                    $('generationStatus').style.color = '#ff9800';
                    break;
                }
                const currentSeed =
                    baseSeed === -1 ? Math.floor(Math.random() * 0xffffffff) : baseSeed + generationIndex;
                const anglePrompt = anglePrompts[i].trim();
                const prompt = await getProcessedPromptForGeneration();
                const negativePrompt = await getProcessedNegativePromptForGeneration();
                generationIndex++;
                $('generationStatus').textContent = I18nManager.t('status.generatingWithImage')
                    .replace('{current}', generationIndex)
                    .replace('{total}', total)
                    .replace('{imgCurrent}', imgIdx + 1)
                    .replace('{imgTotal}', imageCount);
                const requestData = {
                    prompt: prompt,
                    negative_prompt: negativePrompt,
                    seed: currentSeed,
                    width: width,
                    height: height,
                    uploadFileName: uploadFileName,
                    anglePrompt: anglePrompt,
                };
                const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'I2I_Angle');
                generatorLogger.debug('Generated I2I Angle Workflow JSON:', JSON.stringify(workflow, null, 2));
                const startTime = performance.now();
                const result = await executeWorkflow(workflow);
                const endTime = performance.now();
                const genTime = Math.round(endTime - startTime);
                updateGenerationTimeStats(genTime);
                DashboardUI.recordGeneration('I2I_Angle', genTime, prompt);
                if (result && result.image) {
                    const historyConfig = [{ fieldId: 'i2ianglePrompts', text: $('i2ianglePrompts')?.value?.trim() }];
                    displayGeneratedImage(result.image, generationIndex, `${prompt} [${anglePrompt}]`, historyConfig);
                }
            }
            if (isCancelled) break;
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('i2IAngle');
        setGenerateButtonGenerating('i2IAngle', false);
    }
}
function generateImageT2A() {
    generateImageT2AExec(parseInt($('t2aGenerateCount').value) || 1);
}
async function generateImageT2AExec(count) {
    if (isGenerating) return;
    isGenerating = true;
    isCancelled = false;
    count = count || 1;
    showCancelButton('t2A');
    setGenerateButtonGenerating('t2A', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('T2A');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'T2A' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const tags = $('t2aTags').value.trim();
        const lyrics = $('t2aLyrics').value.trim();
        const baseSeed = parseInt($('t2aSeed').value);
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 1)
            .replace('{total}', count);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        for (let i = 0; i < count; i++) {
            if (isCancelled) {
                $('generationStatus').textContent = I18nManager.t('status.cancelled');
                $('generationStatus').style.color = '#ff9800';
                break;
            }
            const currentSeed = baseSeed === -1 ? Math.floor(Math.random() * 0xffffffff) : baseSeed + i;
            $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
                .replace('{current}', i + 1)
                .replace('{total}', count);
            const requestData = { prompt: tags, negative_prompt: '', seed: currentSeed, lyrics_prompt: lyrics };
            const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'T2A');
            generatorLogger.debug('Generated T2A Workflow JSON:', JSON.stringify(workflow, null, 2));
            const startTime = performance.now();
            const result = await executeWorkflowAudio(workflow);
            const endTime = performance.now();
            const genTime = Math.round(endTime - startTime);
            updateGenerationTimeStats(genTime);
            DashboardUI.recordGeneration('T2A', genTime, tags);
            if (result && result.audio) {
                displayGeneratedAudio(result.audio, i + 1, tags);
                if (typeof promptHistoryManager !== 'undefined') {
                    const historyFields = [
                        { fieldId: 't2aTags', text: $('t2aTags')?.value?.trim() },
                        { fieldId: 't2aLyrics', text: $('t2aLyrics')?.value?.trim() },
                    ];
                    for (const cfg of historyFields) {
                        if (cfg.text) {
                            await promptHistoryManager.saveToHistory(cfg.fieldId, cfg.text);
                            await promptHistoryManager.addAudioToHistory(cfg.fieldId, cfg.text, result.audio);
                        }
                    }
                }
            }
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('t2A');
        setGenerateButtonGenerating('t2A', false);
    }
}
async function executeWorkflowAudio(workflow) {
    const result = await comfyui_execute_and_wait_v2(workflow);
    if (result.error) throw new Error(result.message || 'Unknown error');
    for (const nodeId in result.outputs) {
        const nodeOutput = result.outputs[nodeId];
        if (nodeOutput.audio && nodeOutput.audio.length > 0) {
            const audioData = nodeOutput.audio[0];
            const params = new URLSearchParams({
                filename: audioData.filename,
                subfolder: audioData.subfolder || '',
                type: audioData.type || 'output',
            });
            return { audio: comfyUIUrls.view + '?' + params.toString() };
        }
        if (nodeOutput.images && nodeOutput.images.length > 0) {
            const imgData = nodeOutput.images[0];
            if (
                imgData.filename &&
                (imgData.filename.endsWith('.mp3') ||
                    imgData.filename.endsWith('.wav') ||
                    imgData.filename.endsWith('.flac'))
            ) {
                const params = new URLSearchParams({
                    filename: imgData.filename,
                    subfolder: imgData.subfolder || '',
                    type: imgData.type || 'output',
                });
                return { audio: comfyUIUrls.view + '?' + params.toString() };
            }
        }
    }
    throw new Error('No audio output found');
}
function displayGeneratedAudio(audioUrl, index, prompt) {
    var container = $('generatedImageContainer');
    var placeholder = $('noImagePlaceholder');
    if (placeholder) placeholder.style.display = 'none';
    var item = document.createElement('div');
    item.className = 'generated-audio-item';
    var audioLabel = document.createElement('div');
    audioLabel.className = 'generated-audio-label';
    audioLabel.textContent = '#' + (index || 1) + ' - ' + prompt.substring(0, 80) + (prompt.length > 80 ? '...' : '');
    var audio = document.createElement('audio');
    audio.controls = true;
    audio.className = 'generated-audio-player';
    audio.src = audioUrl;
    var bottomRow = document.createElement('div');
    bottomRow.className = 'generated-audio-bottom';
    var timestamp = new Date().toLocaleTimeString('ja-JP');
    var info = document.createElement('span');
    info.className = 'generated-audio-time';
    info.textContent = timestamp;
    var downloadBtn = document.createElement('button');
    downloadBtn.className = 'generated-audio-dl';
    downloadBtn.textContent = 'DL';
    downloadBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        downloadAudio(audioUrl, index);
    });
    bottomRow.appendChild(info);
    bottomRow.appendChild(downloadBtn);
    item.appendChild(audioLabel);
    item.appendChild(audio);
    item.appendChild(bottomRow);
    container.insertBefore(item, container.firstChild);
}
async function downloadAudio(audioUrl, index) {
    try {
        var response = await fetch(audioUrl);
        var blob = await response.blob();
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        var timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        a.download = 'generated_audio_' + timestamp + '_' + (index || 1) + '.mp3';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Audio download error:', error);
    }
}
function generateImageUpscaleLoop() {
    if (upscaleloopUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    generateImageUpscaleLoopExec();
}
async function generateImageUpscaleLoopExec() {
    if (isGenerating) return;
    if (upscaleloopUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    isGenerating = true;
    isCancelled = false;
    showCancelButton('upscaleLoop');
    setGenerateButtonGenerating('upscaleLoop', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('Upscaler');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'Upscaler' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const imageCount = upscaleloopUploadedFileNames.length;
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 0)
            .replace('{total}', imageCount);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        for (let imgIdx = 0; imgIdx < imageCount; imgIdx++) {
            if (isCancelled) {
                $('generationStatus').textContent = I18nManager.t('status.cancelled');
                $('generationStatus').style.color = '#ff9800';
                break;
            }
            const uploadFileName = upscaleloopUploadedFileNames[imgIdx];
            $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
                .replace('{current}', imgIdx + 1)
                .replace('{total}', imageCount);
            const requestData = {
                uploadFileName: uploadFileName,
                upscaleModelName: getSelectedUpscalerModel(),
            };
            const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'Upscaler');
            generatorLogger.debug('Generated Upscale Loop Workflow JSON:', JSON.stringify(workflow, null, 2));
            const startTime = performance.now();
            const result = await executeWorkflow(workflow);
            const endTime = performance.now();
            const genTime = Math.round(endTime - startTime);
            updateGenerationTimeStats(genTime);
            DashboardUI.recordGeneration('Upscale', genTime, null);
            if (result && result.image) {
                const historyConfig = [];
                displayGeneratedImage(result.image, imgIdx + 1, 'Upscale: ' + uploadFileName, historyConfig);
            }
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('upscaleLoop');
        setGenerateButtonGenerating('upscaleLoop', false);
    }
}
function generateImageRembgLoop() {
    if (rembgloopUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    generateImageRembgLoopExec();
}
async function generateImageRembgLoopExec() {
    if (isGenerating) return;
    if (rembgloopUploadedFileNames.length === 0) {
        createToastError(I18nManager.t('toast.inputError'), I18nManager.t('toast.uploadImage'));
        return;
    }
    isGenerating = true;
    isCancelled = false;
    showCancelButton('rembgLoop');
    setGenerateButtonGenerating('rembgLoop', true);
    try {
        const baseWorkflow = await comfyUIWorkflowRepository.getEnabledWorkflowByType('REMBG');
        if (!baseWorkflow) {
            ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NOT_FOUND, { workflowType: 'REMBG' });
            $('generationStatus').textContent = I18nManager.t('status.workflowNotSet');
            $('generationStatus').style.color = '#f44336';
            return;
        }
        const imageCount = rembgloopUploadedFileNames.length;
        $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
            .replace('{current}', 0)
            .replace('{total}', imageCount);
        $('generationStatus').style.color = '#ff9800';
        resetGenerationTimeStats();
        for (let imgIdx = 0; imgIdx < imageCount; imgIdx++) {
            if (isCancelled) {
                $('generationStatus').textContent = I18nManager.t('status.cancelled');
                $('generationStatus').style.color = '#ff9800';
                break;
            }
            const uploadFileName = rembgloopUploadedFileNames[imgIdx];
            $('generationStatus').textContent = I18nManager.t('status.generatingProgress')
                .replace('{current}', imgIdx + 1)
                .replace('{total}', imageCount);
            const requestData = { uploadFileName: uploadFileName };
            const workflow = comfyuiReplacePlaceholders(baseWorkflow, requestData, 'REMBG');
            generatorLogger.debug('Generated Rembg Loop Workflow JSON:', JSON.stringify(workflow, null, 2));
            const startTime = performance.now();
            const result = await executeWorkflow(workflow);
            const endTime = performance.now();
            const genTime = Math.round(endTime - startTime);
            updateGenerationTimeStats(genTime);
            DashboardUI.recordGeneration('Rembg', genTime, null);
            if (result && result.image) {
                const historyConfig = [];
                displayGeneratedImage(result.image, imgIdx + 1, 'Rembg: ' + uploadFileName, historyConfig);
            }
        }
        if (!isCancelled) {
            $('generationStatus').textContent = I18nManager.t('status.completed');
            $('generationStatus').style.color = '#4caf50';
        }
    } catch (error) {
        ErrorGuideDialog.showForError(error, { errorDetail: error.message });
        $('generationStatus').textContent = I18nManager.t('status.error');
        $('generationStatus').style.color = '#f44336';
    } finally {
        isGenerating = false;
        isCancelled = false;
        hideCancelButton('rembgLoop');
        setGenerateButtonGenerating('rembgLoop', false);
    }
}
