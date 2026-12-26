// I2Iレイヤーの「レイヤーの指定」欄とテンプレート。
// 欄には「Layer 1: ...」の行だけを書き、枚数を含む先頭の文は生成時に行数から組み立てる。

const LAYER_TEMPLATE_CUSTOM = 'custom';

// 実際の画像で分解結果を確かめた文だけを載せている。長くすると分解が崩れることがあるため、文を変えたら試し直す
const LAYER_TEMPLATES = {
    illustration: [
        'The main character or main subject, complete, including everything it wears or holds.',
        'Foreground objects and effects around the main subject.',
        'The complete background scenery without the main subject.',
    ],
    subject: ['The main character.', 'The background.'],
    parts: [
        'The front hair and hair accessories.',
        'The face and head, including eyes, nose and mouth.',
        'The clothes and shoes.',
        'The body, arms and legs.',
        'The back hair.',
        'The plain background.',
    ],
    manga: [
        'All speech balloons, caption boxes, text and sound effect lettering.',
        'All manga panels with their artwork.',
        'The blank white page background.',
    ],
    mangaSfx: [
        'All speech balloons and caption boxes with their text.',
        'All hand-drawn sound effect lettering.',
        'All manga panels with their artwork.',
        'The blank white page background.',
    ],
    poster: ['All text and lettering.', 'All illustrations, logos, decorations and objects.', 'The background.'],
};

const LAYER_LINE_PATTERN = /^\s*layer\s+\d+\s*[:：]\s*/i;
const LAYER_HEADER_PATTERN = /^\s*(decompose this image into\b.*|number of layers\s*[:：].*)$/i;

// 「自分で書く」を選び直したときに戻す文
let layerCustomPrompt = '';

function formatLayerLines(descriptions) {
    return descriptions.map((text, i) => `Layer ${i + 1}: ${text}`).join('\n');
}

function getLayerTemplateText(key) {
    return formatLayerLines(LAYER_TEMPLATES[key]);
}

function stripLayerHeader(text) {
    return text
        .split('\n')
        .filter((line) => !LAYER_HEADER_PATTERN.test(line))
        .join('\n')
        .trim();
}

// 「Layer N:」が1つも無ければ1行を1レイヤーとみなす。あれば、番号の無い行は直前のレイヤーの続きとして扱う
function parseLayerDescriptions(text) {
    const lines = stripLayerHeader(text)
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line);
    if (!lines.some((line) => LAYER_LINE_PATTERN.test(line))) return lines;
    const descriptions = [];
    lines.forEach((line) => {
        if (LAYER_LINE_PATTERN.test(line) || descriptions.length === 0) {
            descriptions.push(line.replace(LAYER_LINE_PATTERN, ''));
        } else {
            descriptions[descriptions.length - 1] += ' ' + line;
        }
    });
    return descriptions.filter((description) => description);
}

function buildLayerPrompt(text) {
    const descriptions = parseLayerDescriptions(text);
    const count = descriptions.length;
    if (count === 0) return '';
    return (
        `Decompose this image into ${count} layers with the following specifications:\n\n` +
        `Number of layers: ${count}\n${formatLayerLines(descriptions)}`
    );
}

function findLayerTemplateKey(text) {
    const key = Object.keys(LAYER_TEMPLATES).find((k) => getLayerTemplateText(k) === text.trim());
    return key || LAYER_TEMPLATE_CUSTOM;
}

function onLayerPromptInput() {
    const text = $('i2ilayerPrompt').value;
    const key = findLayerTemplateKey(text);
    if (key === LAYER_TEMPLATE_CUSTOM) layerCustomPrompt = text;
    $('i2ilayerTemplate').value = key;
}

function onLayerTemplateChange() {
    const key = $('i2ilayerTemplate').value;
    if (key !== LAYER_TEMPLATE_CUSTOM) {
        $('i2ilayerPrompt').value = getLayerTemplateText(key);
    } else if (layerCustomPrompt) {
        $('i2ilayerPrompt').value = layerCustomPrompt;
    }
}

function restoreLayerPrompt(settings) {
    layerCustomPrompt = settings.i2ilayerCustomPrompt || '';
    if (!settings.i2ilayerPrompt) return;
    // 以前の版で保存された文には枚数の行が入っているため取り除く
    $('i2ilayerPrompt').value = stripLayerHeader(settings.i2ilayerPrompt) || getLayerTemplateText('illustration');
    onLayerPromptInput();
}
