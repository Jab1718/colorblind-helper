# Daltonize — Chrome Extension

Chrome extension hỗ trợ người mù màu. Áp dụng SVG filter matrix theo thời gian thực lên toàn bộ trang web.

## Cấu trúc dự án

```
daltonize-extension/
├── public/                        # Vite copy thẳng vào dist/ — không bundle
│   ├── manifest.json
│   ├── background/
│   │   └── service-worker.js      # State owner, tính toán matrix, broadcast tới tabs
│   ├── content/
│   │   └── inject.js              # Inject SVG filter vào DOM, lắng nghe STATE_UPDATE
│   └── filters/
│       └── matrices.js            # Nguồn duy nhất cho toàn bộ matrix math
│
├── popup/                         # Build bởi Vite (Preact + Tailwind)
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                # Router: WizardScreen ↔ MainScreen
│       ├── index.css
│       └── components/
│           ├── WizardScreen.jsx   # Chọn loại mù màu lần đầu
│           ├── MainScreen.jsx     # Toggle, slider cường độ, nút đổi bộ lọc
│           ├── ToggleSwitch.jsx
│           ├── SeveritySlider.jsx
│           └── FilterSelector.jsx
│
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Luồng dữ liệu

```
Popup UI  ──sendMessage──▶  service-worker.js  ──sendMessage──▶  inject.js
                                    │                                 │
                            chrome.storage.sync              DOM SVG filter
```

Popup không bao giờ tính matrix — chỉ gửi message. Service worker tính một lần rồi broadcast `filterValues` (string sẵn dùng cho SVG) xuống tất cả tabs.

## Các quyết định thiết kế

**SVG inline, không phải file ngoài**
`filter: url(#id)` yêu cầu SVG phải nằm trong cùng document. File `.svg` ngoài bị chặn bởi same-origin policy.

**MutationObserver cho SPA**
SPA (React/Vue/...) có thể thay thế `<body>` khi navigate, xóa SVG đã inject. Observer theo dõi `document.documentElement`, debounce 150ms để tránh thrash trong render cycle.

**Matrix math chỉ ở service worker**
Content script nhận `filterValues` đã tính sẵn — không import `matrices.js`. Giữ content script nhỏ gọn và đảm bảo tính toán chỉ xảy ra một lần mỗi thay đổi state.

**Lerp cho severity slider**
```
M = (1 - s) × I + s × M_full
```
Đơn giản, nhanh, mượt. Dựa trên xấp xỉ sRGB của Viénot/Brettel (1999).

**Debounce severity 600ms**
`chrome.storage.sync` giới hạn 120 writes/phút. 600ms debounce giữ mức tối đa ~100 writes/phút khi kéo slider liên tục.

**WizardScreen lần đầu**
Lần đầu mở extension, user chọn cặp màu khó phân biệt nhất → tự động map sang loại mù màu phù hợp. Kết quả lưu vào `chrome.storage.local` (`wizardDone: true`). Có thể chạy lại wizard bất cứ lúc nào qua nút "Đổi".

## Ma trận màu

| Loại | Tình trạng | Nguồn |
|------|-----------|-------|
| Protanopia | L-cone vắng mặt (mù đỏ) | Viénot, Brettel & Mollon (1999) |
| Deuteranopia | M-cone vắng mặt (mù xanh lá) | Viénot, Brettel & Mollon (1999) |
| Tritanopia | S-cone vắng mặt (mù xanh lam) | Viénot, Brettel & Mollon (1999) |

## Cài đặt & dev

```bash
npm install
npm run dev        # watch mode — output vào dist/
npm run build      # build một lần
```

Vào `chrome://extensions` → bật Developer mode → Load unpacked → chọn thư mục `dist/`.

## Phím tắt

| Phím | Tác dụng |
|------|---------|
| `Ctrl+Shift+L` / `Cmd+Shift+L` | Bật/tắt filter |

## Roadmap

| Phase | Tính năng |
|-------|----------|
| 1 — MVP ✅ | SVG filter, toggle, severity slider, wizard chọn loại |
| 2 | Hover tooltip ngữ nghĩa, overlay pattern cho chart SVG |
| 3 | Anomaloscope calibration → custom matrix, chrome.storage.sync đồng bộ thiết bị |