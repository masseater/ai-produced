# ツール選定の記録

2026-10-04に、ボカロ曲を1曲作る前提で制作ツールを選んだ。
工程は作詞、作曲、編曲、歌声合成、ミックスとマスタリング、映像である。

## 前提として決めたこと

AIは画面操作をしない。クリックやスクリーンショットで操作すると、音楽的な判断より操作の下手さを測る実験になるからである。
ツールはMCP、スクリプト、プロジェクトファイルだけで操作し、既存のMCPがなければ自作する。
作業は当初ユーザーのMac（mac-mini・Apple M4・macOS 26.5）で行い、2026-11-15にMacを手放してからはユーザーのWindows PCで行う。
AIは音を直接聴けないため、書き出した音声を解析して判断する仕組みを別に用意する。

## DAW

ユーザーはFL Studioを持っているが、REAPERを選んだ。
FL StudioのMac向けMCPでは、プラグインの読み込みとオートメーションの作成ができない。ピアノロールへの反映にもキー送信が要る。
REAPERはReaScriptからほぼ全操作ができ、既存のMCPも多い。
代わりにFL Studio付属のプラグインはREAPERから扱えないため、音源は単体のプラグインを都度追加する。

| ツール    | 主な既存MCP                                            | 画面操作なしでできないこと                      |
| --------- | ------------------------------------------------------ | ----------------------------------------------- |
| FL Studio | joanj94/fl-studio-mcp、calvinw/fl-studio-mcp           | Macでのプラグイン読み込み、オートメーション作成 |
| REAPER    | shiehn/total-reaper-mcp、TwelveTake-Studios/reaper-mcp | 目立った欠落はない                              |

REAPERの操作は、既存のMCPを使わずに公式のReaScript APIを直接呼ぶ。
2026-10-10にtotal-reaper-mcpのREADMEを確認した。このMCPもReaScriptを呼ぶLuaのブリッジで、REAPERの起動設定にブリッジを常駐させ、MCPクライアントからの対話で使う作りである。
エフェクトのつまみをdBやHzの表示値で指定する方法はREADMEに書かれていない。
同じ日にTwelveTake-Studios/reaper-mcpのREADMEも確認した。こちらもREAPER内のLuaブリッジとファイルでやり取りし、書き出しの機能を持つ。
ただしサーバーはMCPクライアントの接続を待つ作りで、シェルから個々の操作を呼ぶ方法は書かれていない。表示値で指定できるのはReaEQの帯域だけで、Surge XTなど他のプラグインは未記載である。
制作では、シェルから決まった手順で何度でも同じ結果を書き出すことと、表示値でつまみを合わせることが要る。
そこで公式の起動オプション（-nonewinst）でLuaスクリプトをREAPERに渡し、表示値はTrackFX_FormatParamValueNormalizedで探して合わせる。

Surge XTの音色は、songs/001-mou-ikkai/04-reaper/surge.luaが.fxpの中身をREAPER公式APIのvst_chunkに渡して読み込む。
2026-10-10に代わりの手段を調べた。REAPERのTrackFX_SetPresetは、VST3ではファイルとして.vstpresetしか受け付けず、Surge XTの音色ファイルは独自の.fxpである。
Surge XT 1.3のOSCには/patch/loadがある。ただし受信は楽器ごとの設定で有効にし、ポートも割り当てる必要がある。読み込みは非同期の予約である。
ReaPackにも、Surge XTの.fxpをトラックへ読み込むスクリプトは見つからなかった。
読み込む中身は、.fxpの先頭60バイトを除いた残りである。60バイトは、Surge XTが.fxpを保存するときに書くfxChunkSetCustomの大きさである（src/common/SurgeSynthesizerIO.cpp）。内訳は4バイトの値7つ、28バイトの音色名、4バイトの中身の長さである。
vst_chunkに渡す枠（中身の長さ・1・中身・8バイトの0）は、2026-10-06にREAPERが書き出したSurge XTの状態と同じ形に合わせたもので、REAPERの仕様書には書かれていない。
REAPERのAPIにはbase64の関数が無いため、純Luaのiskolbin/lbase64（パブリックドメインとMITから選べるライセンスで、コミットc261320を使う）を同じフォルダに置いて使う。

## 歌声

