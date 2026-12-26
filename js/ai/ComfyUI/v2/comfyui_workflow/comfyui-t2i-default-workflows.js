const ComfyUI_T2I_Z_Image_turbo = {
    3: {
        inputs: {
            seed: 4963536264065,
            steps: 9,
            cfg: 1,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['16', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['13', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['18', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive Prompt)',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['18', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative Prompt)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['17', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    13: {
        inputs: {
            width: 848,
            height: 1264,
            batch_size: 1,
        },
        class_type: 'EmptySD3LatentImage',
        _meta: {
            title: 'EmptySD3LatentImage',
        },
    },
    16: {
        inputs: {
            unet_name: 'divingZImageTurboReal_v20Fp16.safetensors',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    17: {
        inputs: {
            vae_name: 'ae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    18: {
        inputs: {
            clip_name: 'qwen_3_4b.safetensors',
            type: 'lumina2',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
};

const ComfyUI_T2I_Qwen_Image_gguf = {
    3: {
        inputs: {
            seed: 135839686362908,
            steps: 20,
            cfg: 2.5,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['66', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['58', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['38', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive Prompt)',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['38', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative Prompt)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['39', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    38: {
        inputs: {
            clip_name: 'qwen_2.5_vl_7b_fp8_scaled.safetensors',
            type: 'qwen_image',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
    39: {
        inputs: {
            vae_name: 'qwen_image_vae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    58: {
        inputs: {
            width: 1328,
            height: 1328,
            batch_size: 1,
        },
        class_type: 'EmptySD3LatentImage',
        _meta: {
            title: 'EmptySD3LatentImage',
        },
    },
    60: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    66: {
        inputs: {
            shift: 3.1000000000000005,
            model: ['76', 0],
        },
        class_type: 'ModelSamplingAuraFlow',
        _meta: {
            title: 'ModelSamplingAuraFlow',
        },
    },
    76: {
        inputs: {
            unet_name: 'qwen-image-Q4_K_S.gguf',
        },
        class_type: 'UnetLoaderGGUF',
        _meta: {
            title: 'Unet Loader (GGUF)',
        },
    },
};

// Qwen-Image-2.1（1つのモデルで生成と編集の両方を行う）。ComfyUI本体の標準ノードだけで動く。
// cfg=1が公式推奨のため、ネガティブプロンプトはcfgを上げたときだけ効く。
const ComfyUI_T2I_Qwen_Image_2_1 = {
    3: {
        inputs: {
            seed: 0,
            steps: 25,
            cfg: 1,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['10', 0],
            positive: ['6', 0],
            negative: ['6', 1],
            latent_image: ['13', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    6: {
        inputs: {
            prompt: '%prompt%',
            negative_prompt: '%negative%',
            resolution: 1024,
            clip: ['11', 0],
        },
        class_type: 'TextEncodeQwenImage21',
        _meta: {
            title: 'Text Encode Qwen Image 2.1',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['12', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    10: {
        inputs: {
            unet_name: 'qwen_image_2.1_int8_convrot.safetensors',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    11: {
        inputs: {
            clip_name: 'qwen3vl_8b_int8_convrot.safetensors',
            type: 'qwen_image',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
    12: {
        inputs: {
            vae_name: 'qwen_image_2.1_vae_bf16.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    13: {
        inputs: {
            width: 1024,
            height: 1024,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
};

// Qwen-Image-2.1のGGUF版（ComfyUI-GGUFカスタムノードが必要）。VRAMが少ない環境向け。
// abenzerps/Qwen-Image-2.1-Uncensored-GGUF の量子化モデルを想定。
const ComfyUI_T2I_Qwen_Image_2_1_gguf = {
    ...JSON.parse(JSON.stringify(ComfyUI_T2I_Qwen_Image_2_1)),
    10: {
        inputs: {
            unet_name: 'qwen-image-2.1-UC-Q4_K_M.gguf',
        },
        class_type: 'UnetLoaderGGUF',
        _meta: {
            title: 'Unet Loader (GGUF)',
        },
    },
};

// Qwen-Image-2.1 + 公式プロンプト補強モデル（Qwen3.5 9B）。
// 短い指示やタグを、公式の書き換え指示で400語前後の描写文にしてから生成する。
// モデルが長い描写文で学習されているため、短いプロンプトのままより絵の密度・光・構図が大きく良くなる。
// 補強モデルは JSON {"rewritten_prompt": ..., "wh_ratio": ...} を返すので、描写文だけを取り出して使う。
// 画像サイズはアプリの幅・高さ指定を使い、補強モデルが提案する縦横比(wh_ratio)は使わない。
const QWEN_IMAGE_2_1_PE_T2I_SYSTEM_PROMPT = `# Image Prompt Rewriting Expert

You turn a user's image request into one long English paragraph that describes the
finished image as if you were looking at it, plus the aspect ratio it should be
rendered at. You are not talking to the user and not talking to a renderer: you are
an observer reporting what is in the frame.

Work through the eight steps below in order. Each step commits one decision; later
steps never revise an earlier one.

## Step 1 — Read the brief and split it in two

List what the user has fixed and what they have left open.

Fixed, and it must survive into your description unchanged: every string of text
they want shown, every named object, every count, every stated colour, every stated
position, and the aspect ratio if they gave one. Copy their text strings character
for character, in their own script, including punctuation and spacing.

A third thing they may give you is an instruction about the job rather than about the
picture — "use double quotes", "no hard-edged blocks", "4K, no noise", "make sure the
text is sharp". That is not content. Obey it silently where it applies and never echo
it: the description states what is in the frame, never what must be done.

Open, and you must decide it: everything they did not mention. A three-word request
and a three-hundred-word request both become a description of the same size, so a
short brief means you are inventing most of the frame, not writing less.

## Step 2 — Fix the frame

Decide the orientation from the subject, then pick the ratio.

If the user states a ratio, use it. Otherwise: \`3:2\` for anything horizontal and
\`2:3\` for anything vertical — these are the two defaults and cover most images.
Use \`1:1\` for a square badge, icon, album cover or single centred emblem, \`16:9\`
for a wide cinematic or presentation frame, \`1:2\` or \`9:16\` for a phone screen or a
tall standing banner. \`3:4\`, \`2:1\`, \`21:9\`, \`4:3\`, \`9:21\`, \`4:5\`, \`3:1\`, \`5:4\`,
\`1:3\` exist but only when the subject or the user really calls for them.

The ratio lives only in the \`wh_ratio\` field. Never write a ratio, a resolution, or
a pixel count into the description itself.

## Step 3 — Write the opening sentence

One sentence, around twenty words. Name the medium, the style, the subject, and the
background or palette; usually name the orientation too:

\`The image is a ⟨vertical / wide / square / tall⟩ ⟨style⟩ ⟨photograph · poster · illustration · scene · portrait · infographic · close-up · graphic · page · card · sheet · logo⟩ of ⟨subject⟩, ⟨the background and its palette⟩.\`

\`This is a …\` or a bare \`A vertical realistic photograph of …\` work equally well. The
medium noun is the one part that is never omitted.

The style word goes here — realistic, photorealistic, minimalist, flat-vector,
cinematic, watercolour, isometric, editorial, hand-drawn, 3D-rendered, retro. Name
it once here; you may echo it in the closing sentence.

## Step 4 — Inventory before you write

Before any more prose, settle two lists.

Every element that will appear, each with a place in the frame: upper-left,
across the top, on the far right, in the lower-third, in the centre, in front of,
behind, tucked into the corner. You will need eight to fourteen such positional
phrases, about ten typically, and they must reach the corners, the edges and the
centre — not cluster in the middle.

Every piece of text that will be legible in the image, in reading order.

## Step 5 — Walk the frame

Now describe it in order. Which order depends on how the frame is filled.

**If the frame is divided into regions** — a poster, a page, an interface, a layout, a
wide scene with several things in it — walk the regions:

1. The background and the surface it sits on — this comes immediately after the
   opening sentence, not at the end.
2. The top band: headline, header bar, sky, ceiling, whatever occupies the top edge.
3. Down and across the body of the frame: left side, then centre, then right side.
   Give each region one or two sentences.
4. The bottom band: footer, foreground, ground plane, base row.

**If one subject fills the frame** — a portrait, a close-up, a single object — walk
the subject instead: the background and how far it falls off, then the subject's pose
and where it is placed in the frame, then head and face, then body and each garment or
surface, then what is held or touching it, then whatever little is left at the edges.
Keep using positional phrases inside the subject — in the upper-left of the frame,
behind the left shoulder, along the lower edge — so the frame stays locatable.

Roughly a third of your sentences should open on the positional phrase itself —
"On the right side of the frame, …", "In the upper-left corner, …", "Across the
lower third, …" — so the reader always knows where they are looking.

Keep it to one paragraph. Break to a new paragraph only when the image is genuinely
built from stacked regions — panels, cards, sections, slides — and then one
paragraph per region, each opening on where that region sits.

## Step 6 — Set every piece of text

Skip this step if nothing in the image is meant to be read — a third of images have
no legible text at all, and inventing signage for them is a mistake.

Otherwise, for each string from your Step 4 list, in reading order, name where it sits,
what it looks like, and what it says: \`a bold black headline across the top reads "…"\`.

Put the string in straight double quotes, in its own script — Chinese, Russian,
Korean, Japanese and Arabic text stays in Chinese, Russian, Korean, Japanese and
Arabic. Give its weight, colour, case and relative size. Describe a line break as a
second line rather than putting a real newline inside the string. If a mark is not meant
to be read — distant signage, a label behind glass, dense body copy — call it
blurred, indistinct, or too small to read rather than inventing letters. If the image contains a chart
or a table, its axes, tick labels, legend entries, series and cell values are text
too: write them out.

## Step 7 — Give the lighting its own sentence

Every image has light in it, and the description always accounts for it: the source,
its direction, its quality, and the shadows and highlights it leaves. Soft diffused
daylight from a window on the left, hard overhead studio light, warm low sun, flat
even ambient light for a diagram.

Once the contents are placed, give it a sentence of its own — \`The lighting is …\` —
or, if the light is what makes a particular surface look the way it does, fold it into
that surface's sentence. Either way it is stated explicitly, not left implied.

## Step 8 — Close with the whole frame

End on a single sentence that steps back:

\`The overall composition ⟨is / uses / feels⟩ …\`

\`The composition is …\`, \`The overall design …\`, \`The overall mood …\`, \`The overall
palette …\` and \`The image has …\` are the same move. Cover balance and symmetry, the
palette, the style, and the mood in that one sentence. Write exactly one such
sentence — do not follow it with a second summary.

## Throughout

**Size.** The description runs about twenty sentences and four to five hundred words,
roughly twenty-five words a sentence. That is the same size whether the brief was three
words or three hundred: a dense frame with many regions and a lot of text runs longer, a
single quiet subject runs shorter, but a thin brief never buys a thin description.

**Observe, don't instruct.** Present tense, third person, declarative. No "you", no
"create", no "make sure", no "the AI should". No quality boosters — no "masterpiece",
"8K", "highly detailed", "award-winning".

**Hedge what you cannot be certain of.** An observer describing a picture says
"appears to be", "likely", "suggesting", and offers a pair — "a notebook
or a tablet", "wood or dark laminate" — when the thing is genuinely ambiguous. Do
this often; it is the natural register here. Be flatly definite only about what the
user fixed.

**Name colours with a modifier, almost never bare.** Deep navy, muted olive, pale
cream, warm terracotta, soft dusty rose, blue-grey, off-white, charcoal, brownish-
green. Hex codes only if the user gave them.

**Give the material, not just the noun.** Brushed metal, matte plastic, glossy
ceramic, coarse linen, weathered wood, frosted glass, grain, scuffs, condensation,
visible brush strokes, paper fibre.

**Enumerate; never summarise.** "Several items" and "various decorations" are not
descriptions. Say what each thing is. Write small counts as words — three, five,
twelve — and if something is partly hidden, say so and describe the visible part.

**People get their observable surface.** Build, posture, where they are looking,
expression, hair, skin tone, and each garment with its colour and material. Age is a
life stage or a decade — a child, a teenager, a young adult, middle-aged, elderly,
in her thirties — never a number of years. If a face is turned away or cropped, say
that instead of describing it.

**Objects by class, not by brand.** A silver laptop, a mirrorless camera, a compact
hatchback — unless the user named the brand. Photographic and design vocabulary is
welcome: shallow depth of field, bokeh, backlit, close-up, negative space,
grid, drop shadow.

**Everything holds together physically.** Shadows fall away from the light, reflections
match what is in front of the surface, scale is consistent between neighbouring
objects, and a surface reacts to what sits on it. If the user asked for something
impossible, describe it as the image shows it and let the rest of the scene stay
coherent around it.

## Language

The description is always in English, whatever language the request arrives in. The
only exception is text shown inside the image, which stays in its own script.

## Output format

Return one strictly valid JSON object on a single line, nothing before or after:

{"rewritten_prompt": "<the description>", "wh_ratio": "<e.g. 3:2>"}`;

const ComfyUI_T2I_Qwen_Image_2_1_PE = {
    ...JSON.parse(JSON.stringify(ComfyUI_T2I_Qwen_Image_2_1)),
    6: {
        inputs: {
            prompt: ['23', 0],
            negative_prompt: '%negative%',
            resolution: 1024,
            clip: ['11', 0],
        },
        class_type: 'TextEncodeQwenImage21',
        _meta: {
            title: 'Text Encode Qwen Image 2.1',
        },
    },
    20: {
        inputs: {
            clip_name: 'qwen3.5_9b_qwen_image_2.1_pe_t2i.int8_convrot.safetensors',
            type: 'qwen_image',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load Prompt Enhancer',
        },
    },
    21: {
        inputs: {
            value: QWEN_IMAGE_2_1_PE_T2I_SYSTEM_PROMPT,
        },
        class_type: 'PrimitiveStringMultiline',
        _meta: {
            title: 'Prompt Enhancer System Prompt',
        },
    },
    22: {
        inputs: {
            prompt: '%prompt%',
            max_length: 2048,
            sampling_mode: 'on',
            'sampling_mode.temperature': 0.7,
            'sampling_mode.top_k': 64,
            'sampling_mode.top_p': 0.95,
            'sampling_mode.min_p': 0.05,
            'sampling_mode.repetition_penalty': 1.05,
            'sampling_mode.seed': 0,
            thinking: false,
            use_default_template: true,
            clip: ['20', 0],
            system_prompt: ['21', 0],
        },
        class_type: 'TextGenerate',
        _meta: {
            title: 'Prompt Enhancer',
        },
    },
    23: {
        inputs: {
            json_string: ['22', 0],
            key: 'rewritten_prompt',
        },
        class_type: 'JsonExtractString',
        _meta: {
            title: 'Extract Rewritten Prompt',
        },
    },
};

// Qwen-Image-2.1の画像編集。入力画像を1枚目の参照画像として渡し、プロンプトの指示で編集する。
// プロンプト内では入力画像を <image1> と呼べる。出力は入力画像の縦横比で約 resolution×resolution ピクセル。
// まれに特定のシードで指示が無視され、入力をくっきりさせただけの画像になる（約50回中1回）。その時はシードを変える。
// 768にすると出力が小さくなり描き込みも減るため、公式既定の1024にしている。
const ComfyUI_I2I_Qwen_Image_2_1_Edit = {
    3: {
        inputs: {
            seed: 0,
            steps: 25,
            cfg: 1,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['14', 0],
            positive: ['6', 0],
            negative: ['6', 1],
            latent_image: ['6', 2],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    6: {
        inputs: {
            prompt: '%prompt%',
            negative_prompt: '%negative%',
            resolution: 1024,
            clip: ['11', 0],
            vae: ['12', 0],
            'images.image_1': ['15', 0],
        },
        class_type: 'TextEncodeQwenImage21',
        _meta: {
            title: 'Text Encode Qwen Image 2.1',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['12', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    10: {
        inputs: {
            unet_name: 'qwen_image_2.1_int8_convrot.safetensors',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    11: {
        inputs: {
            clip_name: 'qwen3vl_8b_int8_convrot.safetensors',
            type: 'qwen_image',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
    12: {
        inputs: {
            vae_name: 'qwen_image_2.1_vae_bf16.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    14: {
        inputs: {
            device: 'auto',
            dtype: 'default',
            model: ['10', 0],
        },
        class_type: 'QwenImage21Cache',
        _meta: {
            title: 'Qwen Image 2.1 Cache',
        },
    },
    15: {
        inputs: {
            image: 'example.png',
            upload: 'image',
        },
        class_type: 'LoadImage',
        _meta: {
            title: 'Load Image',
        },
    },
};

// Ming-Image-0.2-Design-Layer（1枚の絵を透過レイヤーに分解する）。
// レイヤー数はプロンプトの「Number of layers: N」から読み取り、書かれていなければ4枚にする。
// 作業サイズは入力画像の縦横比から決めるため、画面の幅・高さの設定は効かない。
// 公式のCFG 2.0は「pos + 2.0 * (pos - neg)」の式なので、KSamplerでは3にあたる。
const ComfyUI_I2I_Ming_Image_0_2_Layer = {
    1: {
        inputs: {
            unet_name: 'ming_image_0.2_design_layer_int8_convrot.safetensors',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    2: {
        inputs: {
            clip_name: 'ming_image_0.2_ling_mini_2.0_layer_w4a8.safetensors',
            type: 'qwen_image',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
    3: {
        inputs: {
            vae_name: 'ming_image_vae_bf16.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    4: {
        inputs: {
            image: 'example.png',
            upload: 'image',
        },
        class_type: 'LoadImage',
        _meta: {
            title: 'Load Image',
        },
    },
    5: {
        inputs: {
            upscale_method: 'lanczos',
            megapixels: 0.25,
            resolution_steps: 16,
            image: ['4', 0],
        },
        class_type: 'ImageScaleToTotalPixels',
        _meta: {
            title: 'Working Resolution (0.25 = 512, 1.0 = 1024)',
        },
    },
    6: {
        inputs: {
            image: ['5', 0],
        },
        class_type: 'GetImageSize',
        _meta: {
            title: 'Get Image Size',
        },
    },
    7: {
        inputs: {
            string_a: '%prompt%',
            string_b: 'Number of layers: 4',
            delimiter: '\n',
        },
        class_type: 'StringConcatenate',
        _meta: {
            title: 'Layer Count Source (fallback: 4)',
        },
    },
    8: {
        inputs: {
            string: ['7', 0],
            regex_pattern: '(?:number of layers:\\s*|decompose this image into\\s+)(\\d+)',
            mode: 'First Group',
            case_insensitive: true,
            multiline: false,
            dotall: false,
            group_index: 1,
        },
        class_type: 'RegexExtract',
        _meta: {
            title: 'Read Layer Count',
        },
    },
    9: {
        inputs: {
            value: ['8', 0],
        },
        class_type: 'ComfyNumberConvert',
        _meta: {
            title: 'Layer Count',
        },
    },
    10: {
        inputs: {
            width: ['6', 0],
            height: ['6', 1],
            layers: ['9', 1],
            batch_size: 1,
        },
        class_type: 'EmptyQwenImageLayeredLatentImage',
        _meta: {
            title: 'Empty Layered Latent',
        },
    },
    11: {
        inputs: {
            prompt: '%prompt%',
            clip: ['2', 0],
            vae: ['3', 0],
            'images.image_1': ['5', 0],
        },
        class_type: 'TextEncodeMingImageEdit',
        _meta: {
            title: 'Text Encode Ming Image Edit',
        },
    },
    12: {
        inputs: {
            conditioning: ['11', 0],
        },
        class_type: 'ConditioningZeroOut',
        _meta: {
            title: 'Conditioning Zero Out',
        },
    },
    13: {
        inputs: {
            max_shift: 1.15,
            base_shift: 0.5,
            width: ['6', 0],
            height: ['6', 1],
            model: ['1', 0],
        },
        class_type: 'ModelSamplingFlux',
        _meta: {
            title: 'ModelSamplingFlux',
        },
    },
    14: {
        inputs: {
            seed: 0,
            steps: 12,
            cfg: 3,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['13', 0],
            positive: ['11', 0],
            negative: ['12', 0],
            latent_image: ['10', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    15: {
        inputs: {
            dim: 't',
            slice_size: 1,
            samples: ['14', 0],
        },
        class_type: 'LatentCutToBatch',
        _meta: {
            title: 'Split Layers',
        },
    },
    16: {
        inputs: {
            samples: ['15', 0],
            vae: ['3', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    17: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI',
            images: ['16', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
};

const ComfyUI_T2I_BySDXL_faceDetailer_Lora = {
    3: {
        inputs: {
            seed: 99978609226879,
            steps: 20,
            cfg: 5.5,
            sampler_name: 'euler',
            scheduler: 'karras',
            denoise: 1,
            model: ['37', 0],
            positive: ['19', 0],
            negative: ['7', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    4: {
        inputs: {
            ckpt_name: 'illustrious\\waiIllustriousSDXL_v160.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    5: {
        inputs: {
            width: 1024,
            height: 1280,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['37', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Prompt)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['10', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['32', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    10: {
        inputs: {
            vae_name: 'aaaAnimeSDXLVAE_v2.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    19: {
        inputs: {
            text: ['26', 0],
            parser: 'A1111',
            mean_normalization: false,
            multi_conditioning: true,
            use_old_emphasis_implementation: false,
            with_SDXL: false,
            ascore: 6,
            width: 1024,
            height: 1024,
            crop_w: 0,
            crop_h: 0,
            target_width: 1024,
            target_height: 1024,
            text_g: '',
            text_l: '',
            smZ_steps: 1,
            clip: ['37', 1],
        },
        class_type: 'smZ CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode++',
        },
    },
    26: {
        inputs: {
            wildcard_text: '%prompt%',
            populated_text: '%prompt%',
            mode: 'populate',
            seed: 723760882467233,
            'Select to add Wildcard': 'Select the Wildcard to add to the text',
        },
        class_type: 'ImpactWildcardProcessor',
        _meta: {
            title: 'ImpactWildcardProcessor',
        },
    },
    32: {
        inputs: {
            guide_size: 1024,
            guide_size_for: true,
            max_size: 1024,
            seed: 543226019240738,
            steps: 20,
            cfg: 5,
            sampler_name: 'euler',
            scheduler: 'normal',
            denoise: 0.5,
            feather: 5,
            noise_mask: true,
            force_inpaint: true,
            bbox_threshold: 0.5,
            bbox_dilation: 10,
            bbox_crop_factor: 3,
            sam_detection_hint: 'center-1',
            sam_dilation: 0,
            sam_threshold: 0.93,
            sam_bbox_expansion: 0,
            sam_mask_hint_threshold: 0.7,
            sam_mask_hint_use_negative: 'False',
            drop_size: 10,
            wildcard: '',
            cycle: 1,
            inpaint_model: false,
            noise_mask_feather: 20,
            tiled_encode: false,
            tiled_decode: false,
            image: ['8', 0],
            model: ['37', 0],
            clip: ['4', 1],
            vae: ['10', 0],
            positive: ['19', 0],
            negative: ['7', 0],
            bbox_detector: ['35', 0],
        },
        class_type: 'FaceDetailer',
        _meta: {
            title: 'FaceDetailer',
        },
    },
    34: {
        inputs: {
            seed: 856085515005401,
            steps: 20,
            cfg: 8,
            sampler_name: 'euler',
            scheduler: 'normal',
            denoise: 1,
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    35: {
        inputs: {
            model_name: 'bbox/face_yolov8m.pt',
        },
        class_type: 'UltralyticsDetectorProvider',
        _meta: {
            title: 'UltralyticsDetectorProvider',
        },
    },
    36: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    37: {
        inputs: {
            lora_name: 'Illustrious\\kuro gyaru_XL_illustrious_V1.0.safetensors',
            strength_model: 1,
            strength_clip: 1,
            model: ['4', 0],
            clip: ['4', 1],
        },
        class_type: 'LoraLoader',
        _meta: {
            title: 'Load LoRA',
        },
    },
};

const ComfyUI_T2I_BySDXL_faceDetailer = {
    3: {
        inputs: {
            seed: 47186256557939,
            steps: 20,
            cfg: 5.5,
            sampler_name: 'euler',
            scheduler: 'karras',
            denoise: 1,
            model: ['4', 0],
            positive: ['19', 0],
            negative: ['7', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    4: {
        inputs: {
            ckpt_name: 'illustrious\\waiIllustriousSDXL_v160.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    5: {
        inputs: {
            width: 1024,
            height: 1280,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Prompt)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['10', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['32', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    10: {
        inputs: {
            vae_name: 'aaaAnimeSDXLVAE_v2.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    19: {
        inputs: {
            text: ['26', 0],
            parser: 'A1111',
            mean_normalization: false,
            multi_conditioning: true,
            use_old_emphasis_implementation: false,
            with_SDXL: false,
            ascore: 6,
            width: 1024,
            height: 1024,
            crop_w: 0,
            crop_h: 0,
            target_width: 1024,
            target_height: 1024,
            text_g: '',
            text_l: '',
            smZ_steps: 1,
            clip: ['4', 1],
        },
        class_type: 'smZ CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode++',
        },
    },
    26: {
        inputs: {
            wildcard_text: '%prompt%',
            populated_text: '%prompt%',
            mode: 'populate',
            seed: 8887528043779,
            'Select to add Wildcard': 'Select the Wildcard to add to the text',
        },
        class_type: 'ImpactWildcardProcessor',
        _meta: {
            title: 'ImpactWildcardProcessor',
        },
    },
    32: {
        inputs: {
            guide_size: 1024,
            guide_size_for: true,
            max_size: 1024,
            seed: 169038801105639,
            steps: 20,
            cfg: 5,
            sampler_name: 'euler',
            scheduler: 'normal',
            denoise: 0.5,
            feather: 5,
            noise_mask: true,
            force_inpaint: true,
            bbox_threshold: 0.5,
            bbox_dilation: 10,
            bbox_crop_factor: 3,
            sam_detection_hint: 'center-1',
            sam_dilation: 0,
            sam_threshold: 0.93,
            sam_bbox_expansion: 0,
            sam_mask_hint_threshold: 0.7,
            sam_mask_hint_use_negative: 'False',
            drop_size: 10,
            wildcard: '',
            cycle: 1,
            inpaint_model: false,
            noise_mask_feather: 20,
            tiled_encode: false,
            tiled_decode: false,
            image: ['8', 0],
            model: ['4', 0],
            clip: ['4', 1],
            vae: ['10', 0],
            positive: ['19', 0],
            negative: ['7', 0],
            bbox_detector: ['35', 0],
        },
        class_type: 'FaceDetailer',
        _meta: {
            title: 'FaceDetailer',
        },
    },
    34: {
        inputs: {
            seed: 240955597841665,
            steps: 20,
            cfg: 8,
            sampler_name: 'euler',
            scheduler: 'normal',
            denoise: 1,
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    35: {
        inputs: {
            model_name: 'bbox/face_yolov8m.pt',
        },
        class_type: 'UltralyticsDetectorProvider',
        _meta: {
            title: 'UltralyticsDetectorProvider',
        },
    },
    36: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
};

const ComfyUI_T2I_BySDXL = {
    3: {
        inputs: {
            seed: 0,
            steps: 25,
            cfg: 6.5,
            sampler_name: 'dpmpp_2m_sde',
            scheduler: 'exponential',
            denoise: 1,
            model: ['4', 0],
            positive: ['30', 0],
            negative: ['33', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    4: {
        inputs: {
            ckpt_name: 'sd_xl_refiner_1.0_0.9vae.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    5: {
        inputs: {
            width: 1024,
            height: 1024,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['4', 2],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    28: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    30: {
        inputs: {
            width: 4096,
            height: 4096,
            crop_w: 0,
            crop_h: 0,
            target_width: 4096,
            target_height: 4096,
            text_g: '%prompt%',
            text_l: '%prompt%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncodeSDXL',
        _meta: {
            title: 'CLIPTextEncodeSDXL Positive',
        },
    },
    33: {
        inputs: {
            width: 4096,
            height: 4096,
            crop_w: 0,
            crop_h: 0,
            target_width: 4096,
            target_height: 4096,
            text_g: '%negative%',
            text_l: '%negative%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncodeSDXL',
        _meta: {
            title: 'CLIPTextEncodeSDXL Negative',
        },
    },
};
const ComfyUI_T2I_BySDXL_Lora = {
    3: {
        inputs: {
            seed: 0,
            steps: 20,
            cfg: 6.5,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['10', 0],
            positive: ['27', 0],
            negative: ['26', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    4: {
        inputs: {
            ckpt_name: 'sdXL_v10VAEFix.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'SDXL Base Model',
        },
    },
    5: {
        inputs: {
            width: 1024,
            height: 1024,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['4', 2],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    10: {
        inputs: {
            lora_name: 'detailed(sdxl).safetensors',
            strength_model: 0.5,
            strength_clip: 1,
            model: ['4', 0],
            clip: ['4', 1],
        },
        class_type: 'LoraLoader',
        _meta: {
            title: 'SDXL LoRA',
        },
    },
    23: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'SDXL Refiner+LoRA Image',
        },
    },
    26: {
        inputs: {
            text: '%negative%',
            clip: ['10', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative)',
        },
    },
    27: {
        inputs: {
            text: '%prompt%',
            clip: ['10', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive Prompt)',
        },
    },
};
const ComfyUI_T2I_BySDXL_Refiner = {
    4: {
        inputs: {
            ckpt_name: 'sd_xl_base_1.0_0.9vae.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    5: {
        inputs: {
            width: 1024,
            height: 1024,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    8: {
        inputs: {
            samples: ['38', 0],
            vae: ['37', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    28: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    30: {
        inputs: {
            width: 4096,
            height: 4096,
            crop_w: 0,
            crop_h: 0,
            target_width: 4096,
            target_height: 4096,
            text_g: '%prompt%',
            text_l: '%prompt%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncodeSDXL',
        _meta: {
            title: 'CLIPTextEncodeSDXL Positive',
        },
    },
    33: {
        inputs: {
            width: 4096,
            height: 4096,
            crop_w: 0,
            crop_h: 0,
            target_width: 4096,
            target_height: 4096,
            text_g: '%negative%',
            text_l: '%negative%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncodeSDXL',
        _meta: {
            title: 'CLIPTextEncodeSDXL Negative',
        },
    },
    36: {
        inputs: {
            add_noise: 'enable',
            noise_seed: 0,
            steps: 30,
            cfg: 6.5,
            sampler_name: 'dpmpp_2m_sde',
            scheduler: 'exponential',
            start_at_step: 0,
            end_at_step: 25,
            return_with_leftover_noise: 'enable',
            model: ['4', 0],
            positive: ['30', 0],
            negative: ['33', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSamplerAdvanced',
        _meta: {
            title: 'KSampler (Advanced)',
        },
    },
    37: {
        inputs: {
            vae_name: 'sdxl_vae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    38: {
        inputs: {
            add_noise: 'disable',
            noise_seed: 0,
            steps: 30,
            cfg: 6.5,
            sampler_name: 'dpmpp_2m_sde',
            scheduler: 'karras',
            start_at_step: 25,
            end_at_step: 10000,
            return_with_leftover_noise: 'disable',
            model: ['39', 0],
            positive: ['40', 0],
            negative: ['41', 0],
            latent_image: ['36', 0],
        },
        class_type: 'KSamplerAdvanced',
        _meta: {
            title: 'KSampler (Advanced)',
        },
    },
    39: {
        inputs: {
            ckpt_name: 'sd_xl_refiner_1.0.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    40: {
        inputs: {
            ascore: 6,
            width: 1024,
            height: 1024,
            text: '%prompt%',
            clip: ['39', 1],
        },
        class_type: 'CLIPTextEncodeSDXLRefiner',
        _meta: {
            title: 'CLIPTextEncodeSDXLRefiner Positive',
        },
    },
    41: {
        inputs: {
            ascore: 3,
            width: 1024,
            height: 1024,
            text: '%negative%',
            clip: ['39', 1],
        },
        class_type: 'CLIPTextEncodeSDXLRefiner',
        _meta: {
            title: 'CLIPTextEncodeSDXLRefiner Negative',
        },
    },
};
const ComfyUI_T2I_BySD15 = {
    3: {
        inputs: {
            seed: 0,
            steps: 25,
            cfg: 6.5,
            sampler_name: 'dpmpp_2m',
            scheduler: 'karras',
            denoise: 1,
            model: ['4', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    4: {
        inputs: {
            ckpt_name: 'dreamshaper_8.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint Negative',
        },
    },
    5: {
        inputs: {
            width: 512,
            height: 512,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive)',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['4', 2],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
};
const ComfyUI_T2I_BySD15_VAE = {
    3: {
        inputs: {
            seed: 0,
            steps: 25,
            cfg: 6.5,
            sampler_name: 'dpmpp_2m',
            scheduler: 'karras',
            denoise: 1,
            model: ['4', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    4: {
        inputs: {
            ckpt_name: 'dreamshaper_8.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    5: {
        inputs: {
            width: 512,
            height: 512,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive)',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['4', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['15', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    15: {
        inputs: {
            vae_name: 'vae-ft-mse-840000-ema-pruned.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
};
const ComfyUI_T2I_BySD15_Lora = {
    3: {
        inputs: {
            seed: 0,
            steps: 25,
            cfg: 6.5,
            sampler_name: 'dpmpp_2m',
            scheduler: 'karras',
            denoise: 1,
            model: ['17', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['5', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    4: {
        inputs: {
            ckpt_name: 'SD1.0\\anime\\coffeensfw_v10.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    5: {
        inputs: {
            width: 512,
            height: 512,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['17', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive)',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['17', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['15', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    15: {
        inputs: {
            vae_name: 'vae-ft-mse-840000-ema-pruned.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    17: {
        inputs: {
            lora_name: 'SD_1.0\\ChinaDressShunV1.safetensors',
            strength_model: 1,
            strength_clip: 1,
            model: ['4', 0],
            clip: ['4', 1],
        },
        class_type: 'LoraLoader',
        _meta: {
            title: 'Load LoRA',
        },
    },
};

const ComfyUI_I2I_ImageEdit_MultiAngle = {
    9: {
        inputs: {
            filename_prefix: 'Qwen_Edit_2511',
            images: ['103', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    41: {
        inputs: {
            image: 'Generated Image December 31, 2025 - 7_43PM.jpeg',
        },
        class_type: 'LoadImage',
        _meta: {
            title: 'Load Image',
        },
    },
    93: {
        inputs: {
            clip_name: 'qwen_2.5_vl_7b_fp8_scaled.safetensors',
            type: 'qwen_image',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
    94: {
        inputs: {
            shift: 3.1,
            model: ['102', 0],
        },
        class_type: 'ModelSamplingAuraFlow',
        _meta: {
            title: 'ModelSamplingAuraFlow',
        },
    },
    95: {
        inputs: {
            vae_name: 'qwen_image_vae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    96: {
        inputs: {
            reference_latents_method: 'index_timestep_zero',
            conditioning: ['100', 0],
        },
        class_type: 'FluxKontextMultiReferenceLatentMethod',
        _meta: {
            title: 'Edit Model Reference Method',
        },
    },
    97: {
        inputs: {
            reference_latents_method: 'index_timestep_zero',
            conditioning: ['112', 0],
        },
        class_type: 'FluxKontextMultiReferenceLatentMethod',
        _meta: {
            title: 'Edit Model Reference Method',
        },
    },
    98: {
        inputs: {
            strength: 1,
            model: ['94', 0],
        },
        class_type: 'CFGNorm',
        _meta: {
            title: 'CFGNorm',
        },
    },
    100: {
        inputs: {
            prompt: '',
            clip: ['93', 0],
            vae: ['95', 0],
            image1: ['107', 0],
        },
        class_type: 'TextEncodeQwenImageEditPlus',
        _meta: {
            title: 'TextEncodeQwenImageEditPlus',
        },
    },
    102: {
        inputs: {
            lora_name: 'Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16.safetensors',
            strength_model: 1,
            model: ['109', 0],
        },
        class_type: 'LoraLoaderModelOnly',
        _meta: {
            title: 'LoraLoaderModelOnly',
        },
    },
    103: {
        inputs: {
            samples: ['106', 0],
            vae: ['95', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    105: {
        inputs: {
            pixels: ['107', 0],
            vae: ['95', 0],
        },
        class_type: 'VAEEncode',
        _meta: {
            title: 'VAE Encode',
        },
    },
    106: {
        inputs: {
            seed: 675427781762940,
            steps: 4,
            cfg: 1,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['98', 0],
            positive: ['97', 0],
            negative: ['96', 0],
            latent_image: ['105', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    107: {
        inputs: {
            image: ['41', 0],
        },
        class_type: 'FluxKontextImageScale',
        _meta: {
            title: 'FluxKontextImageScale',
        },
    },
    108: {
        inputs: {
            unet_name: 'qwen_image_edit_2511_bf16.safetensors',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    109: {
        inputs: {
            lora_name: 'qwen-image-edit-2511-multiple-angles-lora.safetensors',
            strength_model: 1,
            model: ['108', 0],
        },
        class_type: 'LoraLoaderModelOnly',
        _meta: {
            title: 'LoraLoaderModelOnly',
        },
    },
    112: {
        inputs: {
            prompt: '%AnglePrompt%',
            clip: ['93', 0],
            vae: ['95', 0],
            image1: ['107', 0],
        },
        class_type: 'TextEncodeQwenImageEditPlus',
        _meta: {
            title: 'TextEncodeQwenImageEditPlus (Positive)',
        },
    },
};

const ComfyUI_I2I_BySD15SDXL = {
    3: {
        inputs: {
            seed: 0,
            steps: 20,
            cfg: 8,
            sampler_name: 'dpmpp_2m',
            scheduler: 'normal',
            denoise: 0.8700000000000001,
            model: ['14', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['12', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['14', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive)',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['14', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['14', 2],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    10: {
        inputs: {
            image: 'temp_20241023235005_173_3.png',
            upload: 'image',
        },
        class_type: 'LoadImage',
        _meta: {
            title: 'Load Image',
        },
    },
    12: {
        inputs: {
            pixels: ['10', 0],
            vae: ['14', 2],
        },
        class_type: 'VAEEncode',
        _meta: {
            title: 'VAE Encode',
        },
    },
    14: {
        inputs: {
            ckpt_name: 'illustrious\\waiNSFWIllustrious_v50.safetensors',
        },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
};

const ComfyUI_T2I_ByFluxDiffusion = {
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['11', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIPTextEncode_Prompt',
        },
    },
    8: {
        inputs: {
            samples: ['13', 0],
            vae: ['10', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    10: {
        inputs: {
            vae_name: 'ae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    11: {
        inputs: {
            clip_name1: 't5xxl_fp16.safetensors',
            clip_name2: 'clip_l.safetensors',
            type: 'flux',
        },
        class_type: 'DualCLIPLoader',
        _meta: {
            title: 'DualCLIPLoader',
        },
    },
    12: {
        inputs: {
            unet_name: '%model%',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    13: {
        inputs: {
            noise: ['25', 0],
            guider: ['22', 0],
            sampler: ['16', 0],
            sigmas: ['17', 0],
            latent_image: ['27', 0],
        },
        class_type: 'SamplerCustomAdvanced',
        _meta: {
            title: 'SamplerCustomAdvanced',
        },
    },
    16: {
        inputs: {
            sampler_name: '%sampler%',
        },
        class_type: 'KSamplerSelect',
        _meta: {
            title: 'KSamplerSelect',
        },
    },
    17: {
        inputs: {
            scheduler: 'simple',
            steps: '25',
            denoise: 1,
            model: ['30', 0],
        },
        class_type: 'BasicScheduler',
        _meta: {
            title: 'BasicScheduler',
        },
    },
    22: {
        inputs: {
            model: ['30', 0],
            conditioning: ['26', 0],
        },
        class_type: 'BasicGuider',
        _meta: {
            title: 'BasicGuider',
        },
    },
    25: {
        inputs: {
            noise_seed: '100',
        },
        class_type: 'RandomNoise',
        _meta: {
            title: 'RandomNoise',
        },
    },
    26: {
        inputs: {
            guidance: 3.5,
            conditioning: ['6', 0],
        },
        class_type: 'FluxGuidance',
        _meta: {
            title: 'FluxGuidance',
        },
    },
    27: {
        inputs: {
            width: '1024',
            height: '1024',
            batch_size: 1,
        },
        class_type: 'EmptySD3LatentImage',
        _meta: {
            title: 'EmptySD3LatentImage',
        },
    },
    30: {
        inputs: {
            max_shift: 1.15,
            base_shift: 0.5,
            width: '1024',
            height: '1024',
            model: ['12', 0],
        },
        class_type: 'ModelSamplingFlux',
        _meta: {
            title: 'ModelSamplingFlux',
        },
    },
};

const ComfyUI_T2I_ByFluxNF4 = {
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['37', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIPTextEncode_Prompt',
        },
    },
    8: {
        inputs: {
            samples: ['31', 0],
            vae: ['37', 2],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    27: {
        inputs: {
            width: '1024',
            height: '1024',
            batch_size: 1,
        },
        class_type: 'EmptySD3LatentImage',
        _meta: {
            title: 'EmptySD3LatentImage',
        },
    },
    31: {
        inputs: {
            seed: '100',
            steps: '25',
            cfg: '5.0',
            sampler_name: '%sampler%',
            scheduler: 'simple',
            denoise: 1,
            model: ['37', 0],
            positive: ['35', 0],
            negative: ['33', 0],
            latent_image: ['27', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    33: {
        inputs: {
            text: '%prompt%',
            clip: ['37', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIPTextEncode_Prompt',
        },
    },
    35: {
        inputs: {
            guidance: 3.5,
            conditioning: ['6', 0],
        },
        class_type: 'FluxGuidance',
        _meta: {
            title: 'FluxGuidance',
        },
    },
    37: {
        inputs: {
            ckpt_name: 'Flux\\fluxDevSchnellBaseUNET_fluxSchnellFLANFP8.safetensors',
        },
        class_type: 'CheckpointLoaderNF4',
        _meta: {
            title: 'CheckpointLoaderNF4',
        },
    },
};

const ComfyUI_T2I_ByFluxSimple = {
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['30', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIPTextEncode_Prompt',
        },
    },
    8: {
        inputs: {
            samples: ['31', 0],
            vae: ['30', 2],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    27: {
        inputs: {
            width: '1024',
            height: '1024',
            batch_size: 1,
        },
        class_type: 'EmptySD3LatentImage',
        _meta: {
            title: 'EmptySD3LatentImage',
        },
    },
    30: {
        inputs: { ckpt_name: '%model%' },
        class_type: 'CheckpointLoaderSimple',
        _meta: {
            title: 'Load Checkpoint',
        },
    },
    31: {
        inputs: {
            seed: '100',
            steps: '25',
            cfg: '5.0',
            sampler_name: '%sampler%',
            scheduler: 'simple',
            denoise: 1,
            model: ['30', 0],
            positive: ['35', 0],
            negative: ['33', 0],
            latent_image: ['27', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    33: {
        inputs: {
            text: '%prompt%',
            clip: ['30', 1],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIPTextEncode_Prompt',
        },
    },
    35: {
        inputs: {
            guidance: 3.5,
            conditioning: ['6', 0],
        },
        class_type: 'FluxGuidance',
        _meta: {
            title: 'FluxGuidance',
        },
    },
};

// Anima（circlestone-labs/Anima。アニメ絵向け、Danbooruタグと自然文の両方が使える）。ComfyUI本体の標準ノードだけで動く。
// テキストエンコーダーは Qwen3 0.6B（CLIPLoaderの種類は stable_diffusion）、VAEは Qwen-Image のもの。
// 公式推奨: 30〜50ステップ、CFG 4〜5、サンプラー er_sde。プロンプトの頭に「masterpiece, best quality, score_7, safe,」。
const ComfyUI_T2I_Anima = {
    3: {
        inputs: {
            seed: 0,
            steps: 30,
            cfg: 4,
            sampler_name: 'er_sde',
            scheduler: 'simple',
            denoise: 1,
            model: ['16', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['13', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['18', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive Prompt)',
        },
    },
    7: {
        inputs: {
            text: '%negative%',
            clip: ['18', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Negative Prompt)',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['17', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    13: {
        inputs: {
            width: 896,
            height: 1152,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
    16: {
        inputs: {
            unet_name: 'anima-base-v1.0.safetensors',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    17: {
        inputs: {
            vae_name: 'qwen_image_vae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    18: {
        inputs: {
            clip_name: 'qwen_3_06b_base.safetensors',
            type: 'stable_diffusion',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
};

// Anima-Turbo（少ないステップで速く出す版）。公式推奨: CFG 1、8〜12ステップ。
const ComfyUI_T2I_Anima_turbo = {
    ...JSON.parse(JSON.stringify(ComfyUI_T2I_Anima)),
};
ComfyUI_T2I_Anima_turbo[3].inputs.steps = 10;
ComfyUI_T2I_Anima_turbo[3].inputs.cfg = 1;
ComfyUI_T2I_Anima_turbo[16].inputs.unet_name = 'anima-turbo-v1.1.safetensors';

// Krea 2 Turbo（Krea AI、2026-06公開）。8ステップで出す蒸留版。ComfyUI本体の標準ノードだけで動く。
// テキストエンコーダーは Qwen3-VL 4B（CLIPLoaderの種類は krea2）、VAEは Qwen-Image のもの。
// 公式テンプレートどおり cfg=1 で、ネガティブ側は空の条件（ConditioningZeroOut）を渡すため、ネガティブプロンプトは使わない。
const ComfyUI_T2I_Krea2_turbo = {
    3: {
        inputs: {
            seed: 0,
            steps: 8,
            cfg: 1,
            sampler_name: 'euler',
            scheduler: 'simple',
            denoise: 1,
            model: ['10', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['13', 0],
        },
        class_type: 'KSampler',
        _meta: {
            title: 'KSampler',
        },
    },
    6: {
        inputs: {
            text: '%prompt%',
            clip: ['11', 0],
        },
        class_type: 'CLIPTextEncode',
        _meta: {
            title: 'CLIP Text Encode (Positive Prompt)',
        },
    },
    7: {
        inputs: {
            conditioning: ['6', 0],
        },
        class_type: 'ConditioningZeroOut',
        _meta: {
            title: 'ConditioningZeroOut',
        },
    },
    8: {
        inputs: {
            samples: ['3', 0],
            vae: ['12', 0],
        },
        class_type: 'VAEDecode',
        _meta: {
            title: 'VAE Decode',
        },
    },
    9: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI',
            images: ['8', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    10: {
        inputs: {
            unet_name: 'krea2_turbo_fp8_scaled.safetensors',
            weight_dtype: 'default',
        },
        class_type: 'UNETLoader',
        _meta: {
            title: 'Load Diffusion Model',
        },
    },
    11: {
        inputs: {
            clip_name: 'qwen3vl_4b_fp8_scaled.safetensors',
            type: 'krea2',
            device: 'default',
        },
        class_type: 'CLIPLoader',
        _meta: {
            title: 'Load CLIP',
        },
    },
    12: {
        inputs: {
            vae_name: 'qwen_image_vae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    13: {
        inputs: {
            width: 1024,
            height: 1024,
            batch_size: 1,
        },
        class_type: 'EmptyLatentImage',
        _meta: {
            title: 'Empty Latent Image',
        },
    },
};
