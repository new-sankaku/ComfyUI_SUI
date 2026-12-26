// Workflow type definitions
const comfyuiTypes = [
    'T2I',
    'I2I',
    'I2I_Inpaint',
    'I2I_Outpaint',
    'I2I_Text',
    'I2I_Angle',
    'I2I_Layer',
    'REMBG',
    'Upscaler',
    'T2A',
];

// Types that require image upload before processing
const comfyuiImageUploadTypes = new Set([
    'I2I',
    'I2I_Inpaint',
    'I2I_Outpaint',
    'I2I_Text',
    'I2I_Angle',
    'I2I_Layer',
    'REMBG',
    'Upscaler',
]);

function comfyuiRequiresImageUpload(type) {
    return comfyuiImageUploadTypes.has(type);
}

function comfyuiReplacePlaceholders(workflow, requestData, Type = 'T2I') {
    const builder = createWorkflowBuilder(workflow);

    workflowLogger.trace('requestData[seed]', requestData['seed']);

    builder.updateNodesByInputName({
        seed:
            requestData['seed'] === '-1' || requestData['seed'] === '0'
                ? Math.floor(Math.random() * 50000000)
                : requestData['seed'],
        noise_seed:
            requestData['seed'] === '-1' || requestData['seed'] === '0'
                ? Math.floor(Math.random() * 537388471760656)
                : requestData['seed'],
        width: requestData['width'],
        height: requestData['height'],
    });

    const workflowTypeForImage = Type === 'Rembg' ? 'REMBG' : Type;
    if (comfyuiRequiresImageUpload(workflowTypeForImage)) {
        builder.updateNodesByInputName({
            image: requestData['uploadFileName'],
        });
    }

    // model_nameは他のカスタムノードでも使われる入力名のため、
    // updateNodesByInputNameではなくclass_type指定で絞り込む
    if (Type === 'Upscaler' && requestData['upscaleModelName']) {
        builder.updateNodesByType('UpscaleModelLoader', {
            model_name: requestData['upscaleModelName'],
        });
    }

    if (Type === 'I2I_Layer' && requestData['layerMegapixels']) {
        builder.updateNodesByType('ImageScaleToTotalPixels', {
            megapixels: requestData['layerMegapixels'],
        });
    }

    builder.updateValueByTargetValue('%prompt%', requestData['prompt']);
    builder.updateValueByTargetValue('%negative%', requestData['negative_prompt']);
    if (requestData['anglePrompt']) {
        builder.updateValueByTargetValue('%AnglePrompt%', requestData['anglePrompt']);
    }
    if (requestData['lyrics_prompt']) {
        builder.updateValueByTargetValue('%lyrics_prompt%', requestData['lyrics_prompt']);
    }
    builder.replaceDatePlaceholders();

    const newWorkflow = builder.build();
    return newWorkflow;
}

function comfyuiGetValueById(id) {
    const el = $(id);
    if (!el) return '';
    return el.type === 'checkbox' ? el.checked : el.value;
}

var generateFilenameIndex = 0;
function generateFilename() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const milliseconds = String(now.getMilliseconds()).padStart(3, '0');

    var filename = `temp_${year}${month}${day}${hours}${minutes}${seconds}_${milliseconds}_${generateFilenameIndex}.png`;
    generateFilenameIndex++;
    comfyuiLogger.debug('filename:', filename);
    return filename;
}

function getClassTypeOnlyByJson(jsonData) {
    const classTypes = Object.values(jsonData).map((item) => item.class_type);
    return classTypes;
}

function checkWorkflowNodeVsComfyUI(workflowClassTypes) {
    const setB = new Set(comfyObjectInfoList);
    const result = [];

    for (const item of workflowClassTypes) {
        if (!setB.has(item)) {
            result.push(item);
        }
    }
    if (result.length > 0) {
        ErrorGuideDialog.show(ErrorGuideDialog.ERROR_TYPES.WORKFLOW_NODE_MISSING, { missingNodes: result });
        return false;
    } else {
        return true;
    }
}

function notExistsWorkflowNodeVsComfyUI(workflowClassType) {
    const setB = new Set(comfyObjectInfoList);
    if (!setB.has(workflowClassType)) {
        return true;
    } else {
        return false;
    }
}
