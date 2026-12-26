# Workflow System

ComfyUI SUIのワークフローシステムの仕組みを説明します。

---

## 概要

ComfyUI SUIは、ComfyUIのAPI形式JSONワークフローに**プレースホルダー**を埋め込むことで、UIからの入力値を動的に反映させています。

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────┐
│  ユーザー入力    │ ──→ │  プレースホルダー置換  │ ──→ │  ComfyUI    │
│  (prompt, size) │     │  (WorkflowBuilder)    │     │  API実行    │
└─────────────────┘     └──────────────────────┘     └─────────────┘
```

---

## プレースホルダー一覧

### テキスト置換

ワークフロー内の文字列を**完全一致**で置換します。

| プレースホルダー | 置換内容 | 使用例 |
|-----------------|---------|--------|
| `%prompt%` | ポジティブプロンプト | CLIPTextEncodeのtext |
| `%negative%` | ネガティブプロンプト | CLIPTextEncodeのtext |
| `%AnglePrompt%` | アングルプロンプト（I2I Angle用） | 角度変更指示 |

**ワークフロー例:**
```json
{
  "6": {
    "inputs": {
      "text": "%prompt%",
      "clip": ["4", 1]
    },
    "class_type": "CLIPTextEncode",
    "_meta": { "title": "CLIP Text Encode (Positive)" }
  },
  "7": {
    "inputs": {
      "text": "%negative%",
      "clip": ["4", 1]
    },
    "class_type": "CLIPTextEncode",
    "_meta": { "title": "CLIP Text Encode (Negative)" }
  }
}
```

### 入力名マッチング

ワークフロー内の**入力名（キー名）が一致**するノードを自動検出して値を更新します。

| 入力名 | 置換内容 | 対象ノード例 |
|--------|---------|-------------|
| `seed` | シード値 | KSampler |
| `noise_seed` | ノイズシード | KSamplerAdvanced, RandomNoise |
| `width` | 画像幅 | EmptyLatentImage, EmptySD3LatentImage |
| `height` | 画像高さ | EmptyLatentImage, EmptySD3LatentImage |
| `image` | 入力画像ファイル名（I2I用） | LoadImage |

**特殊動作:**
- `seed` / `noise_seed` が `0` または `-1` の場合、**ランダム値**が自動生成されます

**ワークフロー例:**
```json
{
  "3": {
    "inputs": {
      "seed": 0,
      "steps": 20,
      "cfg": 7,
      "sampler_name": "euler",
      "scheduler": "normal",
      "denoise": 1
    },
    "class_type": "KSampler"
  },
  "5": {
    "inputs": {
      "width": 1024,
      "height": 1024,
      "batch_size": 1
    },
    "class_type": "EmptyLatentImage"
  }
}
```

### 日付プレースホルダー

ファイル名などに日時を動的に埋め込めます。

| 形式 | 説明 | 例 |
|------|------|-----|
| `%date:yyyy-MM-dd%` | 年-月-日 | 2025-01-12 |
| `%date:yyyyMMdd_HHmmss%` | 年月日_時分秒 | 20250112_143052 |
| `%date:yyyyMMdd_HHmmss_SSS%` | ミリ秒含む | 20250112_143052_123 |

**フォーマット記号:**
| 記号 | 意味 |
|------|------|
| `yyyy` | 4桁年 |
| `yy` | 2桁年 |
| `MM` | 月（2桁） |
| `dd` | 日（2桁） |
| `HH` | 時（24時間） |
| `mm` | 分 |
| `ss` | 秒 |
| `SSS` | ミリ秒 |

**ワークフロー例:**
```json
{
  "9": {
    "inputs": {
      "filename_prefix": "%date:yyyy-MM-dd%/ComfyUI_%date:yyyyMMdd_HHmmss_SSS%",
      "images": ["8", 0]
    },
    "class_type": "SaveImage"
  }
}
```

---

## 処理フロー

```
comfyuiReplacePlaceholders(workflow, requestData, Type)
    │
    ├─ createWorkflowBuilder(workflow)
    │       ... ワークフローのディープコピー作成
    │
    ├─ updateNodesByInputName({seed, noise_seed, width, height})
    │       ... 入力名でノードを検索・値を更新
    │
    ├─ (I2I/Rembg/Upscaler時)
    │   └─ updateNodesByInputName({image: uploadFileName})
    │           ... LoadImageノードに画像ファイル名を設定
    │
    ├─ updateValueByTargetValue("%prompt%", prompt)
    │       ... 全ノードの文字列を検索・置換
    │
    ├─ updateValueByTargetValue("%negative%", negative_prompt)
    │
    ├─ (Angle時)
    │   └─ updateValueByTargetValue("%AnglePrompt%", anglePrompt)
    │
    ├─ replaceDatePlaceholders()
    │       ... %date:format%を現在日時で置換
    │
    └─ build()
            ... 置換済みワークフローを返却