候補はOpenUtauとSynthesizer V Studio 2である。
OpenUtauのプロジェクト（.ustx）はYAMLなので、ノート、歌詞、ピッチ、表情曲線まで全部をファイルとして書ける。
公式には画面なしで書き出す機能がない。
既存のOpenUtau-HeadlessはOpenUtau全体のフォークで、コマンドは書き出しと歌手一覧だけである。ピッチの自動生成や音素の書き出しはできない。
制作ではこの2つを使う。songs/001-mou-ikkai の `vocal` タスク（`bin/vocal.ts`）は毎回--phonemesで音素を書き出して「っ」の扱いなどを検査し、PITCHを指定したときは--pitchでピッチを自動生成してから書き出す。
turboegg1145/OpenUtau-MCPは.ustxの生成と表情曲線を扱うが、音声のプレビューは独自の合成で、OpenUtau本体の書き出しは使わない。
OpenUtau Issue #1615は画面なしの書き出しを求める要望である。報告者はOpenUtau.CoreのPlaybackManager.RenderToFilesを呼んだが、画面側のスレッドを前提とする処理で詰まった。返答のないまま「not planned」で閉じられた。
そこでOpenUtau本体の固定したコミットを参照するtools/openutau-renderを作った。Issueと同じRenderToFilesを、自前の処理ループを画面スレッドの代わりに渡して呼び、画面の「Export Wav」と同じ処理で書き出す。
2026-10-06の追加時のコミットには画面なしのレンダラーが無かったと書いたが、OpenUtau-Headlessは2026-10-04に見つけていた。上の理由で使わない。
Synthesizer Vはtatat/svs-mcpでノート、歌詞、音素を入力できる。
歌手の選択にはスクリプトAPIがなく、スクリプトから書き出せるかも未確認である。
まずOpenUtauで全工程を通し、歌声の質が足りなければSynthesizer Vに切り替える。

## 映像

RemotionはReactのコードで映像を作るため、そのままAIが扱える。
3Dの演出にはBlenderのPython APIを使う。

## 分析wikiの閲覧と検索

apps/wikiは、docs/wiki/のMarkdownを読んで日本語の自然文で意味検索するアプリである。
要件は、ページを足すだけで一覧と検索に入ること、手書きの索引を持たないこと、Cloudflare Workers上でAlchemyからデプロイできることである。
2026-10-04の作成時に検討の記録が残っていたのは、Cloudflare AI SearchとVectorizeの2つだけだった。
2026-10-10に、静的wiki生成器と検索ライブラリも公式ドキュメントで確認した。

Starlightの既定の検索はPagefindで、ほかにAlgolia DocSearchとTypesense DocSearchのプラグインがある。
VitePressの既定の検索はMiniSearchによるあいまいな全文検索で、ほかにAlgolia DocSearchとPagefind、Typesense、Cloudflare AI Searchのプラグインがある。
Pagefindは日本語の分かち書きに対応するが、語の一致で探す全文検索であり、意味検索の機能はない。
MiniSearchとAlgolia DocSearchの既定のモードも、語で探す検索である。
Algolia DocSearchとTypesenseは外部の検索サービスに索引を同期する作りで、Workersだけでは完結しない。
VitePressのCloudflare AI Searchプラグインは、作成時にR2への本文同期の手段がないため見送ったAI Searchを使う。
したがって、どちらの生成器を選んでも日本語の意味検索は別に用意する必要があり、置き換えても自作の部分は減らない。

Oramaはベクトル検索を持ち、埋め込みを生成するプラグインはTensorFlow.jsのUniversal Sentence Encoderを使う。
このプラグインのモデルは差し替えられず、多言語の埋め込みを使うには自分で作ったベクトルを渡すことになる。
自分で渡す場合でも、Workers AIの呼び出しと節ごとの分割は自作のまま残る。
Oramaが置き換えるのはコサイン類似度と並べ替えの十数行だけで、依存を足すほどの得がないため採用しなかった。

CloudflareでWorkersからベクトル検索をする公式の手段はVectorizeである。
2026-10-10にVectorizeの公式ドキュメントとAlchemy 2.0.0-beta.81の実装を確認した。
Alchemyはインデックスを作ってWorkerに結び付けられる。
ただしベクトルの投入はWorkerの実行時にupsertを呼ぶ作りで、デプロイ時にwiki本文を入れる手段はない。
Vectorizeのinsert、upsert、deleteByIdsは非同期で、反映には通常数秒かかるとされ、上限の保証はない。
採用すると、本文の変化を検出して埋め込み直す処理、消えたページのベクトルを消す処理、反映待ちの処理を自作することになる。
その量は、今の実装で自作しているコサイン類似度と並べ替えの十数行より多い。
2026-10-10時点のwikiは25ページ、約150節で、768次元のベクトルをWorkerのメモリに持っても問題にならない。
Workers上の小規模な意味検索で、全件のコサイン計算とVectorizeのどちらを選ぶべきかを論じた記事やissueも探したが、見つからなかった。
見つかったのはVectorizeの使い方の解説だけで、メタデータでの絞り込みが要るならVectorizeを選ぶという判断材料が得られた。
今のwikiは検索結果を属性で絞り込まないため、この点でも採用の理由にならない。
ページ数が数百を超えてWorker内で全ベクトルを持つのが重くなるか、属性での絞り込みが要るようになったら、Vectorizeへの移行を改めて検討する。

