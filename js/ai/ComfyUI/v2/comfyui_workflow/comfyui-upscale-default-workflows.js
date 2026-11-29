const ComfyUI_Upscaler = {
    1: {
        inputs: {
            image: 'RealESRGAN_00001_.png',
        },
        class_type: 'LoadImage',
        _meta: {
            title: 'Load Image',
        },
    },
    4: {
        inputs: {
            model_name: 'RealESRGAN_x4plus_anime_6B.pth',
        },
        class_type: 'UpscaleModelLoader',
        _meta: {
            title: 'Load Upscale Model',
        },
    },
    5: {
        inputs: {
            upscale_model: ['4', 0],
            image: ['1', 0],
        },
        class_type: 'ImageUpscaleWithModel',
        _meta: {
            title: 'Upscale Image (using Model)',
        },
    },
    6: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_hhmmss_SSS%',
            images: ['7', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
    7: {
        inputs: {
            upscale_method: 'lanczos',
            megapixels: 4.000000000000001,
            resolution_steps: 10,
            image: ['5', 0],
        },
        class_type: 'ImageScaleToTotalPixels',
        _meta: {
            title: 'Scale Image to Total Pixels',
        },
    },
};

// Kandinsky ImageSR 2.0（拡散モデルによる1ステップ超解像）。
// ComfyUI-KandinskySR カスタムノードを使う。ESRGAN系と違い UpscaleModelLoader を使わないため、
// 画面のアップスケーラーモデル選択はこのワークフローには効かない。
// 既定の Upscaler.json（4倍→約4MPに縮小）と出力サイズを揃えるため2倍にしている。
const ComfyUI_Upscaler_KandinskyImageSR2 = {
    1: {
        inputs: {
            image: 'example.png',
        },
        class_type: 'LoadImage',
        _meta: {
            title: 'Load Image',
        },
    },
    2: {
        inputs: {
            model: 'kandinsky-sr/kandinsky_image_sr_2.0_int8_convrot.safetensors',
        },
        class_type: 'KandinskyImageSRLoader',
        _meta: {
            title: 'Load Kandinsky Image SR Model',
        },
    },
    3: {
        inputs: {
            vae_name: 'ae.safetensors',
        },
        class_type: 'VAELoader',
        _meta: {
            title: 'Load VAE',
        },
    },
    4: {
        inputs: {
            scale: '2x',
            creativity: 4,
            tile_batch_size: 1,
            kernels: 'fast',
            model: ['2', 0],
            vae: ['3', 0],
            image: ['1', 0],
        },
        class_type: 'KandinskyImageSRUpscale',
        _meta: {
            title: 'Kandinsky Image SR Upscale',
        },
    },
    5: {
        inputs: {
            filename_prefix: '%date:yyyy-MM-dd%/ComfyUI',
            images: ['4', 0],
        },
        class_type: 'SaveImage',
        _meta: {
            title: 'Save Image',
        },
    },
};
