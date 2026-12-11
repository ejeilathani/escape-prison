(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/app/_utils/saveStore.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Save slots. Desktop (Tauri): one JSON file per slot in <AppData>/com.hani.prisonbreakout/saves/.
// Browser (next dev): falls back to localStorage so the game still works there.
__turbopack_context__.s([
    "SAVE_VERSION",
    ()=>SAVE_VERSION,
    "SLOT_IDS",
    ()=>SLOT_IDS,
    "deleteSlot",
    ()=>deleteSlot,
    "latestSlot",
    ()=>latestSlot,
    "listSlots",
    ()=>listSlots,
    "loadSlot",
    ()=>loadSlot,
    "saveSlot",
    ()=>saveSlot
]);
const SLOT_IDS = [
    'auto',
    '1',
    '2',
    '3'
];
const SAVE_VERSION = 1;
const isTauri = ()=>("TURBOPACK compile-time value", "object") !== 'undefined' && '__TAURI_INTERNALS__' in window;
const lsKey = (id)=>`prisonbreak-save-${id}`;
const valid = (id)=>SLOT_IDS.includes(String(id));
const invoke = async (cmd, args)=>{
    const { invoke } = await __turbopack_context__.A("[project]/node_modules/@tauri-apps/api/core.js [app-client] (ecmascript, async loader)");
    return invoke(cmd, args);
};
// raw JSON string (or null) for one slot
const readRaw = async (id)=>{
    if (isTauri()) return invoke('load_slot', {
        id
    });
    try {
        return localStorage.getItem(lsKey(id));
    } catch  {
        return null;
    }
};
const parse = (raw)=>{
    if (!raw) return null;
    try {
        const f = JSON.parse(raw);
        return f && typeof f === 'object' && f.data ? f : null;
    } catch  {
        return null;
    }
};
const saveSlot = async (id, label, data)=>{
    id = String(id);
    if (!valid(id)) return false;
    const json = JSON.stringify({
        version: SAVE_VERSION,
        savedAt: Date.now(),
        label,
        data
    });
    try {
        if (isTauri()) await invoke('save_slot', {
            id,
            json
        });
        else localStorage.setItem(lsKey(id), json);
        return true;
    } catch  {
        return false;
    }
};
const loadSlot = async (id)=>{
    id = String(id);
    if (!valid(id)) return null;
    try {
        return parse(await readRaw(id))?.data ?? null;
    } catch  {
        return null;
    }
};
const deleteSlot = async (id)=>{
    id = String(id);
    if (!valid(id)) return false;
    try {
        if (isTauri()) await invoke('delete_slot', {
            id
        });
        else localStorage.removeItem(lsKey(id));
        return true;
    } catch  {
        return false;
    }
};
const listSlots = async ()=>Promise.all(SLOT_IDS.map(async (id)=>{
        let f = null;
        try {
            f = parse(await readRaw(id));
        } catch  {}
        return {
            id,
            empty: !f,
            label: f?.label ?? '',
            savedAt: f?.savedAt ?? 0
        };
    }));
const latestSlot = async ()=>{
    const slots = (await listSlots()).filter((s)=>!s.empty);
    if (!slots.length) return null;
    return slots.sort((a, b)=>b.savedAt - a.savedAt)[0].id;
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/page.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Main
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$tauri$2d$apps$2f$api$2f$window$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@tauri-apps/api/window.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$_utils$2f$saveStore$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/_utils/saveStore.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
const fmt = (t)=>t ? new Date(t).toLocaleString([], {
        dateStyle: 'short',
        timeStyle: 'short'
    }) : '';
function Main() {
    _s();
    const menulist = [
        "Play",
        "Continue",
        "Load",
        "Options",
        "Quit"
    ];
    const [slots, setSlots] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null); // null = main menu, array = load list
    if (slots) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            id: "main-container",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                    className: "menu-title",
                    style: {
                        fontSize: 'clamp(36px, 5vw, 64px)',
                        marginBottom: 32
                    },
                    children: "LOAD GAME"
                }, void 0, false, {
                    fileName: "[project]/app/page.jsx",
                    lineNumber: 15,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "menu-buttons",
                    children: [
                        slots.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                id: `btn-slot-${s.id}`,
                                disabled: s.empty,
                                style: {
                                    width: 380,
                                    height: 60,
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'flex-start',
                                    opacity: s.empty ? 0.35 : 1
                                },
                                onClick: ()=>{
                                    window.location.href = `/Play/?continue=1&slot=${s.id}`;
                                },
                                children: [
                                    s.id === 'auto' ? 'Autosave' : `Slot ${s.id}`,
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        style: {
                                            fontSize: 11,
                                            fontWeight: 400,
                                            letterSpacing: '0.08em',
                                            textTransform: 'none',
                                            opacity: 0.75
                                        },
                                        children: s.empty ? 'Empty' : `${s.label} · ${fmt(s.savedAt)}`
                                    }, void 0, false, {
                                        fileName: "[project]/app/page.jsx",
                                        lineNumber: 29,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, s.id, true, {
                                fileName: "[project]/app/page.jsx",
                                lineNumber: 18,
                                columnNumber: 13
                            }, this)),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            id: "btn-back",
                            style: {
                                marginTop: 10
                            },
                            onClick: ()=>setSlots(null),
                            children: "Back"
                        }, void 0, false, {
                            fileName: "[project]/app/page.jsx",
                            lineNumber: 34,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/page.jsx",
                    lineNumber: 16,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/page.jsx",
            lineNumber: 14,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        id: "main-container",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                className: "menu-title",
                children: [
                    "PRISON",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                        fileName: "[project]/app/page.jsx",
                        lineNumber: 42,
                        columnNumber: 40
                    }, this),
                    " BREAK"
                ]
            }, void 0, true, {
                fileName: "[project]/app/page.jsx",
                lineNumber: 42,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "menu-buttons",
                children: menulist.map((text, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        id: `btn-${index}`,
                        onClick: async ()=>{
                            if (text === "Quit") {
                                if (("TURBOPACK compile-time value", "object") !== 'undefined' && '__TAURI_INTERNALS__' in window) {
                                    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$tauri$2d$apps$2f$api$2f$window$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["getCurrentWindow"])().close();
                                }
                            } else if (text === "Continue") {
                                if (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$_utils$2f$saveStore$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["latestSlot"])()) window.location.href = '/Play/?continue=1';
                            } else if (text === "Load") {
                                setSlots(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$_utils$2f$saveStore$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["listSlots"])());
                            } else if (text === "Play") {
                                window.location.href = '/Play/';
                            } else if (text === "Options") {
                                window.location.href = '/Options/';
                            }
                        },
                        children: text
                    }, index, false, {
                        fileName: "[project]/app/page.jsx",
                        lineNumber: 45,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/app/page.jsx",
                lineNumber: 43,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/page.jsx",
        lineNumber: 41,
        columnNumber: 5
    }, this);
}
_s(Main, "Ie3sxY4c7FdOb/w83tJJppfAAMY=");
_c = Main;
var _c;
__turbopack_context__.k.register(_c, "Main");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=app_15favh_._.js.map