## 参照素材の置き場

2026-10-11に、原曲の音源、ステム、採譜MIDIなど他人の曲に由来する素材の置き場を決めた。
それまでは「リポジトリの外」としか決めておらず、スレッドごとに置き場がばらつき、採譜をやり直していた。
条件は、このリポジトリがpublicなので公開されないこと、クラウドのスレッドとMac mini常駐のスレッドの両方から同じ手順で取れること、の2つである。
クラウドのスレッドはプロジェクトのリポジトリ設定にあるGitHubリポジトリだけを取得でき、Mac miniとの受け渡しもGitHubのブランチで行っている。

| 候補                                             | 合わなかった点                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------- |
| このリポジトリのGit LFS                          | publicなのでLFSの中身も公開される                                                |
| `.gitignore` した `reference/`・`downloads/`     | 手元にしか残らず、別のスレッドやMac miniから取れない                             |
| プロジェクトの共有フォルダ（/mnt/project-files） | クラウドのスレッドだけが読め、Mac miniからpullできない                           |
| git-annex、DVC                                   | 保存先として別のストレージと認証を用意する必要があり、クラウドで新たな認証が要る |
| クラウドストレージ（S3、R2など）                 | 同じく認証情報を環境ごとに配る必要があり、環境変数を増やさない方針に反する       |

そこでprivateリポジトリ masseater/ai-produced-reference を別に作り、Git LFSで置くことにした。
今の受け渡しと同じGitHubの認証とgitの操作だけで、クラウドとMac miniの両方から取れる。
曲ごとのフォルダを `audio`・`stems`・`midi`・`analysis` で分けるのは、原音、分離した音、採譜、そこから作った中間データを区別して、採譜済みかどうかをフォルダの有無で判断できるようにするためである。
自分だけが使うprivateリポジトリへの保存は私的な複製の範囲と考えたが、法的な確認はしていない。
複数人で共有するようになったら、置き場を改めて検討する。

## 参照

