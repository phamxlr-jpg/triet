const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const baseHtml = fs.readFileSync(path.join(ROOT, 'base_original.html'), 'utf8');
const new150 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'new_150.json'), 'utf8'));

// Trích nguyên vẹn khối BASE_QUESTIONS (370 câu gốc) từ base_original.html
const startMarker = 'const BASE_QUESTIONS = [';
const endMarker = '\n    ];';
const sIdx = baseHtml.indexOf(startMarker);
if (sIdx === -1) throw new Error('Không tìm thấy BASE_QUESTIONS trong base_original.html');
const eIdx = baseHtml.indexOf(endMarker, sIdx);
if (eIdx === -1) throw new Error('Không tìm thấy dấu kết thúc BASE_QUESTIONS');
const baseQuestionsBlock = baseHtml.slice(sIdx, eIdx + endMarker.length);

// Định dạng gọn gàng khối NEW_QUESTIONS (150 câu vận dụng mới) theo từng chương
function formatNewQuestions(items) {
  const lines = ['const NEW_QUESTIONS = ['];
  let curC = 0;
  const cCounts = { 1: 0, 2: 0, 3: 0 };
  items.forEach((x) => { cCounts[x.c]++; });

  items.forEach((item, idx) => {
    if (item.c !== curC) {
      if (curC !== 0) lines.push('');
      curC = item.c;
      lines.push(`      // ==================== VẬN DỤNG CHƯƠNG ${curC} (${cCounts[curC]} CÂU) ====================`);
    }
    const comma = idx < items.length - 1 ? ',' : '';
    const jsonLine = JSON.stringify({
      id: item.id,
      c: item.c,
      n: item.n,
      lvl: item.lvl,
      q: item.q,
      opts: item.opts,
      ans: item.ans,
      err: false,
      exp: item.exp
    }).replace(/<\/script/gi, '<\\/script');
    lines.push(`      ${jsonLine}${comma}`);
  });
  lines.push('    ];');
  return lines.join('\n');
}

const newQuestionsBlock = formatNewQuestions(new150);

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Triết học Mác - Lênin • 370 Câu Trắc Nghiệm</title>
  <style>
    /* ==========================================================================
       1. HỆ THỐNG 3 MÀU TỐI GIẢN: NÂU (MẶC ĐỊNH) - TRẮNG - ĐEN
       ========================================================================== */
    :root,
    body[data-theme="brown"] {
      --bg: #F4ECE1;
      --surface: #EDE2D3;
      --fg: #2B1D16;
      --line: #D6C7B6;
      --ease-3d: cubic-bezier(0.22, 1, 0.36, 1);
      --radius: 10px;
    }

    body[data-theme="white"] {
      --bg: #FFFFFF;
      --surface: #F7F7F7;
      --fg: #111111;
      --line: #D4D4D4;
    }

    body[data-theme="black"] {
      --bg: #111111;
      --surface: #1A1A1A;
      --fg: #F2F2F2;
      --line: #333333;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      background-color: var(--bg);
      color: var(--fg);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 16px;
      line-height: 1.55;
      min-height: 100vh;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }

    button, input, select, textarea {
      font-family: inherit;
      font-size: 15px;
      color: var(--fg);
      background: var(--bg);
    }

    button {
      cursor: pointer;
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      padding: 8px 12px;
      font-weight: 600;
      min-height: 40px;
      background: var(--surface);
      transition: transform 0.16s var(--ease-3d), border-color 0.16s, opacity 0.16s;
    }

    button:active {
      transform: scale(0.97);
    }

    button.solid {
      background: var(--fg);
      color: var(--bg);
      border-color: var(--fg);
    }

    button.dashed {
      border-style: dashed;
      border-color: var(--fg);
    }

    button:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }

    input[type="text"], textarea, select {
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      padding: 8px 12px;
      min-height: 40px;
      width: 100%;
      outline: none;
      background: var(--bg);
    }

    input[type="text"]:focus, textarea:focus, select:focus {
      border-color: var(--fg);
    }

    /* ==========================================================================
       2. KHUNG CHÍNH & HEADER 1 HÀNG GỌN CHO MÀN HÌNH DỌC 360PX
       ========================================================================== */
    .app-shell {
      max-width: 920px;
      margin: 0 auto;
      padding: 10px 12px 110px;
      perspective: 1200px;
    }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: var(--bg);
      padding: 8px 0 10px;
      border-bottom: 1.5px solid var(--line);
      margin-bottom: 14px;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }

    .nav-tab {
      text-align: center;
      padding: 8px 4px;
      font-size: 14px;
      font-weight: 700;
      min-height: 40px;
      white-space: nowrap;
    }

    .nav-tab.active {
      background: var(--fg);
      color: var(--bg);
      border-color: var(--fg);
    }

    /* ==========================================================================
       3. BẢNG ĐIỀU KHIỂN NỔI 3D (GOM TOÀN BỘ TÙY CHỌN)
       ========================================================================== */
    .ctrl-drawer {
      display: none;
      background: var(--surface);
      border: 1.5px solid var(--fg);
      border-radius: var(--radius);
      padding: 14px;
      margin-bottom: 16px;
      transform-origin: top center;
      will-change: transform, opacity;
    }

    .ctrl-drawer.open {
      display: block;
      animation: drawer3D 0.26s var(--ease-3d) both;
    }

    @keyframes drawer3D {
      from {
        opacity: 0;
        transform: translate3d(0, -10px, -40px) rotateX(-8deg);
      }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotateX(0deg);
      }
    }

    .ctrl-section {
      padding-bottom: 12px;
      margin-bottom: 12px;
      border-bottom: 1px solid var(--line);
    }

    .ctrl-section:last-child {
      padding-bottom: 0;
      margin-bottom: 0;
      border-bottom: none;
    }

    .ctrl-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .ctrl-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .theme-seg {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .mode-seg {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 14px;
    }

    .theme-btn.active,
    .mode-btn.active {
      background: var(--fg);
      color: var(--bg);
      border-color: var(--fg);
    }

    .sync-inline {
      display: flex;
      gap: 6px;
      align-items: center;
      margin-bottom: 8px;
    }

    .sync-inline input[type="text"] {
      flex: 1;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px;
    }

    /* ==========================================================================
       4. HIỆU ỨNG CHUYỂN CẢNH 3D
       ========================================================================== */
    .stage-3d {
      perspective: 1200px;
      transform-style: preserve-3d;
    }

    .panel {
      display: none;
      transform-style: preserve-3d;
      will-change: transform, opacity;
    }

    .panel.active {
      display: block;
      animation: tabEnter3D 0.28s var(--ease-3d) both;
    }

    @keyframes tabEnter3D {
      from {
        opacity: 0;
        transform: translate3d(0, 10px, -30px) rotateX(5deg);
      }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotateX(0deg);
      }
    }

    .slide-next {
      animation: slideNext3D 0.26s var(--ease-3d) both;
    }

    .slide-prev {
      animation: slidePrev3D 0.26s var(--ease-3d) both;
    }

    @keyframes slideNext3D {
      from { opacity: 0; transform: translate3d(30px, 0, -40px) rotateY(-8deg); }
      to { opacity: 1; transform: translate3d(0, 0, 0) rotateY(0deg); }
    }

    @keyframes slidePrev3D {
      from { opacity: 0; transform: translate3d(-30px, 0, -40px) rotateY(8deg); }
      to { opacity: 1; transform: translate3d(0, 0, 0) rotateY(0deg); }
    }

    /* ==========================================================================
       5. THẺ CÂU HỎI & PHƯƠNG ÁN DẤU TÍCH ✓ BÊN PHẢI (KHÔNG BIẾN DẠNG ĐỘ DÀI)
       ========================================================================== */
    .chip {
      padding: 6px 11px;
      font-size: 14px;
      min-height: 36px;
    }

    .chip.active {
      background: var(--fg);
      color: var(--bg);
      border-color: var(--fg);
    }

    .q-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .q-card {
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      padding: 16px;
      background: var(--surface);
    }

    .q-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--line);
    }

    .q-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-weight: 700;
      font-size: 14px;
    }

    .badge {
      display: inline-block;
      border: 1.5px solid var(--line);
      border-radius: 6px;
      padding: 2px 8px;
      font-size: 13px;
      font-weight: 700;
      background: var(--bg);
    }

    .badge.solid {
      background: var(--fg);
      color: var(--bg);
      border-color: var(--fg);
    }

    .badge.dashed {
      border-style: dashed;
      border-color: var(--fg);
    }

    .q-title {
      font-size: 17px;
      font-weight: 700;
      margin-bottom: 12px;
      line-height: 1.5;
    }

    .options-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    /* Cố định font-weight: 500, border-width: 1.5px và ô tích 24x24px bên phải để không nhảy dòng */
    .opt-item {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      padding: 10px 12px;
      font-size: 15px;
      font-weight: 500;
      line-height: 1.5;
      background: var(--bg);
      color: var(--fg);
      text-align: left;
      width: 100%;
    }

    .opt-item.is-marked {
      border-color: var(--fg);
    }

    .opt-item.is-wrong {
      border-style: dashed;
      border-color: var(--fg);
    }

    .opt-main {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      flex: 1;
      min-width: 0;
    }

    .opt-key {
      font-weight: 700;
      min-width: 20px;
      flex-shrink: 0;
    }

    .opt-text {
      flex: 1;
      min-width: 0;
      word-break: break-word;
    }

    .opt-check {
      width: 24px;
      height: 24px;
      flex-shrink: 0;
      border: 1.5px solid var(--line);
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 800;
      line-height: 1;
      margin-top: 1px;
      background: var(--bg);
      color: var(--fg);
    }

    .opt-item.is-marked .opt-check {
      border-color: var(--fg);
      background: var(--fg);
      color: var(--bg);
    }

    .opt-item.is-wrong .opt-check {
      border-color: var(--fg);
      background: var(--bg);
      color: var(--fg);
    }

    .q-exp {
      margin-top: 10px;
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-left: 3px solid var(--fg);
      border-radius: 6px;
      background: var(--bg);
      font-size: 14px;
      line-height: 1.5;
    }

    /* ==========================================================================
       6. PHÂN TRANG, SLIDE & THI THỬ (30 CÂU & 80 CÂU)
       ========================================================================== */
    .pager,
    .slide-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 16px;
      padding-top: 12px;
      border-top: 1.5px solid var(--line);
      font-weight: 700;
      font-size: 14px;
    }

    .exam-box {
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      padding: 18px;
      margin-bottom: 14px;
      background: var(--surface);
    }

    .exam-note {
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      padding: 12px;
      background: var(--bg);
      font-size: 14px;
      line-height: 1.55;
      margin: 12px 0;
    }

    .exam-stats-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 12px 0;
    }

    .exam-stats-row.cols-2 {
      grid-template-columns: repeat(2, 1fr);
    }

    .stat-tile {
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      padding: 10px 6px;
      text-align: center;
      background: var(--bg);
    }

    .stat-num {
      font-size: 20px;
      font-weight: 800;
    }

    .stat-label {
      font-size: 13px;
      font-weight: 600;
      margin-top: 2px;
    }

    .exam-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      border: 1.5px solid var(--line);
      border-radius: var(--radius);
      margin-bottom: 12px;
      background: var(--surface);
      font-weight: 700;
      font-size: 14px;
    }

    .timer-pill {
      background: var(--fg);
      color: var(--bg);
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }

    .exam-grid-30 {
      display: grid;
      grid-template-columns: repeat(10, 1fr);
      gap: 6px;
      margin-top: 14px;
    }

    .exam-grid-80 {
      display: grid;
      grid-template-columns: repeat(10, 1fr);
      gap: 5px;
      margin-top: 14px;
    }

    @media (max-width: 600px) {
      .exam-grid-30 {
        grid-template-columns: repeat(6, 1fr);
      }
      .exam-grid-80 {
        grid-template-columns: repeat(8, 1fr);
      }
    }

    @media (max-width: 390px) {
      .exam-grid-80 {
        grid-template-columns: repeat(5, 1fr);
      }
    }

    .grid-cell {
      padding: 6px 2px;
      min-height: 36px;
      text-align: center;
      font-size: 13px;
      font-weight: 700;
    }

    .exam-grid-80 .grid-cell {
      padding: 4px 2px;
      min-height: 32px;
      font-size: 12px;
    }

    .grid-cell.answered {
      background: var(--fg);
      color: var(--bg);
      border-color: var(--fg);
    }

    .grid-cell.current {
      outline: 2px solid var(--fg);
      outline-offset: 2px;
    }

    /* ==========================================================================
       7. MODAL & TOAST
       ========================================================================== */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 15, 15, 0.72);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 12px;
      z-index: 100;
    }

    .modal-backdrop.open {
      display: flex;
    }

    .modal-card {
      background: var(--bg);
      color: var(--fg);
      border: 2px solid var(--fg);
      border-radius: var(--radius);
      width: 100%;
      max-width: 640px;
      max-height: 88vh;
      overflow-y: auto;
      padding: 18px;
    }

    .field-group {
      margin-bottom: 12px;
    }

    .field-label {
      display: block;
      font-weight: 700;
      font-size: 14px;
      margin-bottom: 5px;
    }

    .modal-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: flex-end;
      margin-top: 14px;
    }

    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translate3d(-50%, 16px, 0);
      background: var(--fg);
      color: var(--bg);
      border: 1.5px solid var(--fg);
      border-radius: var(--radius);
      padding: 10px 16px;
      font-size: 14px;
      font-weight: 700;
      z-index: 200;
      opacity: 0;
      pointer-events: none;
      white-space: nowrap;
      transition: transform 0.2s var(--ease-3d), opacity 0.2s var(--ease-3d);
    }

    .toast.show {
      opacity: 1;
      transform: translate3d(-50%, 0, 0);
    }
  </style>
