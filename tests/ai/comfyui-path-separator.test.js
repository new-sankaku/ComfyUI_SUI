import { describe, it, expect, beforeAll } from 'vitest';
import { loadScript } from '../helpers/load-script.js';

// サブフォルダ内のモデル名の区切り文字を、ComfyUIの一覧に合わせて直すことを検証する。
// ComfyUIはWindowsでは "\\"、Linuxでは "/" で一覧を返すため、同じワークフローを両方で使えるようにする。
describe('Workflow value path separator fix', () => {
    let sandbox;
    const winName = 'kandinsky-sr\\kandinsky_image_sr_2.0_int8_convrot.safetensors';
    const unixName = 'kandinsky-sr/kandinsky_image_sr_2.0_int8_convrot.safetensors';

    const objectInfoWith = (options) => ({
        KandinskyImageSRLoader: {
            input: { required: { model: ['COMBO', { options: options }] } },
        },
        KandinskyImageSRUpscale: {
            input: { required: { scale: ['COMBO', { options: ['2x', '4x'] }], creativity: ['INT', {}] } },
        },
    });

    const load = (objectInfo) => {
        const upscaler = loadScript('js/ai/ComfyUI/v2/comfyui-upscaler-model.js', {
            $: () => null,
            document: { addEventListener: () => {}, createElement: () => ({ setAttribute: () => {} }) },
        });
        return loadScript('js/ai/ComfyUI/v2/comfyui-util-v2.js', {
            extractComboOptions: upscaler.extractComboOptions,
            objectInfoRepository: { getObjectInfo: async () => objectInfo },
            document: { addEventListener: () => {} },
            $: () => null,
        });
    };

    const makeWorkflow = (model) => ({
        2: { inputs: { model: model }, class_type: 'KandinskyImageSRLoader' },
        4: { inputs: { scale: '2x', creativity: '4', model: ['2', 0] }, class_type: 'KandinskyImageSRUpscale' },
    });

    beforeAll(() => {
        sandbox = load(objectInfoWith([winName]));
    });

    it('converts "/" to "\\" when ComfyUI runs on Windows', async () => {
        const result = await sandbox.comfyui_fixWorkflowTypes_v2(makeWorkflow(unixName));
        expect(result['2'].inputs.model).toBe(winName);
    });

    it('converts "\\" to "/" when ComfyUI runs on Linux', async () => {
        const linux = load(objectInfoWith([unixName]));
        const result = await linux.comfyui_fixWorkflowTypes_v2(makeWorkflow(winName));
        expect(result['2'].inputs.model).toBe(unixName);
    });

    it('keeps values that are already in the list or have no swapped match', async () => {
        const result = await sandbox.comfyui_fixWorkflowTypes_v2(makeWorkflow('other/missing.safetensors'));
        expect(result['2'].inputs.model).toBe('other/missing.safetensors');
        expect(result['4'].inputs.scale).toBe('2x');
    });

    it('still converts numeric strings and leaves links untouched', async () => {
        const result = await sandbox.comfyui_fixWorkflowTypes_v2(makeWorkflow(unixName));
        expect(result['4'].inputs.creativity).toBe(4);
        expect(result['4'].inputs.model).toEqual(['2', 0]);
    });
});