```

---

## ワークフロータイプ

ワークフローエディタで選択できる主なタイプは5種類です。

| タイプ | 説明 | 必須プレースホルダー |
|--------|------|---------------------|
| **T2I** | Text-to-Image | `%prompt%`, `%negative%` |
| **I2I** | Image-to-Image | `%prompt%`, `%negative%`, `image`入力 |
| **I2I_Layer** | 画像をレイヤーに分解 | `%prompt%`, `image`入力 |
| **REMBG** | 背景除去 | `image`入力 |
| **Upscaler** | アップスケール | `image`入力 |

---

## 生成モードとワークフローの関係

UIの生成モードとワークフロータイプの対応:

| 生成モード | 使用ワークフロータイプ | 備考 |
|-----------|---------------------|------|
| T2I | T2I | 通常のテキストから画像生成 |
| T2I Loop | T2I | プロンプトリストで連続生成 |
| I2I | I2I | 画像を入力として生成 |
| I2I Loop | I2I | 画像×プロンプトリストで連続生成 |
| **I2I Angle** | **I2I** | `%AnglePrompt%`を使用するI2Iワークフローが必要 |
| Image2Imageレイヤー | I2I_Layer | 1枚の画像を複数の透過レイヤーに分解し、全レイヤーを表示 |
| Upscaleループ | Upscaler | 複数画像を連続アップスケール |
| 背景除去ループ | REMBG | 複数画像を連続で背景除去 |

### 背景除去（REMBG）モデルの使い分け

デフォルトで複数のREMBGワークフローを同梱しています。モデルごとに得意分野が異なるため、
サイドバーの「ComfyUI Workflows」で有効化するワークフローを切り替えて使い分けます。
（REMBGタイプは常に1つだけが有効になります）

| ワークフロー | モデル | 得意分野 |
|-------------|--------|---------|
| `inspyrenet.json` | InspyrenetRembg | 汎用・高速。デフォルトで有効 |
| `rembg_RMBG-2.0.json` | RMBG-2.0 | 汎用で総合精度が最も高い。実写系に強い |
| `rembg_BEN2.json` | BEN2 | 速度と精度のバランスが良い。髪などの複雑な境界に強い |
| `rembg_BiRefNet-toonout.json` | BiRefNet_toonout | **アニメ/イラスト特化**。ToonOutでファインチューンされ、アニメ画像のピクセル精度が95.3%→99.5%に向上 |
| `rembg_BiRefNet-HR.json` | BiRefNet-HR | 高解像度(2048)処理。毛先などの細部に強いが、稀に過剰補正する |
| `rembg_BiRefNet-portrait.json` | BiRefNet-portrait | 人物ポートレートのマッティングに最適化 |
| `rembg_BiRefNet-matting.json` | BiRefNet-matting | 半透明・ソフトエッジ（ガラス、ベール、煙など） |

`inspyrenet.json` 以外は [ComfyUI-RMBG](https://github.com/1038lab/ComfyUI-RMBG) カスタムノードを使用します。
BiRefNet系のモデルは初回実行時にHuggingFaceから自動ダウンロードされます（各約1GB）。

ノード構成はいずれも `LoadImage` → 背景除去ノード → `SaveImage` の3ノードで、
出力はアルファチャンネル付きPNG（RGBA）です。

背景除去ノードにも `image` という入力名がありますが、値がリンク配列（`["1", 0]`）のため
入力名マッチングでは置換されません（型が一致する場合のみ置換される仕様）。
入力画像名で置換されるのは `LoadImage` の `image`（文字列）だけです。

### Qwen-Image-2.1 ワークフロー

Qwen-Image-2.1（2026-09公開、7B）は1つのモデルで生成・編集・透過PNG出力を行います。
ComfyUI本体の標準ノード（`TextEncodeQwenImage21` 等）を使うため、ComfyUIを最新（Nightly）に更新してください。
いずれも初期状態は無効なので、サイドバーの「ComfyUI Workflows」で有効化して使います。

| ワークフロー | タイプ | 内容 |
|-------------|--------|------|
| `Qwen_Image_2.1.json` | T2I | テキストから生成。2048×2048まで直接出力可能 |
| `Qwen_Image_2.1_PE.json` | T2I | 公式のプロンプト補強モデルで、短い文やタグを長い描写文に書き直してから生成する。絵の密度・光・構図が大きく良くなる（1枚約40秒） |
| `Qwen_Image_2.1_gguf.json` | T2I | GGUF量子化版。VRAMが少ない環境向け（下の注意を参照） |
| `Qwen_Image_2.1_Edit.json` | I2I | 入力画像をプロンプトの指示で編集。プロンプト内で入力画像を `<image1>` と呼べる |
| `rembg_Qwen_Image_2.1.json` | REMBG | 編集機能で背景を消す。モデルが直接透過PNGを出力する |

**必要なモデル**（[Comfy-Org/Qwen-Image-2.1](https://huggingface.co/Comfy-Org/Qwen-Image-2.1)）:

| 置き場所 | ファイル |
|---------|---------|
| `models/diffusion_models/` | `qwen_image_2.1_int8_convrot.safetensors`（高品質版は `qwen_image_2.1_bf16.safetensors`） |
| `models/text_encoders/` | `qwen3vl_8b_int8_convrot.safetensors`（高品質版は `qwen3vl_8b_bf16.safetensors`） |
| `models/vae/` | `qwen_image_2.1_vae_bf16.safetensors` |
| `models/text_encoders/`（`Qwen_Image_2.1_PE.json` のみ） | `qwen3.5_9b_qwen_image_2.1_pe_t2i.int8_convrot.safetensors`（約9.5GB） |

GGUF版は [abenzerps/Qwen-Image-2.1-Uncensored-GGUF](https://huggingface.co/abenzerps/Qwen-Image-2.1-Uncensored-GGUF) の
`qwen-image-2.1-UC-Q4_K_M.gguf` を `models/diffusion_models/` に置きます（テキストエンコーダーとVAEは上と同じ）。
このGGUFは city96版のComfyUI-GGUFでは読み込めず、Qwen-Image-2.1に対応した leejet版（[leejet/ComfyUI-GGUF](https://github.com/leejet/ComfyUI-GGUF)）が必要です。
VRAM 12GBなら、GGUF版ではなく公式のint8版で動きます。

**注意点:**
- cfgは公式推奨の1。この値ではネガティブプロンプトは効きません
- 画質はプロンプトの長さで大きく変わります。短い文やタグだけだと平板な絵になりやすいため、`Qwen_Image_2.1_PE.json` を使うか、服装・髪・光・背景・画風を文章で詳しく書いてください。`masterpiece` などの品質タグは効きません
- タグで書くと一部が無視されることがあります（例: セーラー服がブレザーになる）。文章で書く方が指示どおりになります
- 日本語の文字（吹き出しのセリフ等）は正確に描けます。ただし「」で囲んだ文字は括弧ごと描かれます
- 2048×2048で出すと細部は増えますが、1024の約8倍の時間がかかります
- まれに特定のシードで編集の指示が無視され、入力画像をくっきりさせただけの結果になります（約50回中1回）。その時はシードを変えてください
- 背景除去の出力サイズは入力と数ピクセル違うことがあります（例: 832×1216 → 832×1248）
- 透過画像を作るときは、プロンプトを `This is an RGBA format image with transparency. （内容）. The image has an alpha channel and a transparent background.` の形にします
- 旧Qwen-Image（20B）やQwen-Image-Edit-2511用のLoRAは構造が違うため効きません
- 同梱の `ImageEdit_MultiAngle.json` が使うアングル変更LoRAは2511専用で、2.1用は未公開です。I2I Angleモードは従来どおり2511のワークフローを使います

### Krea 2 ワークフロー

Krea 2（Krea AI、2026-06公開）の蒸留版 Turbo を8ステップで動かします。ComfyUI本体の標準ノードだけで動きます。
初期状態は無効なので、サイドバーの「ComfyUI Workflows」で有効化して使います。

| ワークフロー | タイプ | 内容 |
|-------------|--------|------|
| `Krea2_turbo.json` | T2I | テキストから生成（8ステップ、cfg 1） |

**必要なモデル**（[Comfy-Org/Krea-2](https://huggingface.co/Comfy-Org/Krea-2)）:

| 置き場所 | ファイル |
|---------|---------|
| `models/diffusion_models/` | `krea2_turbo_fp8_scaled.safetensors`（約13GB） |
| `models/text_encoders/` | `qwen3vl_4b_fp8_scaled.safetensors`（約5GB） |
| `models/vae/` | `qwen_image_vae.safetensors`（Qwen-Imageと同じもの） |

**注意点:**
- 公式テンプレートと同じくネガティブ側は空の条件を渡すため、ネガティブプロンプトは効きません

### Ming-Image-0.2 レイヤー分解ワークフロー

Ming-Image-0.2-Design-Layer（inclusionAI、6B）は、1枚の絵を複数の透過PNGレイヤーに分解します。
隠れていた部分は描き足されます。ComfyUI本体の標準ノードだけで動きます（0.49.0で確認）。
左メニューの「Image2Imageレイヤー」で使います。

| ワークフロー | タイプ | 内容 |
|-------------|--------|------|
| `Ming_Image_0.2_Layer.json` | I2I_Layer | 入力画像を、プロンプトで指定したレイヤーに分解（12ステップ） |

**必要なモデル**（[Comfy-Org/Ming-Image](https://huggingface.co/Comfy-Org/Ming-Image)）:

| 置き場所 | ファイル |
|---------|---------|
| `models/diffusion_models/` | `ming_image_0.2_design_layer_int8_convrot.safetensors`（約6GB） |
| `models/text_encoders/` | `ming_image_0.2_ling_mini_2.0_layer_w4a8.safetensors`（約13GB） |
| `models/vae/` | `ming_image_vae_bf16.safetensors`（約0.3GB） |

**テンプレート**（「テンプレート」欄で切り替え。書き換えると「自分で書く」に変わり、その文も残ります）:

| テンプレート | 分かれるレイヤー |
|-------------|----------------|
| イラスト | 主役 / 手前の物・効果 / 背景 |
| 主役と背景の2枚 | 主役 / 背景 |
| キャラのパーツ分け | 前髪 / 顔 / 服 / 体 / 後ろ髪 / 背景 |
| 漫画（文字類・コマ・紙） | 吹き出し・文字・擬音 / コマ / 紙 |
| 漫画（吹き出しと擬音を別々に） | 吹き出し / 擬音 / コマ / 紙 |
| ポスター・デザイン | 文字 / 絵・飾り / 背景 |

**自分で書く場合**（手前のレイヤーから順に、英語で書く）:

```
Layer 1: The long sword with a glowing red blade.
Layer 2: The female knight with long white hair and black armor.
Layer 3: The background with a gothic castle and a full moon.
```

**注意点:**
- レイヤー数は `Layer` の行数で決まります。枚数を含む先頭の文（`Number of layers: N` など）は生成時に自動で付きます
- 「漫画（吹き出しと擬音を別々に）」は、小さい吹き出しが多いページでは吹き出しが擬音側に混ざることがあります
- 1回の実行で「レイヤー数＋1」枚を保存します。画面にはすべて表示され、番号の末尾が `-0` のものが全体の絵、`-1` 以降がレイヤー1からの順です
- 画面の幅・高さは効きません。入力画像の縦横比のまま、「分解する解像度」の512（約0.25メガピクセル）か1024（約1メガピクセル）で処理します
- 1024は、VRAM 12GBでは7レイヤーまで動きました。9レイヤーはエラーになりました
- ネガティブプロンプトは効きません

### Kandinsky ImageSR 2.0 アップスケールワークフロー

Kandinsky ImageSR 2.0（Kandinsky Lab、2026-11公開）は拡散モデルによる1ステップの超解像です。
ESRGAN系より細部（髪・布・文字）を描き足して拡大します。
初期状態は無効なので、サイドバーの「ComfyUI Workflows」で有効化して使います。

| ワークフロー | タイプ | 内容 |
|-------------|--------|------|
| `Upscaler_Kandinsky_ImageSR_2.0.json` | Upscaler | 2倍に拡大（`scale` を `4x` にすると4倍） |

**必要なカスタムノード**: [ComfyUI-KandinskySR](https://github.com/PedroMarinhoDev/ComfyUI-KandinskySR)（ComfyUI Managerで「Kandinsky SR」を検索）

**必要なモデル**（[PedroMarinhoDev/Kandinsky-SR-ComfyUI](https://huggingface.co/PedroMarinhoDev/Kandinsky-SR-ComfyUI)）:

| 置き場所 | ファイル |
|---------|---------|
| `models/diffusion_models/kandinsky-sr/` | `kandinsky_image_sr_2.0_int8_convrot.safetensors`（約5GB。高品質版は `kandinsky_image_sr_2.0_bf16.safetensors`、約9GB・VRAM約12GB） |
| `models/vae/` | `ae.safetensors`（FLUX.1のVAE） |

**注意点:**
- `UpscaleModelLoader` を使わないため、画面の「アップスケーラーモデル」の選択はこのワークフローには効きません
- `creativity`（0〜8、既定4）を上げるほど細部を多く描き足します。元画像から離れたくない場合は下げてください
- シードはありません。同じ入力からは同じ出力になります

### I2I Angleモードについて

I2I Angleモードは特別なワークフロータイプではなく、**I2Iワークフロー**を使用します。

ただし、ワークフロー内に `%AnglePrompt%` プレースホルダーが必要です。
デフォルトの `ImageEdit_MultiAngle.json` がこれに対応しています。

```json
// ImageEdit_MultiAngle.json の一部
"112": {
  "inputs": {
    "prompt": "%AnglePrompt%",  // ← ここにアングル指示が入る
    "clip": ["93", 0],
    "vae": ["95", 0],
    "image1": ["107", 0]
  },
  "class_type": "TextEncodeQwenImageEditPlus"
}
```

---

## カスタムワークフローの作り方

### 1. ComfyUIでワークフローを作成

通常通りComfyUIでワークフローを構築します。

### 2. API形式でエクスポート

ComfyUIの設定で「Enable Dev mode」を有効にし、「Save (API Format)」でエクスポートします。

### 3. プレースホルダーを埋め込む

エクスポートしたJSONを編集し、動的に変更したい値をプレースホルダーに置き換えます。

**編集例:**
```json
// Before
"text": "masterpiece, best quality, 1girl"