</head>
<body data-theme="brown">
  <div class="app-shell">
    <!-- HEADER 1 HÀNG 4 NÚT GỌN KHÔNG CẮT CHỮ -->
    <nav class="topbar" role="tablist">
      <button class="nav-tab active" data-tab="bank" type="button">Học</button>
      <button class="nav-tab" data-tab="errors" type="button" id="tabBtnErrors">Lỗi (0)</button>
      <button class="nav-tab" data-tab="exam" type="button">Thi thử</button>
      <button class="nav-tab" id="btnToggleCtrl" type="button">Điều khiển</button>
    </nav>

    <!-- BẢNG ĐIỀU KHIỂN NỔI 3D -->
    <section id="ctrlDrawer" class="ctrl-drawer" aria-label="Bảng điều khiển">
      <div class="ctrl-section">
        <div class="ctrl-head">
          <span>Màu giao diện</span>
          <span id="saveStatusLabel">Tự động lưu</span>
        </div>
        <div class="theme-seg" id="themeSeg">
          <button type="button" class="theme-btn active" data-theme-pick="brown">Nâu</button>
          <button type="button" class="theme-btn" data-theme-pick="white">Trắng</button>
          <button type="button" class="theme-btn" data-theme-pick="black">Đen</button>
        </div>
      </div>

      <div class="ctrl-section">
        <div class="ctrl-head">
          <span>Lọc chương & Chế độ học (370 câu)</span>
          <span id="bankCountLabel">370 câu</span>
        </div>
        <div class="ctrl-row" id="bankFilters" style="margin-bottom:8px;">
          <button class="chip active" data-filter="all" type="button">Tất cả</button>
          <button class="chip" data-filter="1" type="button">C1 (50)</button>
          <button class="chip" data-filter="2" type="button">C2 (160)</button>
          <button class="chip" data-filter="3" type="button">C3 (160)</button>
          <button class="chip" data-filter="edited" type="button" id="chipEdited">Đã sửa (0)</button>
        </div>
        <div class="ctrl-row">
          <input id="bankSearch" type="text" placeholder="Tìm số câu (VD: 2.68) hoặc từ khóa..." style="flex:1;min-width:160px;">
          <button id="btnToggleAnswers" class="solid" type="button">Đáp án: Hiện</button>
          <button id="btnBankMode" type="button">Danh sách</button>
        </div>
      </div>

      <div class="ctrl-section">
        <div class="ctrl-head">
          <span>Lưu cục bộ & Mã đồng bộ TH3</span>
          <span id="historyInfoLine">Đã thi: 0 đề</span>
        </div>
        <div class="sync-inline">
          <input id="syncCodeBox" type="text" placeholder="Dán mã TH3:... hoặc bấm Sao chép">
          <button id="btnCopySyncCode" class="solid" type="button">Sao chép</button>
          <button id="btnApplySyncCode" type="button">Nhập mã</button>
        </div>
        <div class="ctrl-row" style="margin-bottom:8px;">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:600;cursor:pointer;">
            <input type="checkbox" id="chkSyncSeen" checked> Gồm tiến độ thi
          </label>
        </div>
        <div class="ctrl-row">
          <button id="btnManualSave" class="solid" type="button">Lưu cục bộ</button>
          <button id="btnExportJson" type="button">Xuất JSON</button>
          <button id="btnImportJson" type="button">Nhập JSON</button>
          <input id="fileImportInput" type="file" accept=".json" style="display:none">
          <button id="btnResetSeen" type="button">Xóa tiến độ thi</button>
          <button id="btnResetAll" class="dashed" type="button">Khôi phục mặc định</button>
        </div>
      </div>
    </section>

    <!-- KHUNG 3 PANEL -->
    <main class="stage-3d">
      <section id="panel-bank" class="panel active">
        <div class="mode-seg" id="studySourceSeg" style="margin-bottom:14px;">
          <button type="button" class="mode-btn active" data-study-src="base">370 câu các chương</button>
          <button type="button" class="mode-btn" data-study-src="review150">Khung ôn riêng (150 câu)</button>
        </div>

        <div id="reviewToolbar" class="exam-box" style="display:none;margin-bottom:14px;">
          <div class="ctrl-head" style="margin-bottom:8px;">
            <span style="font-size:16px;">KHUNG ÔN TẬP RIÊNG • 150 CÂU VẬN DỤNG</span>
            <span class="badge solid" id="reviewCountLabel">150 câu</span>
          </div>
          <div class="ctrl-row" id="reviewFilters" style="margin-bottom:8px;">
            <button class="chip active" data-review-filter="all" type="button">Tất cả (150)</button>
            <button class="chip" data-review-filter="vua" type="button">Vừa (71)</button>
            <button class="chip" data-review-filter="kho" type="button">Khó (79)</button>
            <button class="chip" data-review-filter="1" type="button">C1 (20)</button>
            <button class="chip" data-review-filter="2" type="button">C2 (65)</button>
            <button class="chip" data-review-filter="3" type="button">C3 (65)</button>
            <button class="chip" data-review-filter="edited" type="button" id="chipReviewEdited">Đã sửa (0)</button>
          </div>
          <div class="ctrl-row">
            <input id="reviewSearch" type="text" placeholder="Tìm trong 150 câu ôn (VD: V2.17) hoặc từ khóa..." style="flex:1;min-width:160px;">
            <button id="btnReviewToggleAnswers" class="solid" type="button">Đáp án: Hiện</button>
            <button id="btnReviewMode" type="button">Danh sách</button>
          </div>
        </div>

        <div id="bankContainer"></div>
      </section>

      <section id="panel-errors" class="panel">
        <div class="exam-header">
          <span id="errSummaryText">CÂU LỖI: 0 CÂU</span>
        </div>
        <div id="errorsContainer" class="q-list"></div>
      </section>

      <section id="panel-exam" class="panel">
        <div id="examRoot"></div>
      </section>
    </main>
  </div>

  <!-- MODAL SỬA CÂU HỎI -->
  <div id="editModal" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-card">
      <div class="q-head">
        <strong id="editModalTitle">Sửa câu hỏi</strong>
        <button type="button" id="btnCloseEdit">Đóng</button>
      </div>
      <div class="field-group">
        <label class="field-label" for="editQ">Nội dung câu hỏi</label>
        <textarea id="editQ" rows="3"></textarea>
      </div>
      <div class="field-group">
        <label class="field-label" for="editOpt0">Phương án A</label>
        <input id="editOpt0" type="text">
      </div>
      <div class="field-group">
        <label class="field-label" for="editOpt1">Phương án B</label>
        <input id="editOpt1" type="text">
      </div>
      <div class="field-group">
        <label class="field-label" for="editOpt2">Phương án C</label>
        <input id="editOpt2" type="text">
      </div>
      <div class="field-group">
        <label class="field-label" for="editOpt3">Phương án D</label>
        <input id="editOpt3" type="text">
      </div>
      <div class="field-group">
        <label class="field-label" for="editAns">Đáp án đúng</label>
        <select id="editAns">
          <option value="0">A</option>
          <option value="1">B</option>
          <option value="2">C</option>
          <option value="3">D</option>
        </select>
      </div>
      <div class="field-group">
        <label style="display:inline-flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
          <input type="checkbox" id="editErr"> Đánh dấu vào mục Lỗi
        </label>
      </div>
      <div class="modal-actions">
        <button type="button" id="btnRevertOne" class="dashed">Hoàn tác câu này</button>
        <button type="button" id="btnSaveEdit" class="solid">Lưu thay đổi</button>
      </div>
    </div>
  </div>

  <!-- MODAL XÁC NHẬN -->
  <div id="confirmModal" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-card" style="max-width:420px;">
      <h3 id="confirmTitle" style="margin-bottom:8px;">Xác nhận</h3>
      <p id="confirmMsg" style="margin-bottom:16px;"></p>
      <div class="modal-actions">
        <button type="button" id="btnConfirmCancel">Hủy</button>
        <button type="button" id="btnConfirmOk" class="solid">Đồng ý</button>
      </div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    /* ==========================================================================
       DỮ LIỆU GỐC 370 CÂU (GIỮ NGUYÊN 100% BẢN GỐC)
       ========================================================================== */
    ${baseQuestionsBlock}

    /* ==========================================================================
       DỮ LIỆU MỚI 150 CÂU VẬN DỤNG (BIÊN SOẠN THEO GIÁO TRÌNH TRIẾT HỌC MÁC - LÊNIN 2021)
       ========================================================================== */
    ${newQuestionsBlock}

    /* ==========================================================================
       QUẢN LÝ TRẠNG THÁI & LƯU CỤC BỘ AN TOÀN
       ========================================================================== */
    const STORAGE_KEY = 'triet_hoc_370_v3';
    const OPT_LABELS = ['A', 'B', 'C', 'D'];
    const PAGE_SIZE = 40;
    const BASE_MAP = new Map(BASE_QUESTIONS.map((item, idx) => [item.id, { item, idx, isNew: false }]));
    const NEW_MAP = new Map(NEW_QUESTIONS.map((item, idx) => [item.id, { item, idx, isNew: true }]));
    const ALL_MAP = new Map([...BASE_MAP, ...NEW_MAP]);

    const state = {
      tab: 'bank',
      theme: 'brown',
      ctrlOpen: false,
      studySource: 'base',
      bankFilter: 'all',
      bankSearch: '',
      reviewFilter: 'all',
      reviewSearch: '',
      bankShowAnswers: true,
      bankMode: 'list',
      bankPage: 1,
      bankSlideIdx: 0,
      reviewPage: 1,
      reviewSlideIdx: 0,
      slideDir: 'next',
      edits: {},
      seenIds: [],
      seenNewIds: [],
      examCount: 0,
      examMode: 'exam80',
      activeExam: null,
      lastResult: null,
      examScope: 'valid'
    };

    let timerInterval = null;
    let editingId = null;
    let confirmCallback = null;
    let toastTimer = null;

    function escHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
    }

    function applyTheme(theme) {
      const valid = ['brown', 'white', 'black'].includes(theme) ? theme : 'brown';
      state.theme = valid;
      document.body.setAttribute('data-theme', valid);
      document.querySelectorAll('#themeSeg .theme-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.themePick === valid);
      });
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved.theme) state.theme = saved.theme;
        if (saved.edits && typeof saved.edits === 'object') state.edits = saved.edits;
        if (Array.isArray(saved.seenIds)) state.seenIds = saved.seenIds.filter((id) => BASE_MAP.has(id));
        if (Array.isArray(saved.seenNewIds)) state.seenNewIds = saved.seenNewIds.filter((id) => NEW_MAP.has(id));
        if (typeof saved.examCount === 'number') state.examCount = saved.examCount;
        if (saved.examMode === 'exam30' || saved.examMode === 'exam80') state.examMode = saved.examMode;
        if (saved.activeExam) state.activeExam = saved.activeExam;
        if (saved.lastResult) state.lastResult = saved.lastResult;
        if (['valid', 'all', '1', '2', '3'].includes(saved.examScope)) state.examScope = saved.examScope;
      } catch (e) {
        console.error('Lỗi đọc bộ nhớ cục bộ:', e);
      }
    }

    function saveState() {
      const payload = {
        theme: state.theme,
        edits: state.edits,
        seenIds: state.seenIds,
        seenNewIds: state.seenNewIds,
        examCount: state.examCount,
        examMode: state.examMode,
        activeExam: state.activeExam,
        lastResult: state.lastResult,
        examScope: state.examScope,
        updatedAt: Date.now()
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        return true;
      } catch (e) {
        console.error('Lỗi lưu cục bộ:', e);
        return false;
      }
    }

    function getQuestionById(id) {
      const entry = ALL_MAP.get(id);
      if (!entry) return null;
      const base = entry.item;
      const ed = state.edits[id];
      if (!ed) return { ...base, isNew: entry.isNew, edited: false };
      return {
        ...base,
        q: ed.q !== undefined ? ed.q : base.q,
        opts: Array.isArray(ed.opts) && ed.opts.length === 4 ? ed.opts : base.opts,
        ans: typeof ed.ans === 'number' ? ed.ans : base.ans,
        err: typeof ed.err === 'boolean' ? ed.err : base.err,
        isNew: entry.isNew,
        edited: true
      };
    }

    function getBaseQuestions() {
      return BASE_QUESTIONS.map((b) => getQuestionById(b.id));
    }

    function getNewQuestions() {
      return NEW_QUESTIONS.map((b) => getQuestionById(b.id));
    }

    function getAllQuestions() {
      return [...getBaseQuestions(), ...getNewQuestions()];
    }

    function updateCounters() {
      const all = getAllQuestions();
      const errCount = all.filter((x) => x.err).length;
      const editKeys = Object.keys(state.edits);
      const editedBaseCount = editKeys.filter((id) => BASE_MAP.has(id)).length;
      const editedReviewCount = editKeys.filter((id) => NEW_MAP.has(id)).length;
      document.getElementById('tabBtnErrors').textContent = \`Lỗi (\${errCount})\`;
      document.getElementById('chipEdited').textContent = \`Đã sửa (\${editedBaseCount})\`;
      const chipRevEd = document.getElementById('chipReviewEdited');
      if (chipRevEd) chipRevEd.textContent = \`Đã sửa (\${editedReviewCount})\`;
      document.getElementById('errSummaryText').textContent = \`CÂU LỖI: \${errCount} CÂU\`;
      document.getElementById('historyInfoLine').textContent = \`Đã thi: \${state.examCount} đề • Đã gặp: \${state.seenIds.length}/\${BASE_QUESTIONS.length}\`;
    }

    function switchTab(tabName) {
      if (state.tab === 'exam' && tabName !== 'exam') stopExamTimer();
      state.tab = tabName;
      document.querySelectorAll('.nav-tab[data-tab]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
      });
      document.querySelectorAll('.panel').forEach((p) => p.classList.remove('active'));
      const target = document.getElementById(\`panel-\${tabName}\`);
      if (target) {
        void target.offsetWidth;
        target.classList.add('active');
      }
      renderCurrentTab();
    }

    function renderCurrentTab() {
      updateCounters();
      if (state.tab === 'bank') renderBank();
      else if (state.tab === 'errors') renderErrors();
      else if (state.tab === 'exam') renderExam();
    }

    /* ==========================================================================
       TAB 1: HỌC 370 CÂU THEO CHƯƠNG + KHUNG ÔN RIÊNG 150 CÂU MỚI
       ========================================================================== */
    function getFilteredBank() {
      if (state.studySource === 'review150') return getFilteredReviewBank();
      const baseOnly = getBaseQuestions();
      const kw = state.bankSearch.trim().toLowerCase();
      return baseOnly.filter((item) => {
        if (state.bankFilter === 'edited' && !item.edited) return false;
        if (['1', '2', '3'].includes(state.bankFilter) && item.c !== Number(state.bankFilter)) return false;
        if (!kw) return true;
        return (
          item.id.toLowerCase().includes(kw) ||
          item.q.toLowerCase().includes(kw) ||
          item.opts.some((o) => o.toLowerCase().includes(kw))
        );
      });
    }

    function getFilteredReviewBank() {
      const reviewOnly = getNewQuestions();
      const kw = state.reviewSearch.trim().toLowerCase();
      return reviewOnly.filter((item) => {
        if (state.reviewFilter === 'vua' && item.lvl !== 'vua') return false;
        if (state.reviewFilter === 'kho' && item.lvl !== 'kho') return false;
        if (state.reviewFilter === 'edited' && !item.edited) return false;
        if (['1', '2', '3'].includes(state.reviewFilter) && item.c !== Number(state.reviewFilter)) return false;
        if (!kw) return true;
        return (
          item.id.toLowerCase().includes(kw) ||
          item.q.toLowerCase().includes(kw) ||
          item.opts.some((o) => o.toLowerCase().includes(kw)) ||
          (item.exp && item.exp.toLowerCase().includes(kw))
        );
      });
    }

    function syncStudyViewControls() {
      const isReview = state.studySource === 'review150';
      document.querySelectorAll('#studySourceSeg .mode-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.studySrc === state.studySource);
      });
      const revBar = document.getElementById('reviewToolbar');
      if (revBar) revBar.style.display = isReview ? 'block' : 'none';

      const ansText = state.bankShowAnswers ? 'Đáp án: Hiện' : 'Đáp án: Ẩn';
      const modeText = state.bankMode === 'list' ? 'Danh sách' : 'Slide 3D';
      const bAns = document.getElementById('btnToggleAnswers');
      const rAns = document.getElementById('btnReviewToggleAnswers');
      if (bAns) {
        bAns.textContent = ansText;
        bAns.classList.toggle('solid', state.bankShowAnswers);
      }
      if (rAns) {
        rAns.textContent = ansText;
        rAns.classList.toggle('solid', state.bankShowAnswers);
      }
      const bMode = document.getElementById('btnBankMode');
      const rMode = document.getElementById('btnReviewMode');
      if (bMode) bMode.textContent = modeText;
      if (rMode) rMode.textContent = modeText;
    }

    function buildBankCardHtml(item, extraClass = '') {
      const optsHtml = item.opts.map((opt, idx) => {
        const isCorrect = state.bankShowAnswers && item.ans === idx;
        return \`
          <div class="opt-item \${isCorrect ? 'is-marked' : ''}">
            <div class="opt-main">
              <span class="opt-key">\${OPT_LABELS[idx]}.</span>
              <span class="opt-text">\${escHtml(opt)}</span>
            </div>
            <span class="opt-check">\${isCorrect ? '✓' : ''}</span>
          </div>
        \`;
      }).join('');

      const tagLabel = item.isNew ? \`Ôn riêng • C\${item.c}.\${item.n}\` : \`C\${item.c} • Câu \${item.n}\`;
      const lvlBadge = item.isNew
        ? \`<span class="badge dashed">\${item.lvl === 'kho' ? 'MỨC KHÓ' : 'MỨC VỪA'}</span>\`
        : '';
      const expHtml = item.isNew && state.bankShowAnswers && item.exp
        ? \`<div class="q-exp"><strong>Giải thích:</strong> \${escHtml(item.exp)}</div>\`
        : '';

      return \`
        <article class="q-card \${extraClass}">
          <div class="q-head">
            <div class="q-meta">
              <span class="badge solid">\${tagLabel}</span>
              \${lvlBadge}
              \${item.err ? '<span class="badge">LỖI</span>' : ''}
              \${item.edited ? '<span class="badge">ĐÃ SỬA</span>' : ''}
            </div>
            <button type="button" data-edit-id="\${item.id}">Sửa</button>
          </div>
          <div class="q-title">\${escHtml(item.q)}</div>
          <div class="options-grid">\${optsHtml}</div>
          \${expHtml}
        </article>
      \`;
    }

    function renderBank() {
      syncStudyViewControls();
      const isReview = state.studySource === 'review150';
      const list = getFilteredBank();
      const container = document.getElementById('bankContainer');

      if (isReview) {
        const revLbl = document.getElementById('reviewCountLabel');
        if (revLbl) revLbl.textContent = \`\${list.length} câu\`;
      } else {
        document.getElementById('bankCountLabel').textContent = \`\${list.length} câu\`;
      }

      if (list.length === 0) {
        container.innerHTML = '<div class="q-card"><div class="q-title">Không tìm thấy câu hỏi phù hợp.</div></div>';
        return;
      }

      if (state.bankMode === 'slide') {
        let idx = isReview ? state.reviewSlideIdx : state.bankSlideIdx;
        if (idx >= list.length) idx = list.length - 1;
        if (idx < 0) idx = 0;
        if (isReview) state.reviewSlideIdx = idx;
        else state.bankSlideIdx = idx;

        const item = list[idx];
        const anim = state.slideDir === 'prev' ? 'slide-prev' : 'slide-next';
        container.innerHTML = \`
          \${buildBankCardHtml(item, anim)}
          <div class="slide-controls">
            <button type="button" id="btnSlidePrev" \${idx === 0 ? 'disabled' : ''}>← Trước</button>
            <span>\${idx + 1} / \${list.length}</span>
            <button type="button" id="btnSlideNext" class="solid" \${idx >= list.length - 1 ? 'disabled' : ''}>Sau →</button>
          </div>
        \`;
        document.getElementById('btnSlidePrev').onclick = () => {
          state.slideDir = 'prev';
          if (isReview) state.reviewSlideIdx--;
          else state.bankSlideIdx--;
          renderBank();
        };
        document.getElementById('btnSlideNext').onclick = () => {
          state.slideDir = 'next';
          if (isReview) state.reviewSlideIdx++;
          else state.bankSlideIdx++;
          renderBank();
        };
        return;
      }

      const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      let page = isReview ? state.reviewPage : state.bankPage;
      if (page > totalPages) page = totalPages;
      if (page < 1) page = 1;
      if (isReview) state.reviewPage = page;
      else state.bankPage = page;

      const start = (page - 1) * PAGE_SIZE;
      const slice = list.slice(start, start + PAGE_SIZE);

      container.innerHTML = \`
        <div class="q-list">\${slice.map((item) => buildBankCardHtml(item)).join('')}</div>
        <div class="pager">
          <button type="button" id="btnPagePrev" \${page <= 1 ? 'disabled' : ''}>← Trang trước</button>
          <span>Trang \${page} / \${totalPages}</span>
          <button type="button" id="btnPageNext" class="solid" \${page >= totalPages ? 'disabled' : ''}>Trang sau →</button>
        </div>
      \`;
      document.getElementById('btnPagePrev').onclick = () => {
        if (isReview) state.reviewPage--;
        else state.bankPage--;
        renderBank();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      document.getElementById('btnPageNext').onclick = () => {
        if (isReview) state.reviewPage++;
        else state.bankPage++;
        renderBank();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    }

    /* ==========================================================================
       TAB 2: CÂU LỖI (ÁP DỤNG CHO TOÀN BỘ 520 CÂU)
       ========================================================================== */
    function renderErrors() {
      const errList = getAllQuestions().filter((x) => x.err);
      const container = document.getElementById('errorsContainer');
      if (errList.length === 0) {
        container.innerHTML = '<div class="q-card"><div class="q-title">Không có câu lỗi nào. Toàn bộ câu hỏi đã chuẩn.</div></div>';
        return;
      }
      container.innerHTML = errList.map((item) => {
        const optsHtml = item.opts.map((opt, idx) => \`
          <button type="button" class="opt-item \${item.ans === idx ? 'is-marked' : ''}" data-quick-ans="\${item.id}|\${idx}">
            <div class="opt-main">
              <span class="opt-key">\${OPT_LABELS[idx]}.</span>
              <span class="opt-text">\${escHtml(opt)}</span>
            </div>
            <span class="opt-check">\${item.ans === idx ? '✓' : ''}</span>
          </button>
        \`).join('');
        const tagLabel = item.isNew ? \`Ôn riêng • C\${item.c}.\${item.n}\` : \`C\${item.c} • Câu \${item.n}\`;
        return \`
          <article class="q-card">
            <div class="q-head">
              <div class="q-meta">
                <span class="badge solid">\${tagLabel}</span>
                <span class="badge">Đáp án: \${OPT_LABELS[item.ans] || '?'}</span>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" data-edit-id="\${item.id}">Sửa</button>
                <button type="button" class="solid" data-mark-ok="\${item.id}">Xong</button>
              </div>
            </div>
            <div class="q-title">\${escHtml(item.q)}</div>
            <div class="options-grid">\${optsHtml}</div>
          </article>
        \`;
      }).join('');
    }

    /* ==========================================================================
       TAB 3: THI THỬ — TÁCH RIÊNG 2 CHẾ ĐỘ:
       1) ĐỀ 80 CÂU / 60 PHÚT (70 CÂU GỐC + 10 CÂU VẬN DỤNG MỚI TỪ 150 CÂU)
       2) ĐỀ 30 CÂU / 20 PHÚT (GIỮ NGUYÊN LOGIC GỐC, LẶP 3-5 CÂU)
       ========================================================================== */
    function shuffleArray(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function createShuffledOptionOrder() {
      let order = [0, 1, 2, 3];
      for (let t = 0; t < 12; t++) {
        order = shuffleArray([0, 1, 2, 3]);
        if (order[0] !== 0 || order[1] !== 1 || order[2] !== 2 || order[3] !== 3) return order;
      }
      return [1, 2, 3, 0];
    }

    function getPoolByScope30(scope) {
      const base = getBaseQuestions();
      if (scope === 'valid') return base.filter((x) => !x.err && x.ans >= 0);
      if (scope === 'all') return base;
      return base.filter((x) => x.c === Number(scope));
    }

    function pickWithoutRepeat(poolIds, seenArray, needed) {
      const seenSet = new Set(seenArray);
      const unseen = poolIds.filter((id) => !seenSet.has(id));
      const seen = poolIds.filter((id) => seenSet.has(id));
      const count = Math.min(needed, poolIds.length);

      if (unseen.length >= count) {
        const picked = shuffleArray(unseen).slice(0, count);
        const merged = new Set(seenArray);
        picked.forEach((id) => merged.add(id));
        return { picked, nextSeen: Array.from(merged), cycleReset: false };
      }

      // Khi số câu chưa gặp nhỏ hơn số câu cần, lấy hết câu chưa gặp rồi bù từ câu đã gặp và reset vòng mới
      const takeUnseen = shuffleArray(unseen);
      const remainNeed = count - takeUnseen.length;
      const takeSeen = shuffleArray(seen).slice(0, remainNeed);
      const picked = [...takeUnseen, ...takeSeen];
      return { picked, nextSeen: [...picked], cycleReset: true };
    }

    /* --- LOGIC ĐỘC LẬP 1: ĐỀ 80 CÂU • 60 PHÚT (70 CÂU GỐC + 10 CÂU VẬN DỤNG MỚI) --- */
    function startExam80() {
      let basePool = getBaseQuestions().filter((x) => !x.err && x.ans >= 0);
      if (basePool.length < 70) basePool = getBaseQuestions();

      let newPool = getNewQuestions().filter((x) => !x.err && x.ans >= 0);
      if (newPool.length < 10) newPool = getNewQuestions();

      const basePick = pickWithoutRepeat(basePool.map((x) => x.id), state.seenIds, 70);
      const newPick = pickWithoutRepeat(newPool.map((x) => x.id), state.seenNewIds, 10);

      const finalIds = shuffleArray([...basePick.picked, ...newPick.picked]);
      const optionOrders = {};
      finalIds.forEach((id) => {
        optionOrders[id] = createShuffledOptionOrder();
      });

      state.seenIds = basePick.nextSeen;
      state.seenNewIds = newPick.nextSeen;
      state.examMode = 'exam80';
      state.examCount += 1;

      const now = Date.now();
      state.activeExam = {
        mode: 'exam80',
        examNo: state.examCount,
        scope: 'exam80',
        ids: finalIds,
        optionOrders,
        answers: {},
        startedAt: now,
        endTime: now + 60 * 60 * 1000,
        baseCount: basePick.picked.length,
        appliedCount: newPick.picked.length,
        repeatedCount: 0,
        newCount: finalIds.length,
        currentIdx: 0
      };
      state.lastResult = null;
      saveState();
      renderExam();
      startExamTimer();
    }

    /* --- LOGIC ĐỘC LẬP 2: ĐỀ 30 CÂU • 20 PHÚT (GIỮ NGUYÊN CƠ CHẾ LẶP 3-5 CÂU) --- */
    function startExam30() {
      const pool = getPoolByScope30(state.examScope);
      const totalNeeded = Math.min(30, pool.length);
      const poolIds = pool.map((x) => x.id);
      const seenSet = new Set(state.seenIds);

      const seenInPool = poolIds.filter((id) => seenSet.has(id));
      const unseenInPool = poolIds.filter((id) => !seenSet.has(id));

      // Lặp 3 đến 5 câu đã làm (nếu lịch sử ít hơn thì lấy tối đa số đã làm)
      const repeatTarget = Math.floor(Math.random() * 3) + 3;
      const actualRepeat = Math.min(repeatTarget, seenInPool.length);

      let pickedRepeat = shuffleArray(seenInPool).slice(0, actualRepeat);
      let targetNew = totalNeeded - pickedRepeat.length;
      let pickedNew = [];
      let cycleReset = false;

      if (unseenInPool.length >= targetNew) {
        pickedNew = shuffleArray(unseenInPool).slice(0, targetNew);
      } else {
        pickedNew = shuffleArray(unseenInPool);
        const stillNeed = targetNew - pickedNew.length;
        const remainingSeen = seenInPool.filter((id) => !pickedRepeat.includes(id));
        pickedRepeat = pickedRepeat.concat(shuffleArray(remainingSeen).slice(0, stillNeed));
        cycleReset = true;
      }

      const finalIds = shuffleArray([...pickedRepeat, ...pickedNew]);
      const optionOrders = {};
      finalIds.forEach((id) => {
        optionOrders[id] = createShuffledOptionOrder();
      });

      if (cycleReset) {
        state.seenIds = [...finalIds];
      } else {
        const merged = new Set(state.seenIds);
        finalIds.forEach((id) => merged.add(id));
        state.seenIds = Array.from(merged);
      }

      state.examMode = 'exam30';
      state.examCount += 1;
      const now = Date.now();
      state.activeExam = {
        mode: 'exam30',
        examNo: state.examCount,
        scope: state.examScope,
        ids: finalIds,
        optionOrders,
        answers: {},
        startedAt: now,
        endTime: now + 20 * 60 * 1000,
        repeatedCount: pickedRepeat.length,
        newCount: pickedNew.length,
        currentIdx: 0
      };
      state.lastResult = null;
      saveState();
      renderExam();
      startExamTimer();
    }

    function startExamByMode(mode) {
      if (mode === 'exam80') startExam80();
      else startExam30();
    }

    function formatClock(ms) {
      const totalSec = Math.max(0, Math.floor(ms / 1000));
      const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const s = String(totalSec % 60).padStart(2, '0');
      return \`\${m}:\${s}\`;
    }

    function stopExamTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
    }

    function startExamTimer() {
      stopExamTimer();
      if (!state.activeExam) return;
      const tick = () => {
        if (!state.activeExam) {
          stopExamTimer();
          return;
        }
        const remain = state.activeExam.endTime - Date.now();
        const el = document.getElementById('examTimerClock');
        if (el) el.textContent = formatClock(remain);
        if (remain <= 0) submitExam(true);
      };
      tick();
      timerInterval = setInterval(tick, 1000);
    }

    function submitExam(auto = false) {
      if (!state.activeExam) return;
      stopExamTimer();
      const ex = state.activeExam;
      const durationSec = Math.max(1, Math.floor((Date.now() - ex.startedAt) / 1000));
      let correct = 0;
      let baseCorrect = 0;
      let baseTotal = 0;
      let appliedCorrect = 0;
      let appliedTotal = 0;

      ex.ids.forEach((id) => {
        const q = getQuestionById(id);
        if (!q) return;
        const ok = ex.answers[id] === q.ans;
        if (ok) correct++;
        if (q.isNew) {
          appliedTotal++;
          if (ok) appliedCorrect++;
        } else {
          baseTotal++;
          if (ok) baseCorrect++;
        }
      });

      state.lastResult = {
        mode: ex.mode || (ex.ids.length > 40 ? 'exam80' : 'exam30'),
        examNo: ex.examNo,
        correct,
        total: ex.ids.length,
        baseCorrect,
        baseTotal,
        appliedCorrect,
        appliedTotal,
        durationSec,
        ids: [...ex.ids],
        optionOrders: { ...ex.optionOrders },
        answers: { ...ex.answers },
        repeatedCount: ex.repeatedCount || 0,
        newCount: ex.newCount || ex.ids.length,
        filter: 'all'
      };
      state.activeExam = null;
      saveState();
      showToast(auto ? 'Hết giờ! Đã tự động nộp bài.' : 'Đã nộp bài thi thử.');
      renderExam();
    }

    function renderExam() {
      const root = document.getElementById('examRoot');

      if (state.activeExam) {
        const ex = state.activeExam;
        const is80 = ex.mode === 'exam80' || ex.ids.length > 40;
        const curId = ex.ids[ex.currentIdx];
        const item = getQuestionById(curId);
        const order = (ex.optionOrders && ex.optionOrders[curId]) || [0, 1, 2, 3];
        const pickedOrigIdx = ex.answers[curId];
        const answeredCount = Object.keys(ex.answers).length;
        const anim = state.slideDir === 'prev' ? 'slide-prev' : 'slide-next';

        const optsHtml = order.map((origIdx, dispIdx) => {
          const isPicked = pickedOrigIdx === origIdx;
          return \`
            <button type="button" class="opt-item \${isPicked ? 'is-marked' : ''}" data-exam-pick="\${origIdx}">
              <div class="opt-main">
                <span class="opt-key">\${OPT_LABELS[dispIdx]}.</span>
                <span class="opt-text">\${escHtml(item.opts[origIdx])}</span>
              </div>
              <span class="opt-check">\${isPicked ? '✓' : ''}</span>
            </button>
          \`;
        }).join('');

        const gridHtml = ex.ids.map((id, i) => {
          const isAns = ex.answers[id] !== undefined;
          const isCur = i === ex.currentIdx;
          return \`<button type="button" class="grid-cell \${isAns ? 'answered' : ''} \${isCur ? 'current' : ''}" data-exam-jump="\${i}">\${i + 1}</button>\`;
        }).join('');

        const headerTitle = is80
          ? \`Đề 80 câu #\${ex.examNo}\`
          : \`Đề #\${ex.examNo} • \${ex.repeatedCount} lặp • \${ex.newCount} mới\`;

        const qCodeBadge = \`<span class="badge">C\${item.c}.\${item.n}</span>\`;

        root.innerHTML = \`
          <div class="exam-header">
            <div>\${headerTitle}</div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span>\${answeredCount}/\${ex.ids.length}</span>
              <span id="examTimerClock" class="timer-pill">\${formatClock(ex.endTime - Date.now())}</span>
            </div>
          </div>

          <article class="q-card \${anim}">
            <div class="q-head">
              <div class="q-meta">
                <span class="badge solid">Câu \${ex.currentIdx + 1}/\${ex.ids.length}</span>
                \${qCodeBadge}
              </div>
              <button type="button" id="btnExamSubmit" class="solid">Nộp bài</button>
            </div>
            <div class="q-title">\${escHtml(item.q)}</div>
            <div class="options-grid">\${optsHtml}</div>
          </article>

          <div class="slide-controls">
            <button type="button" id="btnExamPrev" \${ex.currentIdx === 0 ? 'disabled' : ''}>← Trước</button>
            <button type="button" id="btnExamCancel" class="dashed">Hủy bài</button>
            <button type="button" id="btnExamNext" class="solid" \${ex.currentIdx >= ex.ids.length - 1 ? 'disabled' : ''}>Sau →</button>
          </div>

          <div class="\${is80 ? 'exam-grid-80' : 'exam-grid-30'}">\${gridHtml}</div>
        \`;

        startExamTimer();
        document.getElementById('btnExamPrev').onclick = () => {
          state.slideDir = 'prev';
          ex.currentIdx--;
          saveState();
          renderExam();
        };
        document.getElementById('btnExamNext').onclick = () => {
          state.slideDir = 'next';
          ex.currentIdx++;
          saveState();
          renderExam();
        };
        document.getElementById('btnExamSubmit').onclick = () => {
          openConfirm('Nộp bài thi', \`Bạn đã làm \${answeredCount}/\${ex.ids.length} câu. Xác nhận nộp bài?\`, () => submitExam(false));
        };
        document.getElementById('btnExamCancel').onclick = () => {
          openConfirm('Hủy bài thi', 'Hủy bài đang làm dở?', () => {
            stopExamTimer();
            state.activeExam = null;
            saveState();
            renderExam();
          });
        };
        return;
      }

      if (state.lastResult) {
        const res = state.lastResult;
        const is80 = res.mode === 'exam80' || res.total > 40;
        let liveCorrect = 0;
        let liveBaseCorrect = 0;
        let liveBaseTotal = 0;
        let liveAppliedCorrect = 0;
        let liveAppliedTotal = 0;
        let wrongCount = 0;
        let unansweredCount = 0;

        res.ids.forEach((id) => {
          const q = getQuestionById(id);
          if (!q) return;
          const uAns = res.answers[id];
          const ok = uAns === q.ans;
          if (uAns === undefined) unansweredCount++;
          else if (!ok) wrongCount++;
          if (ok) liveCorrect++;
          if (q.isNew) {
            liveAppliedTotal++;
            if (ok) liveAppliedCorrect++;
          } else {
            liveBaseTotal++;
            if (ok) liveBaseCorrect++;
          }
        });

        const score = ((liveCorrect / res.total) * 10).toFixed(2);
        const mins = Math.floor(res.durationSec / 60);
        const secs = res.durationSec % 60;

        const filteredIds = res.ids.filter((id) => {
          const q = getQuestionById(id);
          if (!q) return false;
          const uAns = res.answers[id];
          if (res.filter === 'wrong') return uAns !== undefined && uAns !== q.ans;
          if (res.filter === 'unanswered') return uAns === undefined;
          return true;
        });

        const reviewHtml = filteredIds.map((id) => {
          const idxInExam = res.ids.indexOf(id) + 1;
          const q = getQuestionById(id);
          const order = (res.optionOrders && res.optionOrders[id]) || [0, 1, 2, 3];
          const uAns = res.answers[id];
          const isRight = uAns === q.ans;
          const status = uAns === undefined ? 'CHƯA LÀM' : (isRight ? 'ĐÚNG' : 'SAI');

          const optsHtml = order.map((origIdx, dispIdx) => {
            const isCorrectOpt = q.ans === origIdx;
            const isUserWrong = uAns === origIdx && !isCorrectOpt;
            const cls = isCorrectOpt ? 'is-marked' : (isUserWrong ? 'is-wrong' : '');
            const sym = isCorrectOpt ? '✓' : (isUserWrong ? '✗' : '');
            return \`
              <div class="opt-item \${cls}">
                <div class="opt-main">
                  <span class="opt-key">\${OPT_LABELS[dispIdx]}.</span>
                  <span class="opt-text">\${escHtml(q.opts[origIdx])}</span>
                </div>
                <span class="opt-check">\${sym}</span>
              </div>
            \`;
          }).join('');

          return \`
            <article class="q-card">
              <div class="q-head">
                <div class="q-meta">
                  <span class="badge solid">Câu \${idxInExam} • C\${q.c}.\${q.n}</span>
                  <span class="badge">\${status}</span>
                </div>
                <button type="button" data-edit-id="\${q.id}">Sửa</button>
              </div>
              <div class="q-title">\${escHtml(q.q)}</div>
              <div class="options-grid">\${optsHtml}</div>
            </article>
          \`;
        }).join('');

        root.innerHTML = \`
          <div class="exam-box">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
              <h2 style="font-size:19px;">KẾT QUẢ ĐỀ \${is80 ? '80 CÂU' : '30 CÂU'} #\${res.examNo}</h2>
              <div style="display:flex;gap:8px;">
                <button type="button" id="btnBackExamSetup">Đổi chế độ</button>
                <button type="button" id="btnNextExamNow" class="solid">Thi đề mới</button>
              </div>
            </div>
            <div class="exam-stats-row">
              <div class="stat-tile">
                <div class="stat-num">\${score}</div>
                <div class="stat-label">Điểm / 10</div>
              </div>
              <div class="stat-tile">
                <div class="stat-num">\${liveCorrect}/\${res.total}</div>
                <div class="stat-label">Câu đúng</div>
              </div>
              <div class="stat-tile">
                <div class="stat-num">\${mins}p \${secs}s</div>
                <div class="stat-label">Thời gian</div>
              </div>
            </div>
            <div class="ctrl-row">
              <button type="button" class="chip \${res.filter === 'all' ? 'active' : ''}" data-res-filter="all">Tất cả (\${res.total})</button>
              <button type="button" class="chip \${res.filter === 'wrong' ? 'active' : ''}" data-res-filter="wrong">Câu sai (\${wrongCount})</button>
              <button type="button" class="chip \${res.filter === 'unanswered' ? 'active' : ''}" data-res-filter="unanswered">Chưa làm (\${unansweredCount})</button>
            </div>
          </div>
          <div class="q-list">\${reviewHtml || '<div class="q-card"><div class="q-title">Không có câu nào trong mục lọc này.</div></div>'}</div>
        \`;

        document.getElementById('btnBackExamSetup').onclick = () => {
          state.lastResult = null;
          saveState();
          renderExam();
        };
        document.getElementById('btnNextExamNow').onclick = () => startExamByMode(is80 ? 'exam80' : 'exam30');
        return;
      }

      /* MÀN HÌNH CHỌN CHẾ ĐỘ THI THỬ */
      const is80Mode = state.examMode === 'exam80';
      const poolCount30 = getPoolByScope30(state.examScope).length;

      const modeBodyHtml = is80Mode ? \`
        <div class="exam-stats-row">
          <div class="stat-tile">
            <div class="stat-num">80</div>
            <div class="stat-label">Câu đảo đáp án</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">60p</div>
            <div class="stat-label">Thời gian</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">Ngẫu nhiên</div>
            <div class="stat-label">Tổng hợp</div>
          </div>
        </div>
        <button id="btnStartExam80" class="solid" type="button" style="width:100%;font-size:16px;padding:12px;margin-top:6px;">
          BẮT ĐẦU THI 80 CÂU — 60 PHÚT (ĐỀ #\${state.examCount + 1})
        </button>
      \` : \`
        <div class="exam-stats-row">
          <div class="stat-tile">
            <div class="stat-num">30</div>
            <div class="stat-label">Câu đảo đáp án</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">20p</div>
            <div class="stat-label">Thời gian</div>
          </div>
          <div class="stat-tile">
            <div class="stat-num">3–5</div>
            <div class="stat-label">Câu lặp lại</div>
          </div>
        </div>
        <div class="field-group" style="margin-top:12px;">
          <label class="field-label" for="examScopeSelect">Phạm vi (\${poolCount30} câu)</label>
          <select id="examScopeSelect">
            <option value="valid" \${state.examScope === 'valid' ? 'selected' : ''}>Tất cả câu chuẩn</option>
            <option value="all" \${state.examScope === 'all' ? 'selected' : ''}>Cả 370 câu</option>
            <option value="1" \${state.examScope === '1' ? 'selected' : ''}>Chương 1 (50 câu)</option>
            <option value="2" \${state.examScope === '2' ? 'selected' : ''}>Chương 2 (160 câu)</option>
            <option value="3" \${state.examScope === '3' ? 'selected' : ''}>Chương 3 (160 câu)</option>
          </select>
        </div>
        <button id="btnStartExam30" class="solid" type="button" style="width:100%;font-size:16px;padding:12px;margin-top:6px;">
          BẮT ĐẦU THI NHANH 30 CÂU — 20 PHÚT (ĐỀ #\${state.examCount + 1})
        </button>
      \`;

      root.innerHTML = \`
        <div class="exam-box">
          <h2 style="font-size:19px;margin-bottom:12px;">THI THỬ TRẮC NGHIỆM</h2>
          <div class="mode-seg" id="examModeSeg">
            <button type="button" class="mode-btn \${is80Mode ? 'active' : ''}" data-exam-mode="exam80">Thi 80 câu (60p)</button>
            <button type="button" class="mode-btn \${!is80Mode ? 'active' : ''}" data-exam-mode="exam30">Thi 30 câu (20p)</button>
          </div>
          \${modeBodyHtml}
        </div>
      \`;

      document.getElementById('examModeSeg').onclick = (e) => {
        const btn = e.target.closest('.mode-btn');
        if (!btn) return;
        state.examMode = btn.dataset.examMode;
        saveState();
        renderExam();
      };

      if (is80Mode) {
        document.getElementById('btnStartExam80').onclick = startExam80;
      } else {
        document.getElementById('examScopeSelect').onchange = (e) => {
          state.examScope = e.target.value;
          saveState();
          renderExam();
        };
        document.getElementById('btnStartExam30').onclick = startExam30;
      }
    }

    /* ==========================================================================
       MODAL SỬA & XÁC NHẬN
       ========================================================================== */
    function openEditModal(id) {
      const item = getQuestionById(id);
      if (!item) return;
      editingId = id;
      const prefix = item.isNew && state.tab !== 'exam' ? 'Ôn riêng • ' : '';
      document.getElementById('editModalTitle').textContent = \`Sửa \${prefix}C\${item.c} • Câu \${item.n}\`;
      document.getElementById('editQ').value = item.q;
      for (let i = 0; i < 4; i++) {
        document.getElementById(\`editOpt\${i}\`).value = item.opts[i] || '';
      }
      document.getElementById('editAns').value = String(item.ans >= 0 ? item.ans : 0);
      document.getElementById('editErr').checked = Boolean(item.err);
      document.getElementById('editModal').classList.add('open');
    }

    function closeEditModal() {
      editingId = null;
      document.getElementById('editModal').classList.remove('open');
    }

    function openConfirm(title, msg, cb) {
      document.getElementById('confirmTitle').textContent = title;
      document.getElementById('confirmMsg').textContent = msg;
      confirmCallback = cb;
      document.getElementById('confirmModal').classList.add('open');
    }

    function closeConfirm() {
      confirmCallback = null;
      document.getElementById('confirmModal').classList.remove('open');
    }

    /* ==========================================================================
       MÃ ĐỒNG BỘ SIÊU NGẮN TH3 + XUẤT/NHẬP JSON (TƯƠNG THÍCH NGƯỢC 100%)
       Định dạng: TH3:<diffs>|<baseMask>|<examCount>|<newMask>
       ========================================================================== */
    function toBase64Url(bytes) {
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
    }

    function fromBase64Url(str) {
      const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
      const bin = atob(pad);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }

    function encUtf8(str) {
      return toBase64Url(new TextEncoder().encode(str));
    }

    function decUtf8(str) {
      return new TextDecoder().decode(fromBase64Url(str));
    }

    function encodeBitset(seenIds, list, map) {
      if (!seenIds || seenIds.length === 0) return '';
      const bytes = new Uint8Array(Math.ceil(list.length / 8));
      let has = false;
      seenIds.forEach((id) => {
        const entry = map.get(id);
        if (entry) {
          bytes[entry.idx >> 3] |= (1 << (entry.idx & 7));
          has = true;
        }
      });
      return has ? toBase64Url(bytes) : '';
    }

    function decodeBitset(b64, list) {
      if (!b64) return [];
      const bytes = fromBase64Url(b64);
      const out = [];
      for (let i = 0; i < list.length; i++) {
        if ((bytes[i >> 3] & (1 << (i & 7))) !== 0) out.push(list[i].id);
      }
      return out;
    }

    function buildSyncCodeTH3(includeSeen = true) {
      const diffs = [];
      Object.keys(state.edits).forEach((id) => {
        const entry = ALL_MAP.get(id);
        const ed = state.edits[id];
        if (!entry || !ed) return;
        const base = entry.item;
        const textSame =
          ed.q === base.q &&
          Array.isArray(ed.opts) &&
          ed.opts.length === 4 &&
          ed.opts.every((o, i) => o === base.opts[i]);
        const ansSame = ed.ans === base.ans && Boolean(ed.err) === Boolean(base.err);
        if (textSame && ansSame) return;
        if (textSame) {
          diffs.push(\`\${id}:\${ed.ans}:\${ed.err ? 1 : 0}\`);
        } else {
          diffs.push(\`\${id}=\${encUtf8(JSON.stringify({ q: ed.q, o: ed.opts, a: ed.ans, e: ed.err ? 1 : 0 }))}\`);
        }
      });
      if (!includeSeen) return \`TH3:\${diffs.join(',')}\`;
      const baseMask = encodeBitset(state.seenIds, BASE_QUESTIONS, BASE_MAP);
      const newMask = encodeBitset(state.seenNewIds, NEW_QUESTIONS, NEW_MAP);
      return newMask
        ? \`TH3:\${diffs.join(',')}|${'${baseMask}'}|${'${state.examCount}'}|${'${newMask}'}\`
        : \`TH3:\${diffs.join(',')}|${'${baseMask}'}|${'${state.examCount}'}\`;
    }

    function applySyncData(rawText) {
      const str = String(rawText || '').trim();
      try {
        if (str.startsWith('TH3:')) {
          const body = str.slice(4);
          const parts = body.split('|');
          const diffPart = parts[0] || '';
          const newEdits = {};
          if (diffPart) {
            diffPart.split(',').forEach((tok) => {
              if (!tok) return;
              if (tok.includes('=')) {
                const i = tok.indexOf('=');
                const id = tok.slice(0, i);
                const obj = JSON.parse(decUtf8(tok.slice(i + 1)));
                newEdits[id] = { q: obj.q, opts: obj.o, ans: Number(obj.a), err: obj.e === 1 };
              } else {
                const [id, ansStr, errStr] = tok.split(':');
                const entry = ALL_MAP.get(id);
                if (entry) {
                  newEdits[id] = {
                    q: entry.item.q,
                    opts: [...entry.item.opts],
                    ans: Number(ansStr),
                    err: errStr === '1'
                  };
                }
              }
            });
          }
          state.edits = newEdits;
          if (parts.length >= 2) state.seenIds = decodeBitset(parts[1], BASE_QUESTIONS);
          if (parts.length >= 3) state.examCount = Number(parts[2]) || 0;
          if (parts.length >= 2) state.seenNewIds = parts.length >= 4 ? decodeBitset(parts[3], NEW_QUESTIONS) : [];
          saveState();
          renderCurrentTab();
          showToast('✓ Đã nhập mã đồng bộ TH3!');
          return;
        }

        // Hỗ trợ nhập file JSON v1 & v2
        const data = JSON.parse(str);
        if (data.edits && typeof data.edits === 'object') state.edits = data.edits;
        if (Array.isArray(data.seenIds)) state.seenIds = data.seenIds.filter((id) => BASE_MAP.has(id));
        if (Array.isArray(data.seenNewIds)) state.seenNewIds = data.seenNewIds.filter((id) => NEW_MAP.has(id));
        if (typeof data.examCount === 'number') state.examCount = data.examCount;
        saveState();
        renderCurrentTab();
        showToast('✓ Đã nhập dữ liệu JSON!');
      } catch (e) {
        showToast('Mã hoặc file đồng bộ không hợp lệ.');
      }
    }

    function copyTextSafe(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => showToast(\`✓ Đã sao chép (\${text.length} ký tự)\`),
          () => fallbackCopy(text)
        );
      } else {
        fallbackCopy(text);
      }
    }

    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand('copy');
        showToast(\`✓ Đã sao chép (\${text.length} ký tự)\`);
      } catch (e) {
        showToast('Đã tạo mã trong ô, hãy sao chép thủ công.');
      }
      document.body.removeChild(ta);
    }

    /* ==========================================================================
       GẮN SỰ KIỆN TOÀN CỤC
       ========================================================================== */
    document.getElementById('btnToggleCtrl').onclick = () => {
      state.ctrlOpen = !state.ctrlOpen;
      document.getElementById('ctrlDrawer').classList.toggle('open', state.ctrlOpen);
      document.getElementById('btnToggleCtrl').classList.toggle('active', state.ctrlOpen);
    };

    document.querySelectorAll('.nav-tab[data-tab]').forEach((btn) => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });

    document.getElementById('themeSeg').onclick = (e) => {
      const btn = e.target.closest('.theme-btn');
      if (!btn) return;
      applyTheme(btn.dataset.themePick);
      saveState();
    };

    document.getElementById('studySourceSeg').onclick = (e) => {
      const btn = e.target.closest('.mode-btn');
      if (!btn) return;
      state.studySource = btn.dataset.studySrc === 'review150' ? 'review150' : 'base';
      renderBank();
    };

    document.getElementById('bankFilters').onclick = (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      state.studySource = 'base';
      state.bankFilter = btn.dataset.filter;
      state.bankPage = 1;
      state.bankSlideIdx = 0;
      document.querySelectorAll('#bankFilters .chip').forEach((c) => {
        c.classList.toggle('active', c === btn);
      });
      renderBank();
    };

    document.getElementById('bankSearch').oninput = (e) => {
      state.studySource = 'base';
      state.bankSearch = e.target.value;
      state.bankPage = 1;
      state.bankSlideIdx = 0;
      renderBank();
    };

    document.getElementById('reviewFilters').onclick = (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      state.reviewFilter = btn.dataset.reviewFilter;
      state.reviewPage = 1;
      state.reviewSlideIdx = 0;
      document.querySelectorAll('#reviewFilters .chip').forEach((c) => {
        c.classList.toggle('active', c === btn);
      });
      renderBank();
    };

    document.getElementById('reviewSearch').oninput = (e) => {
      state.reviewSearch = e.target.value;
      state.reviewPage = 1;
      state.reviewSlideIdx = 0;
      renderBank();
    };

    function toggleShowAnswers() {
      state.bankShowAnswers = !state.bankShowAnswers;
      renderBank();
    }

    function toggleBankViewMode() {
      state.bankMode = state.bankMode === 'list' ? 'slide' : 'list';
      renderBank();
    }

    document.getElementById('btnToggleAnswers').onclick = toggleShowAnswers;
    document.getElementById('btnReviewToggleAnswers').onclick = toggleShowAnswers;
    document.getElementById('btnBankMode').onclick = toggleBankViewMode;
    document.getElementById('btnReviewMode').onclick = toggleBankViewMode;

    document.getElementById('btnManualSave').onclick = () => {
      const ok = saveState();
      const t = new Date().toLocaleTimeString('vi-VN', { hour12: false });
      const lbl = document.getElementById('saveStatusLabel');
      if (ok) {
        lbl.textContent = \`Đã lưu lúc \${t}\`;
        showToast(\`✓ Đã lưu cục bộ lúc \${t}\`);
      } else {
        lbl.textContent = 'Trình duyệt chặn lưu';
        showToast('Trình duyệt chặn lưu cục bộ — hãy dùng Xuất JSON!');
      }
    };

    document.getElementById('btnCopySyncCode').onclick = () => {
      const includeSeen = document.getElementById('chkSyncSeen').checked;
      const code = buildSyncCodeTH3(includeSeen);
      document.getElementById('syncCodeBox').value = code;
      copyTextSafe(code);
    };

    document.getElementById('btnApplySyncCode').onclick = () => {
      const val = document.getElementById('syncCodeBox').value.trim();
      if (!val) {
        showToast('Hãy dán mã đồng bộ vào ô trước.');
        return;
      }
      applySyncData(val);
    };

    document.getElementById('btnExportJson').onclick = () => {
      const payload = JSON.stringify({
        v: 2,
        edits: state.edits,
        seenIds: state.seenIds,
        seenNewIds: state.seenNewIds,
        examCount: state.examCount
      });
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = \`triet-hoc-370-\${new Date().toISOString().slice(0, 10)}.json\`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('✓ Đã xuất file JSON.');
    };

    document.getElementById('btnImportJson').onclick = () => {
      document.getElementById('fileImportInput').click();
    };

    document.getElementById('fileImportInput').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => applySyncData(reader.result);
      reader.readAsText(file);
      e.target.value = '';
    };

    document.getElementById('btnResetSeen').onclick = () => {
      openConfirm('Xóa tiến độ thi', 'Đặt lại danh sách câu đã thi về 0?', () => {
        state.seenIds = [];
        state.seenNewIds = [];
        state.examCount = 0;
        saveState();
        renderCurrentTab();
        showToast('Đã xóa tiến độ thi.');
      });
    };

    document.getElementById('btnResetAll').onclick = () => {
      openConfirm('Khôi phục mặc định', 'Xóa các chỉnh sửa thủ công và đưa dữ liệu về mặc định?', () => {
        stopExamTimer();
        state.edits = {};
        state.activeExam = null;
        state.lastResult = null;
        saveState();
        renderCurrentTab();
        showToast('Đã khôi phục mặc định.');
      });
    };

    document.getElementById('btnCloseEdit').onclick = closeEditModal;
    document.getElementById('btnSaveEdit').onclick = () => {
      if (!editingId) return;
      state.edits[editingId] = {
        q: document.getElementById('editQ').value.trim(),
        opts: [0, 1, 2, 3].map((i) => document.getElementById(\`editOpt\${i}\`).value.trim()),
        ans: Number(document.getElementById('editAns').value),
        err: document.getElementById('editErr').checked
      };
      saveState();
      closeEditModal();
      renderCurrentTab();
      showToast('✓ Đã lưu câu hỏi.');
    };

    document.getElementById('btnRevertOne').onclick = () => {
      if (!editingId) return;
      delete state.edits[editingId];
      saveState();
      closeEditModal();
      renderCurrentTab();
      showToast('Đã hoàn tác câu hỏi về bản gốc.');
    };

    document.getElementById('btnConfirmCancel').onclick = closeConfirm;
    document.getElementById('btnConfirmOk').onclick = () => {
      const fn = confirmCallback;
      closeConfirm();
      if (fn) fn();
    };

    document.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-id]');
      if (editBtn) {
        openEditModal(editBtn.dataset.editId);
        return;
      }

      const quickBtn = e.target.closest('[data-quick-ans]');
      if (quickBtn) {
        const [id, ansStr] = quickBtn.dataset.quickAns.split('|');
        const q = getQuestionById(id);
        state.edits[id] = { q: q.q, opts: [...q.opts], ans: Number(ansStr), err: q.err };
        saveState();
        renderErrors();
        return;
      }

      const markOkBtn = e.target.closest('[data-mark-ok]');
      if (markOkBtn) {
        const id = markOkBtn.dataset.markOk;
        const q = getQuestionById(id);
        state.edits[id] = { q: q.q, opts: [...q.opts], ans: q.ans, err: false };
        saveState();
        renderCurrentTab();
        showToast('✓ Đã đánh dấu chuẩn.');
        return;
      }

      const pickBtn = e.target.closest('[data-exam-pick]');
      if (pickBtn && state.activeExam) {
        const curId = state.activeExam.ids[state.activeExam.currentIdx];
        state.activeExam.answers[curId] = Number(pickBtn.dataset.examPick);
        saveState();
        renderExam();
        return;
      }

      const jumpBtn = e.target.closest('[data-exam-jump]');
      if (jumpBtn && state.activeExam) {
        const idx = Number(jumpBtn.dataset.examJump);
        state.slideDir = idx < state.activeExam.currentIdx ? 'prev' : 'next';
        state.activeExam.currentIdx = idx;
        saveState();
        renderExam();
        return;
      }

      const resFilterBtn = e.target.closest('[data-res-filter]');
      if (resFilterBtn && state.lastResult) {
        state.lastResult.filter = resFilterBtn.dataset.resFilter;
        renderExam();
      }
    });

    /* ==========================================================================
       KHỞI TẠO
       ========================================================================== */
    loadState();
    applyTheme(state.theme);
    renderCurrentTab();
    if (state.activeExam && state.activeExam.endTime <= Date.now()) {
      submitExam(true);
    }
  </script>
</body>
</html>
`;

const outPath = path.join(ROOT, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log('Generated index.html successfully! Size:', html.length, 'chars');
