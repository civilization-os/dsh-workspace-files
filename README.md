# dsh-workspace-files

DeepSeek Harness (DSH) 原生增强型文件浏览器插件。

通过 DSH 0.1.5 ~ 0.2.2-rc.1+ 官方右侧栏系统的优先级机制（`kind: "files"`, `priority: "extension"`），**100% 原生平滑接管官方右侧栏，统一呈现为简洁的「文件」面板**，彻底避免重复卡片，并补全官方缺失的文件搜索与一键 `@` 引用核心能力。

---

## 产品特性

- ⚡ **无感接管官方文件标签页**：基于 DSH 官方 `sidebarRightTabs` 的 `extension` 遮蔽机制（Shadowing），自动顶替官方 `builtin` 文件卡片，右侧栏引导页始终保持只有一张文件卡片，干净整洁。
- 🚀 **高性能窗口化虚拟滚动树架构 (Virtualized Tree)**：
  - 针对大型工程和成千上万文件的项目进行了底层性能重塑；未展开目录绝不遍历子节点，列表渲染采用窗口化虚拟滚动（仅渲染可视区附近 DOM），哪怕展开上万个文件依然保持 60/120fps 流畅；
  - 支持**单子目录紧凑折叠（Compact Folders）**，将仅含唯一子目录的层级自动合并展示（如 `src/client`），减少无意义点击；
  - 搜索引入 React 并发分离机制（`useDeferredValue`），打字即时跟手零粘滞。
- 🎨 **无痕自适应主题与微交互**：
  - 悬停操作按钮采用自适应右内边距让位设计，彻底取消渐变遮罩，完美兼容浅色、深色与半透明壁纸皮肤；
  - 支持文件**选中态高亮**、**拖拽 `@引用`**到对话输入框、以及完整**键盘导航**（`↑`/`↓`/`←`/`→`/`Enter`/`Ctrl+F`/`Esc`）；
  - 提供轻量化**右键上下文菜单**（`@引用`、新建文件/文件夹、重命名、复制相对/绝对路径、在资源管理器中显示、用系统默认应用打开）。
- 🔍 **紧凑模糊搜索 + 词首缩写匹配 + 智能定位**：
  - 支持空格多词搜索、紧凑子序列匹配（如 `indtsx` → `index.tsx`）以及词首缩写匹配（如 `wf tree` → `dsh-workspace-files/.../tree-utils.ts`），按匹配相关度排序并高亮命中片段；
  - 工具栏支持一键**定位当前已选文件**，搜索点击文件夹自动跳回树形视图并展开祖先路径居中定位。
- ⚡ **SSE 实时文件监听**：
  - 服务端通过 `fs.watch` 实时监听工作区变更并防抖推送给前端，AI 或外部工具新建/修改文件后文件树自动同步更新。
- 🎯 **官方原生交互式 Tag 胶囊引用 (ReferenceChipNode)**：
  - 深度贯通会话输入框的 Lexical AST 引擎，点击 `@引用` 直接生成与官方敲 `@` 回车 100% 一模一样带图标的深色圆角 **Tag 胶囊卡片**（`[📁 folder/]` 与 `[📄 file]`）；
  - 智能消除用户光标前已键入的 `@` 字符，杜绝 `@@path` 冗余；文件与文件夹均支持一键引用。
- 📂 **在文件资源管理器中显示 (Reveal in Explorer)**：
  - 悬浮在文件上点击，即刻在 Windows 资源管理器中打开并高亮选中该文件（`explorer.exe /select`）；
  - 悬浮在目录上点击，直接在资源管理器中打开该文件夹，告别手动层层翻找目录的繁琐操作。
- 🚀 **用系统默认应用打开 (Open with Default App)**：
  - 悬浮在任意文件/目录上点击，直接调起系统默认程序打开；对于图片、音频、PDF、Office 文档等外部文件极为方便。
- 📁 **默认折叠与持久化展开记忆 (localStorage)**：
  - 首次打开默认全部折叠关闭，清爽简洁；
  - 用户展开的每一个文件夹均按工作区独立持久化记忆，无论刷新页面还是切换会话再切回，均完美保持展开状态。
- 📋 **快速复制相对路径**：支持一键复制文件/目录的相对工作区路径，方便在终端或配置中直接使用。
- 🎨 **丰富的文件类型识别**：按后缀名自动匹配代码（TS/JS/PY/GO/RS/C等）、样式、JSON、Markdown、图片以及 Drawio 图标色彩。
- 🔗 **原生融合官方查看器**：点击文件无缝调用 DSH 官方阅读器（或关联的第三方查看插件如 `dsh-drawio`），不重新造轮子。
- 💎 **100% 遵循 DSH 语义化设计系统**：严格采用 `--dsw-alias-*` 样式变量，极致适配浅色/深色/透明壁纸皮肤。

---

## 插件配置项 (设置中心 -> 插件 -> 插件配置)

可在 DSH 设置界面的「插件配置」列表展开卡片，或直接在 `cordis.patch.yml` 中自定义配置：

- **`maxDepth`** (number，默认 `16`，范围 1~100)：工作区文件树扫描的最大文件夹深度（层级）。
- **`showHidden`** (boolean，默认 `false`)：默认是否显示以点开头的隐藏文件。
- **`compactFolders`** (boolean，默认 `true`)：单子目录紧凑折叠显示（如 `src/client`）。
- **`customIgnored`** (string[]，默认 `[]`)：自定义忽略的文件或目录名称列表（如 `third_party, fixtures`）。

```yaml
- id: dsh-workspace-files
  config:
    maxDepth: 20
    showHidden: false
    compactFolders: true
    customIgnored: []
```

---

## 安装

```powershell
dsh plugin --profile web add @civilization/dsh-workspace-files --registry=https://registry.npmjs.org/
```

---

## 本地开发与调试

1. **安装依赖与构建**：
   ```powershell
   cd d:\project\dsh-workspace-files
   pnpm install
   pnpm typecheck
   pnpm build
   ```

2. **本地调试软链接**：
   在 Web profile 的 `package.json`（通常位于 `C:\Users\<user>\.dsh\profiles\web\package.json`）中添加：
   ```json
   "@civilization/dsh-workspace-files": "link:D:/project/dsh-workspace-files"
   ```
   并在其 `cordis.patch.yml` 中配置补丁或重启 DSH Web profile 即可实时加载生效。

---

## 许可证

MIT License
