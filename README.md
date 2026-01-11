# Sensory Keyboard 🎹✨

音、色、光が完璧に連動する、没入型感覚キーボード・アプリケーション。

![Sensory Keyboard Header](file:///Users/y.tsuchida/.gemini/antigravity/brain/78c1119d-0adb-4461-9efc-e77cc4739e29/key_press_visuals_1768048409034.png)

## 概要

Sensory Keyboardは、キーボードを叩くという日常の行為を「多感覚的な体験」へと変えるインタラクティブ・アプリケーションです。Web Audio APIによる本格的なサウンド合成と、Canvas APIによる物理演算に基づいた動的なビジュアルが、あなたの入力をリアルタイムで芸術的な表現へと昇華させます。

## 主な機能

### 1. 多彩な音響表現（Audio Synthesis）
3つの独立したシンセサイザー・レイヤーと、リズムセクションを搭載しています。
- **Sub Bass (1〜8)**: 腹を揺さぶる重低音。
- **Pluck Lead (Q〜I)**: 鋭く煌びやかなメロディライン。
- **Ambient Pad (A〜K)**: 空間を包み込む柔らかな和音。
- **Percussion (Z〜M)**: キック、スネア、ハイハット、クラップ、タム。
- **DJ FX (O, P)**: レゾナンスを活かしたスクラッチ・エフェクト。

### 2. 没入型ビジュアル（Visual Mapping）
音と映像が数学的・感覚的に結びついた独自の描画エンジン。
- **空間マッピング**: 音の高さ（周波数）が画面の「高さ」に、キーの物理位置が「左右」に連動。
- **色彩の共感覚**: 低音は暖色（赤系）、高音は寒色（青系）へと、周波数に基づきロジカルに変化。
- **発光（Bloom）モード**: 加算合成を採用し、演奏の盛り上がりに合わせて画面が幻想的に輝きます。
- **物理演算パーティクル**: `SPACE` キーで重力に従って降り注ぐ「紙吹雪（Confetti）」を生成。

### 3. パフォーマンス・マネジメント
- **録音 & 再生**: `R` キーで入力をミリ秒精度で記録し、`P` キーで完全に再現。
- **永続化**: `S` キーで演奏データを JSON として保存。`L` キーで過去の演奏をロード。

## 操作方法

| キー | アクション | 説明 |
| :--- | :--- | :--- |
| **画面クリック** | **START** | アプリを開始し PLAY モードへ移行 |
| **1 〜 8** | **Bass** | 各音階の重低音を出力 |
| **Q 〜 I** | **Lead** | 鋭いリードシンセ音を出力 |
| **A 〜 K** | **Pad** | 広がりのあるパッド音を出力 |
| **Z 〜 M** | **Drums** | ドラムおよびパーカッション |
| **SPACE** | **Explosion** | 紙吹雪の爆発と特殊サウンド |
| **R** | **Record** | 録音の開始 / 停止 |
| **P** | **Playback** | 録音データの再生 |
| **S** | **Save** | 演奏データの JSON エクスポート |
| **L** | **Load** | 演奏データの JSON インポート |
| **ESC** | **Standby** | 全ての音を止め、待機画面へ |

## 技術スタック
- **Language**: Vanilla JavaScript (ES6+)
- **Audio**: Web Audio API (Oscillators, BufferSource, Gain, BiquadFilters)
- **Visual**: Canvas API (Physics-based particle system, GlobalCompositeOperation)
- **Architecture**: Event-driven state management

---
*Created by Antigravity - Advanced Agentic Coding*