- [joanj94/fl-studio-mcp](https://github.com/joanj94/fl-studio-mcp)
- [calvinw/fl-studio-mcp](https://github.com/calvinw/fl-studio-mcp)
- [shiehn/total-reaper-mcp](https://github.com/shiehn/total-reaper-mcp)
- [TwelveTake-Studios/reaper-mcp](https://github.com/TwelveTake-Studios/reaper-mcp)
- [tatat/svs-mcp](https://github.com/tatat/svs-mcp)
- [turboegg1145/OpenUtau-MCP](https://github.com/turboegg1145/OpenUtau-MCP)
- [boxboy523/OpenUtau-Headless](https://github.com/boxboy523/OpenUtau-Headless)
- [OpenUtau Issue #1615](https://github.com/openutau/OpenUtau/issues/1615)
- [Starlight Site search](https://starlight.astro.build/guides/site-search/)
- [VitePress Search](https://vitepress.dev/reference/default-theme-search)
- [Pagefind Multilingual search](https://pagefind.app/docs/multilingual/)
- [Orama Plugin Embeddings](https://docs.orama.com/open-source/plugins/plugin-embeddings)
- [Vectorize Limits](https://developers.cloudflare.com/vectorize/platform/limits/)
- [Vectorize Client API](https://developers.cloudflare.com/vectorize/reference/client-api/)
- [jamorasep](https://pypi.org/project/jamorasep/)
- [pyloudnorm](https://github.com/csteinmetz1/pyloudnorm)

## 自作の補助ツール

2026-10-10に、tools/にある自作ツールのうち次の4つについて既存の代わりを調べた。

2026-11-15、リポジトリでPythonが使用されなくなったため、tools/内のPythonツールがRustで書き直された。
score-midi、lyric-timing、mora-check、ustx-from-vocal、midi-rppはtools/songクレートのバイナリとなった。
最初の楽曲の出力結果は、コミット済みファイルとバイト単位で一致している：02-composition/generatedのMIDIファイルとテーブル、ビデオタイミングのJSON、REAPERプロジェクトである。
.ustxファイルはYAMLデータとして一致しており、異なるのはクォート形式のみである。
クレートのテストはこれらの出力を検証するため、ツールとコミット済みファイルの乖離が生じた場合はverifyが失敗する。

かなをモーラに分ける場合、もはやjamorasepは使われない。
このクレートは、小さな仮名を直前の仮名に結合し、score-midiが既に行っていたように、表から母音を読み取る。
メンテナンスされているRustのクレートではこの分割は行われない。wana_kanaは仮名をローマ字に変換するが、モーラの分割は行わない。
無声化しやすい音の判定は手書きのまま残す。pyopenjtalkは話し言葉の無声化を返すが、歌では音の長さで無声化が変わり、判定の前提が合わない。

lyric-timingの残りは、score.tomlとvocal.tsvを動画用のJSONへ変える処理である。
歌詞と時刻を扱う既存の形式はLRCなどの行単位のもので、モーラごとの16分音符の位置とフックの印は表せない。
変換元と変換先はどちらもこのリポジトリ独自の形式なので、変換の部分は自作のままにする。

ustx-from-vocalはturboegg1145/OpenUtau-MCPと比べた。
OpenUtau-MCPの.ustx生成は歌詞、長さ、音高だけを読み、ピッチ点とビブラートは固定値、表情曲線は空で書き出す。
声色（clr）、ポルタメント、ビブラートの量、息継ぎの音符、DiffSingerの曲線（brec・tenc・voic・velc・dyn）は書けない。
OpenUtau本体のMIDI読み込みも同様に、ノートと歌詞以外を持ち込めない。
.ustxファイルはpyyamlではなくserde-saphyrで記述されている。
公式シリアライザ（Ustx.Load/Save）は生成には使わない。`vocal` タスクがtools/openutau-renderの--saveで生成した.ustxを読み込んで保存し直すので、形式の誤りはそこで止まる。生成をC#へ移すと、調声の設定を変えるたびにMacでOpenUtau本体ごとビルドが要る。

mix-metrics と tempo-octave は現在、tools/audio クレートのバイナリとなっており、ボーカルセクションの測定値はその vocal-sections のバイナリとなっている。
このクレートでは、STFT、RMS、オンセット、スペクトル重心と平坦度、pyin、HPSS、ビートトラッキング、テンポグラムの測定に、librosa の Rust 移植版である sonara を呼び出している。
ラウドネス、ラウドネス範囲、真のピークは、libebur128 の移植版である ebur128 クレートから取得される。
テスト信号では、ffmpeg の ebur128 フィルターと同等の積分ラウドネスと真のピークが得られ、ラウドネス範囲は 0.1 LU 低かった。
--judge オプションは、C ライブラリを使用せずに Opus をエンコードする Rust クレートが存在しないため、引き続き ffmpeg を用いて Opus にエンコードされる。
比較のために Python の librosa は実行されていない。そのためクレートのテストでは、既知の応答を持つ信号（-23 dBFS の 1 kHz 正弦波・既知のテンポのドラムパターン・無音後の定常トーン）に対して tools を検証している。
帯域の比率はessentiaのEnergyBandRatioでも求められるが、参照曲の分析と同じSTFTと帯の区切りで比べる必要があるため、librosaと同じSTFTから計算する形を続ける。essentiaはAGPLで、導入も別に要る。

tools/のmidi-rppとtempo-octaveは、追加時のコミットに既存の手段と比べた結果がある。MIDIソースを扱えないreathonは採らなかった。
REAPERプロジェクトはクレート自体によって記述されている。というのも、RustのクレートでRPPファイルを記述するものはなく、rpp-parserは単にそれらを読み取るだけだからだ。
REAPER公式のInsertMediaでMIDIファイルを読み込めば、このイベント行の組み立ては不要になりうる。ただしテンポとセクションのマーカーを同時に入れられるかはMacで試していない。
tempo-octaveは、librosa、madmom、essentiaの拍追跡がテンポの候補を出すだけで、倍と半分のどちらが正しいかをドラムの役割から決める手段を持たないため自作した。
lyric-timingについて上に書いた「LRCなどは行単位」は、モーラ単位の時刻を持つ形式を検索して確かめたものではない。

## 音声からMIDIへの採譜

2026-10-11に、参照曲の分析に使う採譜モデルを比べた。
題材はフロクロ「ただ選択があった」のステムで、作者が公開したMIDIを正解にした。
判定はmir_evalのノート一致で、発音の誤差50ms以内かつ同じ音高を正解とし、ステムとMIDIの時刻のずれは±100msの範囲で最良の値を取った。
計算はクラウドのCPU（4コア）だけで行った。

| モデル                         | ピアノ F1 | arp1 F1 | ベース F1 |
| ------------------------------ | --------- | ------- | --------- |
| Basic Pitch 0.4（CLIの既定値） | 0.698     | 0.976   | 0.551     |
| Transkun                       | 0.844     | 0.690   | 0.570     |
| Kongらのピアノ採譜             | 0.855     | 未計測  | 未計測    |
| YourMT3+（YPTF.MoE+Multi）     | 0.883     | 0.205   | 0.239     |
| MuScriptor 0.3 small           | 0.870     | 0.992   | 0.043     |
| MuScriptor 0.3 medium          | 0.873     | 0.988   | 未計測    |

ピアノはYourMT3+が最も良かった。ピアノの適合率が0.8前後に留まるのは、MIDIに無い音がステムに入っているためとみられる。Transkunの誤検出327個のうち236個をBasic Pitchも独立に検出している。
arp1（シンセのプラック）はBasic Pitchだけが拾えた。TranskunとYourMT3+は、短い音の連打の半分以上を取りこぼした。
ベースはどのモデルも適合率が0.4前後になる。誤検出の大半は正解の1オクターブ下で、ステムに1オクターブ下の層が重なっているためである。
YourMT3+にオフボーカルのミックスを丸ごと渡すと、ピアノのF1は0.701だった。ステムの無い曲でも、Basic Pitchにステムを渡した場合と同程度に採れる。
Basic Pitchのpredict()は最短音長の既定値が約128msで、CLIの既定値58msと違う。140BPMの16分音符（107ms）を落とすため、tools/transcribeはCLIの既定値を使う。

MuScriptorは無音の区間にも音を出す。small のarp1では830音のうち264音がデジタル無音の区間にあった。発音から80msの音量が−60dBFS以下の音を消すと、arp1のF1は0.786から0.992になった。表の値はこの処理の後である。
MuScriptorのベースは、採った音の8割が正解の1オクターブ下だった。ステムに重なる1オクターブ下の層を基音として拾っている。
smallはCPUで126秒の曲を約100秒で採る。mediumはその約2倍かかり、smallより良くならなかった。

tools/transcribeは、既定でMuScriptorのsmallを使い、無音の音を消す処理を足す。transcription-scoreはmir_evalのノート一致を移植したもので、正解のMIDIと比べる。
2026-11-15に、採譜のツールをPythonから移した。MuScriptorは、smallをONNXに変換したもの（Hugging Faceのunifolia/muscriptor-small-onnxをリビジョンを固定して使う）をtractで動かす。出力はONNX Runtimeと約1e-5以内で一致する。mediumにはONNXへの変換が無いため、使えるのはsmallだけである。Basic Pitchは、モデルを同梱したRustへの移植のbasic-pitch-rsで動かす。
YourMT3+は推論にPyTorchが要るため使うのをやめた。ピアノはMuScriptor smallでもほぼ同じ値が出る（0.883に対して0.870）。
MuScriptorの重みはCC BY-NC 4.0で、非商用の分析に限って使う。

## 導入済みの環境

2026-10-04にmac-miniへ導入した。2026-11-15にMacを手放したので、この表は当時のMacの記録である。

| ツール              | 版                         | 場所                        |
| ------------------- | -------------------------- | --------------------------- |
| REAPER              | 7.81                       | /Applications/REAPER.app    |
| OpenUtau            | 0.1.565（Apple Silicon版） | /Applications/OpenUtau.app  |
| Nishiren DiffSinger | v2.0                       | ~/Library/OpenUtau/Singers/ |

シンセはSurge XT 1.3.4を使う。Vitalは配布元へのログインが要るため見送った。
REAPERの操作と書き出しは、起動中のREAPERにLuaスクリプトを渡して行う。手順はsongs/001-mou-ikkai/04-reaper/にある。

## 歌声ライブラリの規約

Nishiren DiffSingerの作者はGardananaである。
非商用の利用には許可が要らず、商用の利用には作者の個別許可が要る。
公開する作品にはライブラリ名を表記する。
元音声と生成音声を許可なく機械学習に使ってはならない。
性的、暴力的、政治的、宗教的な内容には許可が要る。
作者はいつでも公開作品の取り下げを求められる。
再配布は未編集の完全な形に限られるため、ライブラリ本体はリポジトリに入れない。
