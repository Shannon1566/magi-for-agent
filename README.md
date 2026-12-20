# MAGI Review

Tauri 2 + React 桌面悬浮窗原型。后端接入前界面保持待机，不读取 Git 仓库，不启动 Codex 或 Pi，也不发送源码。

## 源码分工

- `src/main.tsx` 负责连接触发器和界面。当前只渲染 `src/triggers/idle.ts` 提供的初始状态。
- `src/contract.ts` 定义触发器订阅接口和完整状态 `ReviewSnapshot`。每次更新同时提供 Agent 名称、主对话编号、全局状态及三个节点的状态、职责、日志和结论。
- `src/ui/Panel.tsx` 和 `src/ui/style.css` 负责显示、画质和窗口交互。节点按固定编号对应 MELCHIOR（01）、BALTHASAR（02）、CASPER（03）。界面直接显示全局状态，不根据节点颜色推断结果。
- 运行 `node --test tests/idle.test.mjs` 验证未接入后端时的待机状态。
- `src-tauri/src/` 目前只有桌面窗口入口。真实后端触发器尚未实现。

后续由后端采集 Codex 或 Pi 的事件，按主对话和子 Agent 区分任务，维护最新状态。前端在 `src/triggers/` 增加适配器，实现 `Trigger.subscribe`，订阅时提供当前快照，之后推送新快照，取消订阅时释放监听。在入口订阅并将每份快照传给 `Panel`。Agent 结束本身不能作为审查通过的依据。

## Windows 开发

需要 Node.js 24、Rust stable MSVC、Visual Studio C++ 构建工具及 WebView2。项目的 Tauri 启动脚本会自动在当前进程的 PATH 末尾追加 Cargo 的 bin 目录，默认位置为 `$HOME\.cargo\bin`，也支持自定义 `CARGO_HOME`。

```powershell
npm ci
npm run tauri dev
```

仅预览网页可运行 `npm run dev`。浏览器预览不支持原生置顶、关闭或拖动。

## 验证界面

拖动主画面任意位置移动窗口。节点、中央 MAGI 和判定框只显示状态。右键打开窗口设置，可切换标准模式（480 × 350）和迷你模式（288 × 210）或关闭窗口。按 Esc 关闭设置。窗口默认置顶，暂不支持鼠标穿透和托盘。

未连接时 Agent 和对话编号均显示「—」。审议中的节点每 100 毫秒闪烁一次，系统开启减少动态效果时保持常亮。

画质默认为 CRT。右键打开设置，选择 OFF（原画质）、CRT（轻微失焦和颗粒）或 VHS（更强的色偏和扫描线）。选择会保存在本机，菜单保持清晰。

## 构建

`npm run build` 检查类型并构建前端。运行 `npm run tauri build -- --debug --no-bundle` 生成可独立启动的 `src-tauri/target/debug/magi-review.exe`。重新构建前请退出正在使用该文件的窗口。

## 许可证

本项目采用 [MIT 许可证](LICENSE)。