// After
"text": "%prompt%"
```

### 4. SUIに登録

1. サイドバーの「ComfyUI Workflows」をクリック
2. 「ワークフロー追加」でJSONをペースト
3. タイプを選択（T2I/I2I等）
4. 保存して有効化

---

## 実装詳細

### ComfyUIWorkflowBuilder クラス

ワークフローの値を置換するビルダークラスです。

```javascript
const builder = createWorkflowBuilder(workflow);

builder
  .updateNodesByInputName({ seed: 12345, width: 1024, height: 1024 })
  .updateValueByTargetValue("%prompt%", "1girl, masterpiece")
  .updateValueByTargetValue("%negative%", "bad quality")
  .replaceDatePlaceholders();

const newWorkflow = builder.build();
```

**メソッド:**

| メソッド | 説明 |
|---------|------|
| `updateNodesByInputName(inputs)` | 入力名が一致するノードの値を更新 |
| `updateNodesByType(classType, inputs)` | クラスタイプが一致するノードの値を更新 |
| `updateValueByTargetValue(target, value)` | 文字列を検索して置換 |
| `replaceDatePlaceholders()` | 日付プレースホルダーを置換 |
| `build()` | 置換済みワークフローを返却 |

### 関連ファイル

| ファイル | 役割 |
|---------|------|
| `js/ai/ComfyUI/v2/comfyui-workflow-builder.js` | WorkflowBuilderクラス |
| `js/ai/ComfyUI/v2/comfyui-util.js` | `comfyuiReplacePlaceholders()`関数 |
| `js/ai/ComfyUI/v2/comfyui_workflow/*.js` | デフォルトワークフロー定義 |
