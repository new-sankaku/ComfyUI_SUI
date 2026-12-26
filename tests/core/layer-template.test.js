import { describe, it, expect, beforeEach } from 'vitest';
import { loadScript } from '../helpers/load-script.js';

describe('layer-template.js', () => {
    let s;
    let fields;

    beforeEach(() => {
        fields = { i2ilayerPrompt: { value: '' }, i2ilayerTemplate: { value: '' } };
        s = loadScript('js/generator/layer-template.js', { $: (id) => fields[id] });
    });

    it('sets the layer count from the number of layer lines', () => {
        const text = s.getLayerTemplateText('subject') + '\nLayer 3: A cat.';
        expect(s.buildLayerPrompt(text)).toBe(
            'Decompose this image into 3 layers with the following specifications:\n\nNumber of layers: 3\n' +
                'Layer 1: The main character.\nLayer 2: The background.\nLayer 3: A cat.'
        );
    });

    it('replaces an outdated count and renumbers the layers', () => {
        const text =
            'Decompose this image into 4 layers with the following specifications:\n\nNumber of layers: 4\nLayer 1: A.\nLayer 3: B,\nmore B.';
        const result = s.buildLayerPrompt(text);
        expect(result).toContain('Number of layers: 2\nLayer 1: A.\nLayer 2: B, more B.');
        expect(result).not.toContain('4');
    });

    it('treats each line as a layer when there are no numbers', () => {
        expect(s.buildLayerPrompt('A sword\n\nBackground')).toContain(
            'Number of layers: 2\nLayer 1: A sword\nLayer 2: Background'
        );
    });

    it('returns an empty string when no layer is described', () => {
        expect(s.buildLayerPrompt('Number of layers: 4')).toBe('');
        expect(s.buildLayerPrompt('Layer 1:')).toBe('');
    });

    it('keeps hand-written text while templates are switched', () => {
        fields.i2ilayerPrompt.value = 'Layer 1: My sword.';
        s.onLayerPromptInput();
        expect(fields.i2ilayerTemplate.value).toBe('custom');

        fields.i2ilayerTemplate.value = 'manga';
        s.onLayerTemplateChange();
        expect(fields.i2ilayerPrompt.value).toBe(s.getLayerTemplateText('manga'));

        fields.i2ilayerTemplate.value = 'custom';
        s.onLayerTemplateChange();
        expect(fields.i2ilayerPrompt.value).toBe('Layer 1: My sword.');
    });

    it('removes the old header when restoring saved text', () => {
        s.restoreLayerPrompt({ i2ilayerPrompt: 'Number of layers: 2\n' + s.getLayerTemplateText('subject') });
        expect(fields.i2ilayerPrompt.value).toBe(s.getLayerTemplateText('subject'));
        expect(fields.i2ilayerTemplate.value).toBe('subject');
    });
});
